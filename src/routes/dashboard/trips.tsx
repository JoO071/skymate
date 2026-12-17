import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { dateOnly, loadAccount, loadTrip, money } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard/trips")({ component: Trips });

function Trips() {
  const account = useQuery({ queryKey: ["dashboard", "account"], queryFn: loadAccount });
  const [openId, setOpenId] = useState<number | null>(null);
  const detail = useQuery({ queryKey: ["dashboard", "trip", openId], queryFn: () => loadTrip(openId as number), enabled: openId !== null });

  if (account.isLoading) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading trips…")}</p>;
  if (account.isError || !account.data) return <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{t("Could not read trips from the SkyMate API.")}</p>;

  const trips = account.data.trips ?? [];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl">{t("Trips")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/trips on the SkyMate API. Tap a trip to read its full record.")}</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-teal">{trips.length} {t("on this account")}</span>
      </header>

      {trips.length === 0 ? (
        <p className="rounded-3xl bg-card p-6 text-sm text-muted-foreground shadow-soft">{t("No trips on this account yet. Trips created in the app appear here.")}</p>
      ) : (
        <>
          {/* Phone and tablet: stacked cards */}
          <ul className="space-y-3 lg:hidden">
            {trips.map((trip) => (
              <li key={trip.id} className="rounded-2xl bg-card p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg">{trip.destination ?? t("Untitled trip")}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{dateOnly(trip.startDate)} · {trip.daysNumber ?? "—"} {t("days")}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs">{money(trip)}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div><dt className="text-muted-foreground">{t("Travellers")}</dt><dd>{trip.travellersCount ?? 1}</dd></div>
                  <div><dt className="text-muted-foreground">{t("Pace")}</dt><dd className="truncate">{trip.pace ?? "—"}</dd></div>
                </dl>
                <button type="button" onClick={() => setOpenId(trip.id)} className="mt-3 w-full rounded-xl border py-2 text-sm font-medium hover:bg-muted">
                  {t("Open record")}
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-3xl bg-card shadow-soft lg:block">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">{t("Destination")}</th>
                  <th className="px-4 py-3">{t("Starts")}</th>
                  <th className="px-4 py-3">{t("Days")}</th>
                  <th className="px-4 py-3">{t("Travellers")}</th>
                  <th className="px-4 py-3">{t("Budget")}</th>
                  <th className="px-4 py-3">{t("Pace")}</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {trips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{trip.destination ?? t("Untitled trip")}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dateOnly(trip.startDate)}</td>
                    <td className="px-4 py-3">{trip.daysNumber ?? "—"}</td>
                    <td className="px-4 py-3">{trip.travellersCount ?? 1}</td>
                    <td className="px-4 py-3">{money(trip)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{trip.pace ?? "—"}</td>
                    <td className="px-4 py-3 text-right"><button type="button" onClick={() => setOpenId(trip.id)} className="text-teal hover:underline">{t("Open")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {openId !== null && (
        <section aria-live="polite" className="rounded-3xl border border-border/70 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">{t("Trip record")}</h2>
            <button type="button" onClick={() => setOpenId(null)} className="text-sm text-muted-foreground hover:text-foreground">{t("Close")}</button>
          </div>
          {detail.isLoading ? <p className="mt-3 text-sm text-muted-foreground">{t("Loading…")}</p>
            : detail.isError ? <p className="mt-3 text-sm text-destructive">{t("That trip could not be read.")}</p>
            : detail.data && (
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Destination")}</dt><dd className="mt-1">{detail.data.destination ?? "—"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Starts")}</dt><dd className="mt-1">{dateOnly(detail.data.startDate)}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Ends")}</dt><dd className="mt-1">{dateOnly(detail.data.endDate)}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Days")}</dt><dd className="mt-1">{detail.data.daysNumber ?? "—"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Travellers")}</dt><dd className="mt-1">{detail.data.travellersCount ?? 1}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Budget")}</dt><dd className="mt-1">{money(detail.data)}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Pace")}</dt><dd className="mt-1">{detail.data.pace ?? "—"}</dd></div>
              <div><dt className="text-xs uppercase tracking-wide text-muted-foreground">{t("Trip id")}</dt><dd className="mt-1">#{detail.data.id}</dd></div>
            </dl>
          )}
        </section>
      )}
    </div>
  );
}
