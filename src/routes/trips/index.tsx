import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plane, Plus, Trash2 } from "lucide-react";
import { EmptyState, Img, PageHeader, rise, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { destinationById, formatMoney, placeById } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { estimateGroupTotal, estimatePerPerson } from "@/lib/trip";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/trips/")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Trips — SkyMate") },
    { name: "description", content: t("Your planned trips with day-by-day itineraries and per-person budgets.") },
    { property: "og:title", content: t("My trips — SkyMate") },
    { property: "og:description", content: t("Plan trips with per-person budgets.") },
  ] }),
  component: Trips,
});

function Trips() {
  const trips = useApp((s) => s.trips);
  return (
    <div>
      <PageHeader eyebrow={t("Planner")} title={t("Your trips")}><Button asChild variant="sun"><Link to="/trips/new"><Plus />{t("New trip")}</Link></Button></PageHeader>
      {trips.length === 0 ? (
        <EmptyState icon={<Plane />} title={t("No trips planned yet")} body={t("Pick a destination, dates and travellers — we'll suggest a day-by-day plan you can edit.")} action={<Button asChild><Link to="/trips/new">{t("Plan your first trip")}</Link></Button>} />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => {
            const d = destinationById(trip.destinationId);
            if (!d) return null;
            const partial = d.dailyBudget === 0 || trip.days.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly && item.cost === 0));
            return (
              <motion.div key={trip.id} variants={rise} whileHover={{ y: -3 }} className="relative overflow-hidden rounded-3xl bg-card shadow-soft">
                <Link to="/trips/$id" params={{ id: trip.id }} className="block">
                  <Img src={d.image} alt={t(d.name)} gradient={d.gradient} className="h-40" />
                  <div className="p-5">
                    <h2 className="text-xl font-semibold">{trip.title}</h2>
                    <p className="text-sm text-muted-foreground">{trip.startDate} · {trip.days.length}{t("days ·")} {trip.travelers}{t("travellers")}</p>
                    <div className="mt-3 flex justify-between text-sm"><span>~{formatMoney(estimatePerPerson(trip, d.dailyBudget), d.id)}{t("/ person")}</span><b>{formatMoney(estimateGroupTotal(trip, d.dailyBudget), d.id)}{t("total")}</b></div>
                    {partial && <p className="mt-1 text-xs text-muted-foreground">{t("Known costs only · incomplete estimate")}</p>}
                  </div>
                </Link>
                <Button size="icon" variant="glass" aria-label={`Delete ${trip.title}`} className="absolute right-3 top-3" onClick={() => actions.deleteTrip(trip.id)}><Trash2 /></Button>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
