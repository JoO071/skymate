import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { dateOnly, loadAccount, loadConversations, money } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard/")({ component: Overview });

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-soft">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
      {hint && <p className="mt-2 truncate text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Overview() {
  const account = useQuery({ queryKey: ["dashboard", "account"], queryFn: loadAccount });
  const conversations = useQuery({ queryKey: ["dashboard", "conversations"], queryFn: loadConversations });

  if (account.isLoading) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Reading your account from the SkyMate API…")}</p>;
  if (account.isError || !account.data) return <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{account.error instanceof Error ? account.error.message : t("The SkyMate API did not answer.")}</p>;

  const { user, roles, trips, preferences } = account.data;
  const chats = conversations.data ?? [];
  const latestTrip = [...trips].sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""))[0];
  const latestChat = chats[0];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl">{t("Overview")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("Live state of the SkyMate account on skymate-api.runasp.net.")}</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t("Trips")} value={String(trips.length)} hint={latestTrip?.destination ?? t("No trips yet")} />
        <Stat label={t("Conversations")} value={conversations.isLoading ? "…" : String(chats.length)} hint={latestChat?.title ?? t("No chats yet")} />
        <Stat label={t("Preferences")} value={String(preferences.length)} hint={preferences[0]?.interest ?? t("None saved")} />
        <Stat label={t("Account")} value={user.emailConfirmed === false ? t("Unconfirmed") : t("Confirmed")} hint={roles.length ? roles.join(", ") : t("Member")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">{t("Recent trips")}</h2>
            <Link to="/dashboard/trips" className="flex items-center gap-1 text-sm text-teal hover:underline">{t("All trips")}<ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          {trips.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t("No trips saved on the account yet.")}</p> : (
            <ul className="mt-3 divide-y divide-border/60">
              {trips.slice(0, 4).map((trip) => (
                <li key={trip.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{trip.destination ?? t("Untitled trip")}</p>
                    <p className="truncate text-xs text-muted-foreground">{dateOnly(trip.startDate)} · {trip.daysNumber ?? "—"} {t("days")} · {trip.travellersCount ?? 1} {t("travellers")}</p>
                  </div>
                  <span className="shrink-0 text-sm text-muted-foreground">{money(trip)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">{t("Recent conversations")}</h2>
            <Link to="/dashboard/conversations" className="flex items-center gap-1 text-sm text-teal hover:underline">{t("All chats")}<ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          {conversations.isLoading ? <p className="mt-3 text-sm text-muted-foreground">{t("Loading…")}</p>
            : chats.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t("No conversations on the account yet.")}</p> : (
            <ul className="mt-3 divide-y divide-border/60">
              {chats.slice(0, 4).map((chat) => (
                <li key={chat.id} className="py-2.5">
                  <p className="truncate text-sm font-medium">{chat.title?.trim() || `${t("Chat")} ${chat.id}`}</p>
                  <p className="truncate text-xs text-muted-foreground">{dateOnly(chat.updatedAtUtc ?? chat.createdAtUtc)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-3xl border border-border/70 p-5">
        <h2 className="font-display text-xl">{t("Connection")}</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("API")}</dt><dd className="mt-1 break-all">skymate-api.runasp.net</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Signed in as")}</dt><dd className="mt-1 break-all">{user.email ?? "—"}</dd></div>
          <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Role")}</dt><dd className="mt-1">{roles.length ? roles.join(", ") : t("Member")}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">{t("Checked just now. Every number on this page comes from the API, not from sample data.")}</p>
      </section>
    </div>
  );
}
