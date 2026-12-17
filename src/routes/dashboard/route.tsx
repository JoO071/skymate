import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { BookOpen, Compass, LayoutDashboard, LogOut, MessageSquare, Plane, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { endSession } from "@/lib/session";
import { fullName } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: t("Admin dashboard — SkyMate") },
      { name: "description", content: t("Trips, conversations, assistant knowledge and account state on the SkyMate API.") },
      { property: "og:title", content: t("SkyMate admin dashboard") },
      { property: "og:description", content: t("The SkyMate project dashboard: trips, conversations and assistant knowledge.") },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardShell,
});

const SECTIONS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/trips", label: "Trips", icon: Plane, exact: false },
  { to: "/dashboard/conversations", label: "Conversations", icon: MessageSquare, exact: false },
  { to: "/dashboard/knowledge", label: "Assistant knowledge", icon: BookOpen, exact: false },
  { to: "/dashboard/account", label: "Account", icon: User, exact: false },
] as const;

function DashboardShell() {
  const { user, isAdmin, ready } = useAuth();
  const navigate = useNavigate();

  if (!ready) return <p className="p-8 text-sm text-muted-foreground">{t("Loading…")}</p>;
  if (!user)
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-4">
        <div className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-soft">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary text-teal"><Compass className="h-7 w-7" /></span>
          <h1 className="mt-5 font-display text-3xl">{t("Admin dashboard")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{t("Sign in to open the dashboard. It reads your SkyMate account from the SkyMate API.")}</p>
          <Button asChild size="lg" className="mt-6 w-full"><Link to="/auth">{t("Sign in")}</Link></Button>
          <Button asChild variant="ghost" className="mt-2 w-full"><Link to="/">{t("Back to SkyMate")}</Link></Button>
        </div>
      </div>
    );

  const signOut = async () => {
    try { await skyMateCall({ data: { op: "logout" } }); } catch { /* the session is cleared locally either way */ }
    await endSession();
    void navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Compass className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block truncate font-display text-lg leading-tight">SkyMate</span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-teal">{t("Admin dashboard")}</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="max-w-[14rem] truncate text-sm font-medium">{fullName(user)}</p>
              <p className="text-xs text-muted-foreground">{isAdmin ? t("Admin role") : t("Member")}</p>
            </div>
            <Button asChild size="icon" variant="ghost" aria-label={t("Back to SkyMate")}><Link to="/"><Compass className="h-5 w-5" /></Link></Button>
            <Button variant="outline" size="sm" onClick={() => void signOut()}><LogOut className="h-4 w-4" /><span className="hidden sm:inline">{t("Sign out")}</span></Button>
          </div>
        </div>
        <nav aria-label={t("Dashboard sections")} className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
          {SECTIONS.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              activeProps={{ className: "bg-primary text-primary-foreground" }}
              inactiveProps={{ className: "bg-card text-muted-foreground hover:text-foreground" }}
              className="flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm shadow-soft"
            >
              <Icon className="h-4 w-4" />{t(label)}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl gap-6 px-4 py-4 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:py-6">
        <aside className="hidden lg:block">
          <nav aria-label={t("Dashboard sections")} className="sticky top-24 space-y-1 rounded-3xl bg-card p-3 shadow-soft">
            {SECTIONS.map(({ to, label, icon: Icon, exact }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact }}
                activeProps={{ className: "bg-secondary text-foreground" }}
                inactiveProps={{ className: "text-muted-foreground hover:bg-muted hover:text-foreground" }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium"
              >
                <Icon className="h-4 w-4" />{t(label)}
              </Link>
            ))}
            <p className="px-3 pt-3 text-[11px] leading-5 text-muted-foreground">{t("Every section reads the SkyMate API at skymate-api.runasp.net. Nothing here is sample data.")}</p>
          </nav>
        </aside>
        <main className="min-w-0 pb-16"><Outlet /></main>
      </div>
    </div>
  );
}
