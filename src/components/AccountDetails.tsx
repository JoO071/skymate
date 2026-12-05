import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { BadgeCheck, LogOut, Mail, Phone, ShieldCheck, Smartphone, UserRound, Loader2, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { skyMateCall } from "@/lib/skymate-backend.functions";

type SkyUser = { firstName?: string | null; lastName?: string | null; email?: string | null; phoneNumber?: string | null; emailConfirmed?: boolean };
type SkyAccount = { user: SkyUser; roles: string[]; trips: unknown[]; chats: unknown[] };

function Row({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t py-3 first:border-t-0">
    <Icon className="h-4 w-4 shrink-0 text-teal" aria-hidden />
    <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><p className="truncate text-sm font-medium">{value}</p></div>
  </div>;
}

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

export function AccountDetails() {
  const { user, isAdmin, ready } = useAuth();
  const call = useServerFn(skyMateCall);
  const [sky, setSky] = useState<SkyAccount | null>(null);
  const [skyChecked, setSkyChecked] = useState(false);

  useEffect(() => {
    let alive = true;
    call({ data: { op: "load" } }).then((r) => { if (alive) { setSky(r.ok ? JSON.parse(r.data) as SkyAccount : null); setSkyChecked(true); } })
      .catch(() => { if (alive) setSkyChecked(true); });
    return () => { alive = false; };
  }, [call]);

  const provider = user?.app_metadata?.provider;
  const providerLabel = provider === "google" ? "Google" : provider === "email" ? "Email & password" : provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "—";
  const skyName = sky ? [sky.user.firstName, sky.user.lastName].filter(Boolean).join(" ") || "SkyMate traveller" : "";

  return <section aria-labelledby="account-heading" className="space-y-4">
    <h2 id="account-heading" className="text-xl font-semibold">Account</h2>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-2"><h3 className="font-sans font-semibold">SkyMate web account</h3>{user && <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{isAdmin ? "Admin" : "Member"}</span>}</div>
        {!ready ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Checking your account…</p>
        : user ? <>
          <Row icon={Mail} label="Email" value={user.email ?? "—"} />
          <Row icon={ShieldCheck} label="Sign-in method" value={providerLabel} />
          <Row icon={BadgeCheck} label="Email status" value={user.email_confirmed_at ? "Verified" : "Not verified yet"} />
          <Row icon={UserRound} label="Member since" value={fmt(user.created_at)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline"><Link to="/reset-password">Change password</Link></Button>
            <Button size="sm" variant="ghost" onClick={async () => { await supabase.auth.signOut(); toast.success("Signed out"); }}><LogOut />Sign out</Button>
          </div>
        </> : <>
          <p className="text-sm text-muted-foreground">Sign in to use the AI planner, assistant chats and community spots. Your trips and journal stay on this device either way.</p>
          <Button asChild size="sm" className="mt-4"><Link to="/auth" search={{ next: "/profile" }}>Sign in or create account</Link></Button>
        </>}
      </div>
      <div className="rounded-lg border bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-sans font-semibold"><Smartphone className="h-4 w-4 text-teal" />SkyMate mobile account</h3>{sky && <span className="rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal">Connected</span>}</div>
        {!skyChecked ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Checking connection…</p>
        : sky ? <>
          <Row icon={UserRound} label="Name" value={skyName} />
          <Row icon={Mail} label="Email" value={`${sky.user.email ?? "—"}${sky.user.emailConfirmed === false ? " · not verified" : ""}`} />
          <Row icon={Phone} label="Phone" value={sky.user.phoneNumber || "Not added"} />
          <Row icon={ShieldCheck} label="Activity" value={`${sky.trips.length} trips · ${sky.chats.length} conversations${sky.roles.length ? ` · ${sky.roles.join(", ")}` : ""}`} />
          <Button asChild size="sm" variant="outline" className="mt-3"><Link to="/backend">Manage mobile account<ChevronRight /></Link></Button>
        </> : <>
          <p className="text-sm text-muted-foreground">Link your SkyMate mobile account to see its profile, trips and assistant conversations here.</p>
          <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/backend">Connect mobile account</Link></Button>
        </>}
      </div>
    </div>
  </section>;
}
