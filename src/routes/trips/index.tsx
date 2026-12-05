import { createFileRoute, Link, useNavigate, useHydrated } from "@tanstack/react-router";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { motion } from "framer-motion";
import { Plane, Plus, Trash2 } from "lucide-react";
import { EmptyState, Img, PageHeader, rise, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { destinationById, formatMoney, placeById } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { estimateGroupTotal, estimatePerPerson } from "@/lib/trip";

export const Route = createFileRoute("/trips/")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: "Trips — SkyMate" },
    { name: "description", content: "Your planned trips with day-by-day itineraries and per-person budgets." },
    { property: "og:title", content: "My trips — SkyMate" },
    { property: "og:description", content: "Plan trips with per-person budgets." },
  ] }),
  component: Trips,
});

function Trips() {
  const trips = useApp((s) => s.trips);
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const visible = trips.filter(t => destinationById(t.destinationId));
  useWebMCP({
    name: "list_visible_trips", description: "Read the planned trips shown on this page; these stay in this browser.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("list_visible_trips", () => !hydrated ? "Trips are loading." : visible.map(t => `${t.id}: ${t.title}, ${t.startDate}, ${t.days.length} days, ${t.travelers} travellers`).join("\n") || "No trips planned yet."),
  });
  useWebMCP({
    name: "open_visible_trip", description: "Open an itinerary listed on the current trips page using its ID.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "ID from list_visible_trips." } }, required: ["id"], additionalProperties: false },
    annotations: { readOnlyHint: false },
    execute: ({ id }: { id: string }) => runWebMCPTool("open_visible_trip", async () => {
      if (!hydrated) throw new Error("Trips are loading; try again.");
      if (typeof id !== "string" || !visible.some(t => t.id === id)) throw new Error("Trip is not in the current view.");
      await navigate({ to: "/trips/$id", params: { id } });
      return "Opened the itinerary.";
    }),
  });
  return (
    <div>
      <PageHeader eyebrow="Planner" title="Your trips"><Button asChild variant="sun"><Link to="/trips/new"><Plus />New trip</Link></Button></PageHeader>
      {trips.length === 0 ? (
        <EmptyState icon={<Plane />} title="No trips planned yet" body="Pick a destination, dates and travellers — we'll suggest a day-by-day plan you can edit." action={<Button asChild><Link to="/trips/new">Plan your first trip</Link></Button>} />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
          {trips.map((t) => {
            const d = destinationById(t.destinationId);
            if (!d) return null;
            const partial = d.dailyBudget === 0 || t.days.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly && item.cost === 0));
            return (
              <motion.div key={t.id} variants={rise} whileHover={{ y: -3 }} className="relative overflow-hidden rounded-3xl bg-card shadow-soft">
                <Link to="/trips/$id" params={{ id: t.id }} className="block">
                  <Img src={d.image} alt={d.name} gradient={d.gradient} className="h-40" />
                  <div className="p-5">
                    <h2 className="text-xl font-semibold">{t.title}</h2>
                    <p className="text-sm text-muted-foreground">{t.startDate} · {t.days.length} days · {t.travelers} travellers</p>
                    <div className="mt-3 flex justify-between text-sm"><span>~{formatMoney(estimatePerPerson(t, d.dailyBudget), d.id)} / person</span><b>{formatMoney(estimateGroupTotal(t, d.dailyBudget), d.id)} total</b></div>
                    {partial && <p className="mt-1 text-xs text-muted-foreground">Known costs only · incomplete estimate</p>}
                  </div>
                </Link>
                <Button size="icon" variant="glass" aria-label={`Delete ${t.title}`} className="absolute right-3 top-3" onClick={() => actions.deleteTrip(t.id)}><Trash2 /></Button>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
