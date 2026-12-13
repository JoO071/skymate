import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, Home, Languages, Map, Plane, User, UtensilsCrossed, BookImage, Moon, Bell, Layers, Users, UserCircle, Sun, PanelLeftClose, PanelLeftOpen, MessageCircle, Wrench, LayoutGrid, Heart, CalendarDays, BookOpen, MapPinPlus, ChartNoAxesColumn, ChevronDown, LogIn, LogOut, Luggage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { actions, useApp } from "@/lib/store";
import { COUNTRIES } from "@/lib/data";
import { cn } from "@/lib/utils";
import { StoredPhoto } from "@/components/StoredPhoto";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useLanguage, useText } from "@/lib/i18n";
import { enforceSessionPreference } from "@/lib/auth-rules";
import { endSession } from "@/lib/session";
import { useAuth } from "@/hooks/useAuth";
import { accountDisplayName } from "@/lib/session";
import { toast } from "sonner";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/bucket", label: "Bucket list", icon: Heart },
  { to: "/seasons", label: "Best time to visit", icon: CalendarDays },
  { to: "/states", label: "Regions", icon: Layers },
  { to: "/trips", label: "Trips", icon: Plane },
  { to: "/airport-guide", label: "Airport guide", icon: Luggage },
  { to: "/map", label: "Map", icon: Map },
  { to: "/travels", label: "My Travels", icon: BookImage },
  { to: "/my-places", label: "My places", icon: MapPinPlus },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { to: "/assistant", label: "SkyMate AI", icon: MessageCircle },
  { to: "/tools", label: "Travel tools", icon: Wrench },
  { to: "/translator", label: "Translator", icon: Languages },
  { to: "/phrasebook", label: "Phrasebook", icon: BookOpen },
  { to: "/conversation", label: "Conversation", icon: Languages },
  { to: "/food", label: "Food", icon: UtensilsCrossed },
  { to: "/community", label: "Community spots", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/auth", label: "Account", icon: UserCircle },
  { to: "/backend", label: "Connected SkyMate", icon: Users },
] as const;
const MOBILE = ["/", "/explore", "/trips", "/assistant", "/map"];
const MOBILE_NAV = NAV.filter((item) => MOBILE.includes(item.to)).sort((a, b) => MOBILE.indexOf(a.to) - MOBILE.indexOf(b.to));
const BARE_ROUTES = ["/onboarding", "/auth", "/reset-password", "/confirm-email", "/terms", "/privacy"];

export function ThemeSync() {
  const theme = useApp((s) => s.theme);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply(); mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  useEffect(() => { if (enforceSessionPreference()) void endSession(); }, []);
  return null;
}

function isActive(path: string, to: string) { return to === "/" ? path === "/" : path.startsWith(to); }

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname, searchStr } = useLocation();
  const navigate = useNavigate();
  const onboarded = useApp((s) => s.onboarded);
  const country = useApp((s) => s.country);
  const theme = useApp((s) => s.theme);
  const avatarKey = useApp((s) => s.avatarKey);
  const localName = useApp((s) => s.name);
  const [railOpen, setRailOpen] = useState(true);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const { user, ready } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  // The floating shortcut buttons sit over the page, so they wait until the reader reaches the end of it.
  const [stripHidden, setStripHidden] = useState(true);
  useEffect(() => {
    const onScroll = () => {
      const end = document.documentElement.scrollHeight - window.innerHeight - 96;
      setStripHidden(window.scrollY < end);
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [pathname]);
  const reduce = useReducedMotion();
  const { language, dir, setLanguage } = useLanguage();
  // The language switch is a plain link so a tap works before React has hydrated; the choice arrives
  // in the URL and is applied here.
  const languageParam = new URLSearchParams(searchStr ?? "").get("lang");
  useEffect(() => {
    if (languageParam && languageParam !== language) setLanguage(languageParam === "ar" ? "ar" : "en");
  }, [languageParam, language, setLanguage]);
  const t = useText();

  // Arabic flips the whole layout: every spacing rule in the app is logical (ms/me/ps/pe), so this is enough.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = dir;
  }, [language, dir]);

  const signOut = async () => {
    setSigningOut(true);
    try { await endSession(); toast.success(t("Signed out")); }
    catch { toast.error(t("Could not sign out. Please try again.")); }
    finally { setSigningOut(false); }
  };

  useEffect(() => {
    if (BARE_ROUTES.includes(pathname)) return;
    if (!onboarded) {
      try {
        const raw = window.localStorage.getItem("travel-explorer:v1");
        if (!raw || !JSON.parse(raw).onboarded) void navigate({ to: "/onboarding" });
      } catch {
        // Unreadable storage means we cannot tell; send them to onboarding rather than crash.
        void navigate({ to: "/onboarding" });
      }
    }
  }, [onboarded, pathname, navigate]);

  if (BARE_ROUTES.includes(pathname)) return <>{children}</>;
  const c = COUNTRIES.find((x) => x.code === country);

  return (
    <div className={cn("app-frame min-h-screen", railOpen && "rail-open")}>
      <div className="travel-contours" aria-hidden="true"><svg viewBox="0 0 1000 800" fill="none"><path d="M-100 240C180 20 270 420 590 140S1100 260 1200 40M-100 270C180 50 270 450 590 170S1100 290 1200 70M-100 300C180 80 270 480 590 200S1100 320 1200 100M-100 650C170 400 490 880 790 610S1100 520 1200 420" /></svg></div>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[1000] focus:rounded-full focus:bg-card focus:px-4 focus:py-2">{t("Skip to content")}</a>
      <motion.aside id="desktop-navigation" aria-label={t("Desktop navigation")} aria-hidden={!railOpen} inert={!railOpen} animate={{ x: railOpen ? 0 : -256 }} transition={{ duration: reduce ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex">
        <Link to="/" className="mb-8 px-2" aria-label="SkyMate home"><SkyMateLogo /></Link>
        <nav aria-label={t("Main")} className="flex flex-1 flex-col gap-1">
          <ul className="flex flex-1 flex-col gap-1">
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = isActive(pathname, to);
              return (
                <li key={to}>
                  <Link to={to} className={cn("relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors", active ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground")}>
                    {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-2xl bg-sidebar-accent" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    <Icon className={cn("relative h-5 w-5", active && "text-sidebar-primary")} aria-hidden />
                    <span className="relative">{t(label)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="rounded-2xl bg-sidebar-accent p-4 text-sm">
          <p className="font-display text-lg">{t("Ready when you are")}</p>
          <p className="mt-1 text-sidebar-foreground/75">{t("Your places, trips and journal stay saved on this device.")}</p>
        </div>
      </motion.aside>

      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="flex min-h-16 flex-wrap items-center gap-1.5 px-3 py-2 sm:gap-3 sm:px-6">
          <Button variant="outline" className="hidden shrink-0 lg:inline-flex" aria-label={railOpen ? t("Hide navigation") : t("Show navigation")} aria-expanded={railOpen} aria-controls="desktop-navigation" onClick={() => setRailOpen((v) => !v)}>{railOpen ? <PanelLeftClose /> : <PanelLeftOpen />}{railOpen ? t("Hide menu") : t("Show menu")}</Button>
          <Link to="/" className="flex shrink-0 items-center gap-2 lg:hidden" aria-label="SkyMate home"><span className="sm:hidden"><SkyMateLogo dense /></span><span className="hidden sm:inline"><SkyMateLogo /></span></Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="ml-auto h-10 shrink-0 gap-1 rounded-full px-2.5 sm:h-11 sm:px-3" aria-label={`Country: ${c?.name ?? ""}. Change country`}><span aria-hidden>{c?.flag}</span><span className="hidden sm:inline">{c ? t(c.name) : ""}</span><ChevronDown className="h-4 w-4 opacity-60" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-96 w-60 overflow-y-auto">
              <DropdownMenuLabel>{t("Explore a country")}</DropdownMenuLabel><DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={country} onValueChange={(v) => { actions.update({ country: v as typeof country }); void navigate({ to: "/explore" }); }}>
                {COUNTRIES.map((x) => <DropdownMenuRadioItem key={x.code} value={x.code}><span aria-hidden className="mr-2">{x.flag}</span>{x.name}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          {user ? (
            <Button variant="secondary" className="h-10 shrink-0 gap-1 rounded-full px-2.5 text-xs sm:h-11 sm:px-3 sm:text-sm" aria-label={t("Sign out")} disabled={signingOut} onClick={() => void signOut()}><LogOut className="size-4" /><span className="hidden sm:inline">{t("Sign out")}</span></Button>
          ) : (
            <Button asChild variant="secondary" className="h-10 shrink-0 gap-1 rounded-full px-2.5 text-xs sm:h-11 sm:px-3 sm:text-sm" disabled={!ready}><Link to="/auth" search={{ next: pathname }} aria-label={t("Log in")}><LogIn className="size-4" /><span className="hidden sm:inline">{t("Log in")}</span></Link></Button>
          )}
          <Button variant="ghost" size="icon" type="button" onClick={() => actions.update({ theme: theme === "dark" ? "light" : "dark" })} aria-label={t("Toggle dark theme")} className="h-10 w-10 shrink-0 sm:h-11 sm:w-11">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Link to="/profile" aria-label={t("Open your profile")} className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary sm:h-10 sm:w-10 font-display text-lg text-primary-foreground ring-2 ring-background shadow-soft">
            {avatarKey ? <StoredPhoto photoKey={avatarKey} alt="" /> : (accountDisplayName(user) ?? localName).slice(0, 1).toUpperCase() || "S"}
          </Link>
        </div>
      </header>

      <main id="main" className="w-full min-w-0 px-4 pb-44 pt-6 sm:px-6 lg:pb-32 lg:pr-6">
        <motion.div key={pathname} initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}>
          <Fragment key={language}>{children}</Fragment>
        </motion.div>
      </main>

      <div dir="ltr" className={cn("fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-40 flex items-center gap-2 rounded-full bg-background/85 p-1 shadow-lift backdrop-blur transition-[transform,opacity] duration-300 lg:hidden", stripHidden && "pointer-events-none translate-y-24 opacity-0")} aria-label={t("Quick access")}>
        <Sheet open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
          <Button variant="outline" size="icon" onClick={() => setShortcutsOpen(true)} className="h-12 w-12 bg-card shadow-lift" aria-label={t("All sections")} title={t("All sections")}><LayoutGrid className="size-5" /></Button>
          <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-2xl overflow-y-auto rounded-t-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <SheetHeader><SheetTitle>{t("All sections")}</SheetTitle><SheetDescription className="sr-only">{t("SkyMate navigation")}</SheetDescription></SheetHeader>
            <LanguageSwitch className="mt-4" />
            <nav aria-label={t("All sections")} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV.map(({ to, label, icon: Icon }) => (
                <Button key={to} asChild variant={isActive(pathname, to) ? "secondary" : "ghost"} className="h-auto min-h-16 justify-start whitespace-normal rounded-lg px-3 py-3 text-left">
                  <Link to={to} onClick={() => setShortcutsOpen(false)} aria-current={isActive(pathname, to) ? "page" : undefined}><Icon className="size-5 text-teal" /><span>{t(label)}</span></Link>
                </Button>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        {!pathname.startsWith("/assistant") && (
          <Button asChild size="icon" className="h-14 w-14 overflow-hidden rounded-full bg-card p-0 shadow-lift ring-4 ring-background hover:bg-card" title={t("Ask SkyMate AI")}>
            <Link to="/assistant" aria-label={t("Ask SkyMate AI")}><img src="/brand/skymate-assistant.webp" alt="" width={56} height={56} className="h-full w-full object-cover" /></Link>
          </Button>
        )}
      </div>

      {!pathname.startsWith("/assistant") && (
        <div dir="ltr" className={cn("fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-40 transition-[transform,opacity] duration-300 lg:bottom-6 lg:right-6", stripHidden ? "opacity-100" : "pointer-events-none translate-y-24 opacity-0 lg:pointer-events-auto lg:translate-y-0 lg:opacity-100")}>
          <Button asChild size="icon" className="h-14 w-14 overflow-hidden rounded-full bg-card p-0 shadow-lift ring-4 ring-background hover:bg-card" title={t("Ask SkyMate AI")}>
            <Link to="/assistant" aria-label={t("Ask SkyMate AI")}><img src="/brand/skymate-assistant.webp" alt="" width={56} height={56} className="h-full w-full object-cover" /></Link>
          </Button>
        </div>
      )}

      <nav aria-label={t("Main")} className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_NAV.map(({ to, label, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <li key={to}>
                <Link to={to} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-primary" : "text-muted-foreground")}>
                  {active && <motion.span layoutId="bottom-active" className="absolute top-0 h-1 w-8 rounded-full bg-sun" />}
                  <Icon className="h-5 w-5" aria-hidden />{t(to === "/assistant" ? "AI Mate" : label)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
