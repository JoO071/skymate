import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { dateOnly, fullName, loadAccount } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard/account")({ component: Account });

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2.5 last:border-0">
      <dt className="shrink-0 text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-sm">{value}</dd>
    </div>
  );
}

function Account() {
  const account = useQuery({ queryKey: ["dashboard", "account"], queryFn: loadAccount });

  if (account.isLoading) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading the account…")}</p>;
  if (account.isError || !account.data) return <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{t("Could not read the account from the SkyMate API.")}</p>;

  const { user, roles, preferences } = account.data;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl">{t("Account")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/users/me and GET /api/v1/auth/me.")}</p>
      </header>

      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-base font-semibold text-primary-foreground">{(fullName(user)[0] ?? "S").toUpperCase()}</span>
          <div className="min-w-0">
            <p className="truncate font-display text-xl">{fullName(user)}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email ?? "—"}</p>
          </div>
        </div>
        <dl className="mt-4">
          <Row label={t("User id")} value={`#${user.id ?? "—"}`} />
          <Row label={t("Phone")} value={user.phoneNumber ?? t("Not set")} />
          <Row label={t("Email confirmed")} value={user.emailConfirmed === false ? t("No") : t("Yes")} />
          <Row label={t("Member since")} value={dateOnly(user.createdAt)} />
          <Row label={t("Roles")} value={roles.length ? roles.join(", ") : t("Member")} />
        </dl>
      </section>

      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="font-display text-xl">{t("Travel preferences")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/users/me/preferences")}</p>
        {preferences.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("No preferences saved yet.")}</p>
        ) : (
          <ul className="mt-3 divide-y divide-border/60">
            {preferences.map((preference) => (
              <li key={preference.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 text-sm">
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-teal">{preference.type ?? t("Preference")}</span>
                <span className="min-w-0 truncate">{preference.interest ?? "—"}</span>
                {preference.pace && <span className="text-xs text-muted-foreground">· {preference.pace}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
