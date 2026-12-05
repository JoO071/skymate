import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plane, Plus, Trash2 } from "lucide-react";
import { formatMoney, getDestination, getPlace } from "../data";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Img } from "../components/ui/Img";
import { PageHeader } from "../components/ui/PageHeader";
import { EmptyState } from "../components/ui/Section";
import { rise, stagger } from "../lib/motion";
import { tripCostPerPerson, tripDays } from "../lib/trips";
import { authMode } from "../api/client";
import { listTrips, type ApiTrip } from "../lib/api/trips";

export function TripsPage() {
  const { m, fill } = useI18n();
  const trips = useAppState((s) => s.trips);
  const [serverTrips, setServerTrips] = useState<ApiTrip[]>([]);

  // The API can list a signed-in account's trips but cannot create them yet, so these are read only.
  useEffect(() => {
    let alive = true;
    void (async () => {
      if ((await authMode()) !== "server") return;
      try {
        const saved = await listTrips();
        if (alive) setServerTrips(saved);
      } catch {
        /* offline: the trips on this device are the whole list */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      <PageHeader eyebrow={m.trips.eyebrow} title={m.trips.title}>
        <Button asChild variant="sun">
          <Link to="/trips/new"><Plus />{m.trips.newTrip}</Link>
        </Button>
      </PageHeader>

      {trips.length === 0 ? (
        <EmptyState>
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-card text-teal"><Plane /></span>
          <span className="block text-base font-semibold text-foreground">{m.trips.emptyTitle}</span>
          <span className="mt-1 block">{m.trips.emptyBody}</span>
          <Button asChild className="mt-4"><Link to="/trips/new">{m.trips.empty}</Link></Button>
        </EmptyState>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => {
            const destination = getDestination(trip.destinationId);
            const days = tripDays(trip);
            const perPerson = tripCostPerPerson(trip);
            const planned = trip.days.flat();
            // Reference rule: the estimate is incomplete when the destination has no daily budget, a day has nothing
            // planned, or a stop has no known cost. It only counts entry costs, so most trips show the note.
            const partial = !destination?.dailyBudget || planned.length === 0 || trip.days.some((day) => day.length === 0) || planned.some((id) => !getPlace(id)?.cost);
            return (
              <motion.div key={trip.id} variants={rise} whileHover={{ y: -3 }} className="relative overflow-hidden rounded-3xl bg-card shadow-soft">
                <Link to={`/trips/${trip.id}`} className="block">
                  <Img src={destination?.image} alt={destination?.name ?? ""} gradient={destination?.gradient} className="h-40 w-full" />
                  <div className="p-5">
                    <h2 className="text-xl font-semibold">{trip.title}</h2>
                    <p className="text-sm text-muted-foreground">{fill(m.trips.summary, { date: trip.startDate, days, travellers: trip.travellers })}</p>
                    <div className="mt-3 flex justify-between text-sm">
                      <span>{planned.length ? fill(m.trips.perPerson, { amount: formatMoney(perPerson, trip.destinationId) }) : "—"}</span>
                      <b>{planned.length ? fill(m.trips.groupTotal, { amount: formatMoney(perPerson * trip.travellers, trip.destinationId) }) : "—"}</b>
                    </div>
                    {partial && <p className="mt-1 text-xs text-muted-foreground">{m.trips.knownCosts}</p>}
                  </div>
                </Link>
                <Button size="icon" variant="glass" aria-label={`${m.common.delete} ${trip.title}`} className="absolute end-3 top-3" onClick={() => actions.deleteTrip(trip.id)}>
                  <Trash2 />
                </Button>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {serverTrips.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="text-2xl font-semibold">{m.trips.serverTitle}</h2>
          <p className="text-sm text-muted-foreground">{m.trips.serverHint}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {serverTrips.map((trip) => (
              <li key={trip.id} className="rounded-3xl bg-card p-5 shadow-soft">
                <p className="text-xl font-semibold">{trip.destination}</p>
                <p className="text-sm text-muted-foreground">{trip.startDate} · {fill(m.trips.serverDays, { n: trip.daysNumber })} · {trip.travellersCount} {m.trips.travellers}</p>
                <p className="mt-2 text-sm">{fill(m.trips.serverBudget, { amount: trip.budget, currency: trip.currency })}</p>
                <p className="text-sm text-muted-foreground">{fill(m.trips.serverPace, { pace: trip.pace })}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
