import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Minus, Plus, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, COUNTRIES, DESTINATIONS, destinationById, formatMoney, placeById } from "@/lib/data";
import { actions, uid } from "@/lib/store";
import { budgetSplit, estimatePerPerson, suggestItinerary } from "@/lib/trip";
import { useServerFn } from "@tanstack/react-start";
import { planTripWithAI, type AiPlan } from "@/lib/ai-planner.functions";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/trips/new")({
  validateSearch: (s: Record<string, unknown>): { destination?: string } => (typeof s["destination"] === "string" ? { destination: s["destination"] } : {}),
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: "Plan a trip — SkyMate" },
    { name: "description", content: "Create a trip with dates, travellers and a per-person budget." },
    { property: "og:title", content: "Plan a trip — SkyMate" },
    { property: "og:description", content: "Build a day-by-day itinerary with estimated costs." },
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

function NewTrip() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [dest, setDest] = useState(search.destination && destinationById(search.destination) ? search.destination : "udaipur");
  const [start, setStart] = useState(() => new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10));
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(15000);
  const [title, setTitle] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [pace, setPace] = useState<"relaxed" | "balanced" | "busy">("balanced");
  const [requests, setRequests] = useState("");
  const [ai, setAi] = useState<AiPlan | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const { user } = useAuth();
  const plan = useServerFn(planTripWithAI);
  useEffect(() => { setAi(null); }, [dest, days, pace, interests]);
  const d = destinationById(dest);
  if (!d) return null;
  const preview = ai?.days ?? suggestItinerary(dest, days, interests, pace);
  const runAi = async () => {
    setAiBusy(true);
    try { setAi(await plan({ data: { destinationId: dest, days, interests, pace, budgetPerPerson: budget, travelers, requests } })); }
    catch (e) { toast.error(e instanceof Error ? e.message : "AI planner unavailable — using the local plan."); }
    finally { setAiBusy(false); }
  };
  const aiLiving = ai ? ai.living.reduce((t, l) => t + l.stay + l.food + l.transport, 0) : 0;
  const estimate = ai ? ai.days.reduce((t, x) => t + x.items.reduce((a, i) => a + i.cost, 0), 0) + aiLiving : estimatePerPerson({ days: preview }, d.dailyBudget);
  const partialEstimate = !ai && (d.dailyBudget === 0 || preview.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly)));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Planner" title="Plan a new trip" />
      <form className="space-y-6 rounded-3xl bg-card p-6 shadow-soft" onSubmit={(e) => {
        e.preventDefault();
        const id = uid();
        actions.saveTrip({ id, title: title.trim() || `${d.name} getaway`, destinationId: dest, startDate: start, travelers, budgetPerPerson: budget, days: preview, interests, pace, requests });
        void navigate({ to: "/trips/$id", params: { id } });
      }}>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Destination</legend>
          <select aria-label="Trip destination" value={dest} onChange={(e) => setDest(e.target.value)} className="h-12 w-full min-w-0 rounded-lg border bg-card px-3 text-sm">{COUNTRIES.map((country) => <optgroup key={country.code} label={`${country.flag} ${country.name}`}>{DESTINATIONS.filter((destination) => destination.country === country.code).map((destination) => <option key={destination.id} value={destination.id}>{destination.name}</option>)}</optgroup>)}</select>
        </fieldset>
        <label className="block text-sm font-medium">Trip name<Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`${d.name} getaway`} className="mt-2 h-11 rounded-full" /></label>
        <div className="grid gap-6 sm:grid-cols-3">
          <label className="block text-sm font-medium">Start date<Input type="date" required value={start} onChange={(e) => setStart(e.target.value)} className="mt-2 h-11 rounded-full" /></label>
          <Stepper label="Days" value={days} set={setDays} min={1} max={10} />
          <Stepper label="Travellers" value={travelers} set={setTravelers} min={1} max={12} />
        </div>
        <label className="block text-sm font-medium">Budget per person ({d.id && formatMoney(0, d.id).replace("0", "")})
          <Input type="number" min={0} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="mt-2 h-11 rounded-full" />
        </label>
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Button type="button" key={c.id} aria-pressed={interests.includes(c.id)} variant={interests.includes(c.id) ? "default" : "outline"} onClick={() => setInterests(interests.includes(c.id) ? interests.filter((x) => x !== c.id) : [...interests,c.id])}>{c.label}</Button>)}</div>
        <label className="block text-sm">Pace<select aria-label="Pace" value={pace} onChange={(e) => setPace(e.target.value as typeof pace)} className="ml-3 h-11 rounded-full border bg-card px-3"><option value="relaxed">Relaxed</option><option value="balanced">Balanced</option><option value="busy">Busy</option></select></label>
        <label className="block text-sm">Special requests<Input aria-label="Special requests" value={requests} onChange={(e) => setRequests(e.target.value)} /></label>
        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-sun" />We'll suggest {preview.reduce((s, x) => s + x.items.length, 0)} stops across {days} days</p>
          <p className="mt-1 text-muted-foreground">{partialEstimate ? "Known costs only:" : "Estimated"} {formatMoney(estimate, dest)} per person · {formatMoney(estimate * travelers, dest)} for the group {estimate > budget && <span className="font-semibold text-destructive">— over budget</span>}</p>
          {partialEstimate && <p className="mt-2 text-sm text-muted-foreground">Some prices and daily living costs are not listed. This is not a complete trip budget.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">{user ? <Button type="button" variant="sun" disabled={aiBusy} onClick={() => void runAi()}><Sparkles />{aiBusy ? "Planning…" : ai ? "Re-plan with AI" : "Plan with AI"}</Button> : <p className="text-sm text-muted-foreground"><Link to="/auth" className="text-teal underline">Sign in</Link> to plan with AI.</p>}{ai && <Button type="button" variant="ghost" onClick={() => setAi(null)}>Use local plan</Button>}</div>
        {aiBusy && <p role="status" className="animate-pulse rounded-2xl bg-muted p-3 text-sm">Searching current ticket, hotel, food and transport prices online… this can take up to a minute.</p>}
        {ai && <p className="rounded-2xl bg-accent p-3 text-sm text-accent-foreground">AI plan: {ai.summary} Prices were looked up online just now; confirm before paying.</p>}
        <section><h2 className="mb-3 text-xl font-semibold">{ai ? "AI day-by-day plan with live prices" : "Local itinerary preview"}</h2>
          {!ai && <p className="mb-3 text-sm text-muted-foreground">Indicative only. Meals 30%, accommodation 50%, transport 20% of daily living allowance; stop costs are additional. Use “Plan with AI” for current prices.</p>}
          {preview.map((day, i) => { const l = ai?.living[i]; return (
            <div key={day.id} className="border-t py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-semibold">Day {i + 1}</h3>{l && <span className="text-xs text-muted-foreground">Stay ~{formatMoney(l.stay, d.id)} · Food ~{formatMoney(l.food, d.id)} · Transport ~{formatMoney(l.transport, d.id)} · Day total ~{formatMoney(l.stay + l.food + l.transport + day.items.reduce((a, x) => a + x.cost, 0), d.id)}</span>}</div>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">{day.items.map((it) => <li key={it.id}><span className="text-foreground">{it.time} · {it.title} · {!ai && it.placeId && placeById(it.placeId)?.guideOnly ? "Price not listed" : it.cost ? `~${formatMoney(it.cost, d.id)}` : "Free"}</span>{it.note && <span className="block text-xs">{it.note}</span>}</li>)}</ul>
            </div>); })}
          {!ai && <div className="mt-3 flex flex-wrap gap-3">{Object.entries(budgetSplit({ days: preview }, d.dailyBudget)).map(([k, v]) => <span key={k} className="text-sm capitalize">{k}: ~{formatMoney(v, d.id)}</span>)}</div>}
          {ai && ai.sources.length > 0 && <div className="mt-3 text-xs"><p className="font-semibold">Price sources</p><ul className="flex flex-wrap gap-x-3">{ai.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-teal underline">{s.title}</a></li>)}</ul></div>}
        </section>
        <Button type="submit" size="lg" className="w-full">Create trip</Button>
      </form>
    </div>
  );
}
