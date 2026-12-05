import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { LayoutGrid, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from "lucide-react";
import { actions, useAppState } from "../../store/appStore";
import { countries } from "../../data";
import { useI18n } from "../../i18n";
import { Button } from "../ui/Button";
import { Flag } from "../ui/Flag";
import { BottomSheet } from "../ui/BottomSheet";
import { SkyMateLogo } from "../brand/SkyMateLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { useAuth } from "../../hooks/useAuth";
import { isActive, navItems } from "./nav";
import { cn } from "../../lib/cn";

const assistantAvatar = `${import.meta.env.BASE_URL}brand/skymate-assistant.png`;

/** Items in the mobile bottom bar, in order. */
const BOTTOM_NAV = ["/", "/explore", "/trips", "/assistant", "/map"];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { m, dir } = useI18n();
  const onboarded = useAppState((s) => s.onboarded);
  const country = useAppState((s) => s.country);
  const theme = useAppState((s) => s.theme);
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [query, setQuery] = useState("");
  const [railOpen, setRailOpen] = useState(true);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const reduce = useReducedMotion();

  // Any navigation closes the all-sections sheet.
  useEffect(() => setSectionsOpen(false), [pathname]);

  // Auth gate: signed-out visitors only see the login / register screen.
  // After signing in, first-time users pick their country in onboarding.
  const publicPage = pathname === "/auth";
  useEffect(() => {
    if (!user && !publicPage) navigate("/auth", { replace: true });
    else if (user && !onboarded && pathname !== "/onboarding") navigate("/onboarding", { replace: true });
  }, [user, publicPage, onboarded, pathname, navigate]);

  // The header search box stays put while you browse. Typing opens Explore with the results;
  // opening a result keeps the text, and typing again searches again.
  useEffect(() => {
    if (pathname === "/explore") setQuery(params.get("q") ?? "");
  }, [pathname, params]);
  const onSearch = (value: string) => {
    setQuery(value);
    navigate(`/explore${value ? `?q=${encodeURIComponent(value)}` : ""}`, { replace: pathname === "/explore" });
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  if (!user && !publicPage) return null; // redirecting to /auth
  if (pathname === "/onboarding" || publicPage) return <>{children}</>;

  const current = countries.find((c) => c.code === country);
  const bottomItems = navItems.filter((item) => BOTTOM_NAV.includes(item.to));

  return (
    <div className={cn("app-frame min-h-screen", railOpen && "rail-open")}>
      <div className="travel-contours" aria-hidden="true">
        <svg viewBox="0 0 1000 800" fill="none">
          <path d="M-100 240C180 20 270 420 590 140S1100 260 1200 40M-100 270C180 50 270 450 590 170S1100 290 1200 70M-100 300C180 80 270 480 590 200S1100 320 1200 100M-100 650C170 400 490 880 790 610S1100 520 1200 420" />
        </svg>
      </div>

      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[1000] focus:rounded-full focus:bg-card focus:px-4 focus:py-2">
        {m.shell.skip}
      </a>

      {/* Desktop sidebar */}
      <motion.aside
        id="desktop-navigation"
        aria-label={m.shell.desktopNav}
        aria-hidden={!railOpen}
        inert={!railOpen}
        animate={{ x: railOpen ? 0 : dir === "rtl" ? 256 : -256 }}
        transition={{ duration: reduce ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-y-0 start-0 z-40 hidden w-64 flex-col overflow-y-auto bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex"
      >
        <Link to="/" className="mb-8 px-2" aria-label={m.shell.homeLabel}>
          <SkyMateLogo />
        </Link>
        <nav aria-label={m.shell.mainNav} className="flex flex-1 flex-col gap-1">
          {navItems.map(({ to, key, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors",
                  active ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="side-active"
                    className="absolute inset-0 rounded-2xl bg-sidebar-accent"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon className={cn("relative h-5 w-5", active && "text-sidebar-primary")} aria-hidden />
                <span className="relative">{m.nav[key]}</span>
              </Link>
            );
          })}
        </nav>
        <div className="rounded-2xl bg-sidebar-accent p-4 text-sm">
          <p className="font-display text-lg">{m.shell.readyTitle}</p>
          <p className="mt-1 text-sidebar-foreground/75">{m.shell.readyText}</p>
        </div>
      </motion.aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Button
            variant="outline"
            className="hidden shrink-0 lg:inline-flex"
            aria-label={railOpen ? m.shell.hideNav : m.shell.showNav}
            aria-expanded={railOpen}
            aria-controls="desktop-navigation"
            onClick={() => setRailOpen((open) => !open)}
          >
            {railOpen ? <PanelLeftClose className="rtl-flip" /> : <PanelLeftOpen className="rtl-flip" />}
            {railOpen ? m.shell.hide : m.shell.show}
          </Button>

          <Link to="/" className="flex items-center gap-2 lg:hidden" aria-label={m.shell.homeLabel}>
            <SkyMateLogo compact />
            <span className="font-display text-xl font-semibold">{m.appName}</span>
          </Link>

          <Link to="/explore" className="ms-auto grid h-11 w-11 place-items-center rounded-full border bg-card sm:hidden" aria-label={m.shell.searchLabel}>
            <Search className="h-5 w-5" />
          </Link>

          <label className="relative hidden h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm text-muted-foreground focus-within:text-foreground sm:flex lg:w-80">
            <Search className="h-4 w-4 shrink-0" />
            <input
              type="search"
              aria-label={m.shell.searchLabel}
              placeholder={m.shell.search}
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              className="h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </label>

          {current && (
            <span className="ms-auto hidden items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground sm:flex">
              <Flag code={current.code} className="h-4 w-6 rounded-sm" />
              {current.name}
            </span>
          )}

          <LanguageSwitch compact />

          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={m.shell.toggleTheme}
            className={cn("shrink-0", !current && "ms-auto")}
            onClick={() => actions.update({ theme: theme === "dark" ? "light" : "dark" })}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pb-64 pt-6 sm:px-6 lg:pb-28">
        <motion.div
          key={pathname}
          initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Quick access: all sections, and the guide. On phones it sits on its own band above
          the bottom bar so it never covers a card; on desktop it floats in the corner. */}
      <div
        className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-end gap-3 bg-background px-4 pb-3 pt-2 lg:inset-x-auto lg:bottom-6 lg:end-6 lg:bg-transparent lg:p-0"
        aria-label={m.shell.quickAccess}
      >
        <div className="pointer-events-none absolute inset-x-0 -top-12 bottom-0 -z-10 bg-gradient-to-t from-background via-background to-transparent lg:hidden" aria-hidden />
        <Button
          variant="outline"
          size="icon"
          className="h-12 w-12 bg-card shadow-lift"
          aria-label={m.shell.allSections}
          title={m.shell.allSections}
          onClick={() => setSectionsOpen(true)}
        >
          <LayoutGrid className="h-5 w-5" />
        </Button>
        {!pathname.startsWith("/assistant") && (
          <Button
            size="icon"
            className="h-14 w-14 overflow-hidden rounded-full bg-card p-0 shadow-lift ring-4 ring-background hover:bg-card"
            title={m.assistant.bubble}
          >
            <Link to="/assistant" aria-label={m.assistant.bubble} className="block h-full w-full">
              <img src={assistantAvatar} alt="" width={56} height={56} className="h-full w-full object-cover" />
            </Link>
          </Button>
        )}
      </div>

      <BottomSheet open={sectionsOpen} onClose={() => setSectionsOpen(false)} title={m.shell.allSections}>
        <nav aria-label={m.shell.allSections} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {navItems.map(({ to, key, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setSectionsOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold",
                  active ? "bg-secondary text-secondary-foreground" : "hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0 text-teal" aria-hidden />
                <span>{m.nav[key]}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-5 border-t pt-4">
          <LanguageSwitch />
        </div>
      </BottomSheet>

      {/* Mobile bottom bar */}
      <nav aria-label={m.shell.mainNav} className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {bottomItems.map(({ to, key, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <li key={to}>
                <Link
                  to={to}
                  className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-primary" : "text-muted-foreground")}
                >
                  {active && <motion.span layoutId="bottom-active" className="absolute top-0 h-1 w-8 rounded-full bg-sun" />}
                  <Icon className="h-5 w-5" aria-hidden />
                  {to === "/assistant" ? m.shell.aiMate : m.nav[key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
