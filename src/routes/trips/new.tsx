import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Minus, Plus, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, COUNTRIES, DESTINATIONS, destinationById, formatMoney, placeById, usdFor } from "@/lib/data";
import { actions, uid } from "@/lib/store";
import { HEALTH_NOTE_MAX, budgetSplit, estimatePerPerson, suggestItinerary } from "@/lib/trip";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/trips/new")({
  validateSearch: (s: Record<string, unknown>): { destination?: string } => (typeof s["destination"] === "string" ? { destination: s["destination"] } : {}),
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Plan a trip — SkyMate") },
    { name: "description", content: t("Create a trip with dates, travellers and a per-person budget.") },
    { property: "og:title", content: t("Plan a trip — SkyMate") },
    { property: "og:description", content: t("Build a day-by-day itinerary with estimated costs.") },
  ] }),
  component: NewTrip,
});

function Stepper({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return (
    <div><p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-3">
        <Button type="button" size="icon" variant="outline" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => set(value - 1)}><Minus /></Button>
        <span className="w-8 text-center font-display text-2xl" aria-live="polite">{value}</span>
        <Button type="button" size="icon" variant="outline" aria-label={`More ${label}`} disabled={value >= max} onClick={() => set(value + 1)}><Plus /></Button>
      </div>
    </div>
  );
}

/** A sensible dollar budget to start from: the destination's daily living cost in dollars, plus a fifth. */
const defaultBudget = (destinationId: string, dayCount: number) => {
  const daily = usdFor(destinationById(destinationId)?.dailyBudget ?? 0, destinationId);
  return Math.max(50, Math.round((daily * Math.max(1, dayCount) * 1.2) / 10) * 10);
};

function NewTrip() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [dest, setDest] = useState(search.destination && destinationById(search.destination) ? search.destination : "udaipur");
  const [start, setStart] = useState(() => new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10));
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(() => defaultBudget(dest, days));
  const [budgetEdited, setBudgetEdited] = useState(false);
  const [title, setTitle] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [pace, setPace] = useState<"relaxed" | "balanced" | "busy">("balanced");
  const [requests, setRequests] = useState("");
  const [health, setHealth] = useState("");
  const d = destinationById(dest);
  // The suggested budget follows the destination and the trip length until the traveller types their own.
  useEffect(() => { if (!budgetEdited) setBudget(defaultBudget(dest, days)); }, [dest, days, budgetEdited]);
  if (!d) return null;
  const preview = suggestItinerary(dest, days, interests, pace);
  const estimate = estimatePerPerson({ days: preview }, d.dailyBudget);
  const partialEstimate = d.dailyBudget === 0 || preview.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow={t("Planner")} title={t("Plan a new trip")} />
      <form className="space-y-6 rounded-3xl bg-card p-6 shadow-soft" onSubmit={(e) => {
        e.preventDefault();
        const id = uid();
        actions.saveTrip({ id, title: title.trim() || `${t(d.name)} getaway`, destinationId: dest, startDate: start, travelers, budgetPerPerson: budget, currency: "USD", days: preview, interests, pace, requests, health });
        void navigate({ to: "/trips/$id", params: { id } });
      }}>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("Destination")}</legend>
          <select aria-label={t("Trip destination")} value={dest} onChange={(e) => setDest(e.target.value)} className="h-12 w-full min-w-0 rounded-lg border bg-card px-3 text-sm">{COUNTRIES.map((country) => <optgroup key={country.code} label={`${country.flag} ${t(country.name)}`}>{DESTINATIONS.filter((destination) => destination.country === country.code).map((destination) => <option key={destination.id} value={destination.id}>{t(destination.name)}</option>)}</optgroup>)}</select>
        </fieldset>
        <label className="block text-sm font-medium">{t("Trip name")}<Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`${t(d.name)} getaway`} className="mt-2 h-11 rounded-full" /></label>
        <div className="grid gap-6 sm:grid-cols-3">
          <label className="block text-sm font-medium">{t("Start date")}<Input type="date" required value={start} onChange={(e) => setStart(e.target.value)} className="mt-2 h-11 rounded-full" /></label>
          <Stepper label={t("Days")} value={days} set={setDays} min={1} max={10} />
          <Stepper label={t("Travellers")} value={travelers} set={setTravelers} min={1} max={12} />
        </div>
        <label className="block text-sm font-medium">{t("Budget per person (")}$)
          <Input type="number" min={0} step={10} value={budget} onChange={(e) => { setBudgetEdited(true); setBudget(Math.max(0, Number(e.target.value) || 0)); }} className="mt-2 h-11 rounded-full" />
        </label>
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Button type="button" key={c.id} aria-pressed={interests.includes(c.id)} variant={interests.includes(c.id) ? "default" : "outline"} onClick={() => setInterests(interests.includes(c.id) ? interests.filter((x) => x !== c.id) : [...interests,c.id])}>{c.label}</Button>)}</div>
        <label className="block text-sm">{t("Pace")}<select aria-label={t("Pace")} value={pace} onChange={(e) => setPace(e.target.value as typeof pace)} className="ml-3 h-11 rounded-full border bg-card px-3"><option value="relaxed">{t("Relaxed")}</option><option value="balanced">{t("Balanced")}</option><option value="busy">{t("Busy")}</option></select></label>
        <label className="block text-sm">{t("Special requests")}<Input aria-label={t("Special requests")} value={requests} onChange={(e) => setRequests(e.target.value)} /></label>
        <label className="block text-sm">{t("Health status")}
          <Textarea aria-label={t("Health status")} value={health} onChange={(e) => setHealth(e.target.value)} maxLength={HEALTH_NOTE_MAX} placeholder={t("Allergies, medication, mobility needs…")} className="mt-2 min-h-20 rounded-2xl" />
          <span className="mt-1 flex justify-between gap-2 text-xs text-muted-foreground"><span>{t("Optional. Only shown on this trip's plan.")}</span><span dir="ltr">{health.length}/{HEALTH_NOTE_MAX}</span></span>
        </label>
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-sun" />{t("We'll suggest")} {preview.reduce((s, x) => s + x.items.length, 0)}{t("stops across")} {days}{t("days")}</p>
          <p className="mt-1 text-muted-foreground">{partialEstimate ? t("Known costs only:") : t("Estimated")} {formatMoney(estimate, dest)}{t("per person ·")} {formatMoney(estimate * travelers, dest)}{t("for the group")} {usdFor(estimate, dest) > budget && <span className="font-semibold text-destructive">{t("— over budget")}</span>}</p>
          {partialEstimate && <p className="mt-2 text-sm text-muted-foreground">{t("Some prices and daily living costs are not listed. This is not a complete trip budget.")}</p>}
        </div>
        <section><h2 className="mb-3 text-xl font-semibold">{t("Day-by-day itinerary preview")}</h2>
          <p className="mb-3 text-sm text-muted-foreground">{t("Indicative only. Meals 30%, accommodation 50%, transport 20% of daily living allowance; stop costs are additional. Confirm ticket prices before you travel.")}</p>
          {preview.map((day, i) => (
            <div key={day.id} className="border-t py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-semibold">{t("Day")} {i + 1}</h3></div>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">{day.items.map((it) => <li key={it.id}><span className="text-foreground">{it.time} · {it.title} · {it.placeId && placeById(it.placeId)?.guideOnly ? t("Price not listed") : it.cost ? `~${formatMoney(it.cost, d.id)}` : t("Free")}</span>{it.note && <span className="block text-xs">{it.note}</span>}</li>)}</ul>
            </div>))}
          <div className="mt-3 flex flex-wrap gap-3">{Object.entries(budgetSplit({ days: preview }, d.dailyBudget)).map(([k, v]) => <span key={k} className="text-sm capitalize">{k}: ~{formatMoney(v, d.id)}</span>)}</div>
        </section>
        <Button type="submit" size="lg" className="w-full">{t("Create trip")}</Button>
      </form>
    </div>
  );
}
