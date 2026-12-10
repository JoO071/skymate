import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { BadgeCheck, ChevronRight, Loader2, LogOut, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { endSession } from "@/lib/session";
import { t } from "@/lib/i18n";

type SkyUser = { firstName?: string | null; lastName?: string | null; email?: string | null; phoneNumber?: string | null; emailConfirmed?: boolean; createdAt?: string };
type SkyAccount = { user: SkyUser; roles: string[]; trips: unknown[]; preferences: unknown[] };

function Row({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t py-3 first:border-t-0">
    <Icon className="h-4 w-4 shrink-0 text-teal" aria-hidden />
    <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><p className="truncate text-sm font-medium">{value}</p></div>
  </div>;
}

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString(typeof document !== "undefined" && document.documentElement.lang === "ar" ? "ar-EG" : undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

export function AccountDetails() {
  const { user, isAdmin, ready } = useAuth();
  const call = useServerFn(skyMateCall);
  const [sky, setSky] = useState<SkyAccount | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!user) { setSky(null); setChecked(true); return; }
    let alive = true;
    call({ data: { op: "load" } }).then((r) => { if (alive) { setSky(r.ok ? JSON.parse(r.data) as SkyAccount : null); setChecked(true); } })
      .catch(() => { if (alive) setChecked(true); });
    return () => { alive = false; };
  }, [call, user]);

  const name = sky ? [sky.user.firstName, sky.user.lastName].filter(Boolean).join(" ") : "";
  const displayName = name || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || t("SkyMate traveller");
  const email = sky?.user.email ?? user?.email ?? "—";
  const confirmed = sky ? sky.user.emailConfirmed !== false : user?.emailConfirmed !== false;

  return <section aria-labelledby="account-heading" className="space-y-4">
    <h2 id="account-heading" className="text-xl font-semibold">{t("Account")}</h2>
    <div className="rounded-lg border bg-card p-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between gap-2"><h3 className="font-sans font-semibold">{t("Your SkyMate account")}</h3>{user && <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{isAdmin ? t("Admin") : t("Member")}</span>}</div>
      {!ready || (user && !checked) ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Checking your account…")}</p>
      : user ? <>
        <Row icon={UserRound} label={t("Name")} value={displayName} />
        <Row icon={Mail} label={t("Email")} value={`${email}${confirmed ? "" : " · not verified"}`} />
        <Row icon={Phone} label={t("Phone")} value={sky?.user.phoneNumber || t("Not added")} />
        <Row icon={ShieldCheck} label={t("Activity")} value={`${sky?.trips.length ?? 0} ${t("trips")} · ${sky?.preferences.length ?? 0} ${t("preferences")}${sky && sky.roles.length ? ` · ${sky.roles.map((r) => t(r)).join(", ")}` : ""}`} />
        <Row icon={BadgeCheck} label={t("Member since")} value={fmt(sky?.user.createdAt ?? user.createdAt)} />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline"><Link to="/backend">{t("Manage account")}<ChevronRight /></Link></Button>
          <Button size="sm" variant="ghost" onClick={async () => { await endSession(); toast.success(t("Signed out")); }}><LogOut />{t("Sign out")}</Button>
        </div>
      </> : <>
        <p className="text-sm text-muted-foreground">{t("Sign in to use the trip planner, account trips and profile. Your trips and journal stay on this device either way.")}</p>
        <Button asChild size="sm" className="mt-4"><Link to="/auth" search={{ next: "/profile" }}>{t("Sign in or create account")}</Link></Button>
      </>}
    </div>
  </section>;
}
