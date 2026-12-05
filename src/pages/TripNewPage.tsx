import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Minus, Plus, Sparkles } from "lucide-react";
import { categories, countries, destinations, formatMoney, getDestination } from "../data";
import { actions } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/fields";
import { PageHeader } from "../components/ui/PageHeader";

type Pace = "relaxed" | "balanced" | "busy";
const DAY_MS = 86_400_000;

/** Reference stepper: round outline buttons around a serif number. */
function Stepper({ label, value, onChange, min, max }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-3">
        <Button type="button" size="icon" variant="outline" aria-label={`${label} -`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-8 text-center font-display text-2xl" aria-live="polite">{value}</span>
        <Button type="button" size="icon" variant="outline" aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function TripNewPage() {
  const { m, fill } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const today = new Date().toISOString().slice(0, 10);
  const initialDestination = getDestination(params.get("destination") ?? "")?.id ?? destinations[0].id;

  const [destinationId, setDestinationId] = useState(initialDestination);
  const [startDate, setStartDate] = useState(today);
  const [days, setDays] = useState(3);
  const [travellers, setTravellers] = useState(2);
  const destination = getDestination(destinationId);
  const [budget, setBudget] = useState((destination?.dailyBudget ?? 100) * 3);
  const [interests, setInterests] = useState<string[]>([]);
  const [pace, setPace] = useState<Pace>("balanced");
  const [requests, setRequests] = useState("");

  const endDate = new Date(Date.parse(startDate) + (days - 1) * DAY_MS).toISOString().slice(0, 10);
  const estimate = (destination?.dailyBudget ?? 0) * days;
  const overBudget = budget > 0 && estimate > budget;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (interests.length) actions.update({ interests });
    const id = actions.saveTrip({
      title: fill(m.trips.getaway, { place: destination?.name ?? "SkyMate" }),
      destinationId,
      startDate,
      endDate,
      travellers,
      days: Array.from({ length: days }, () => []),
      budgetPerPerson: budget,
      interests,
      pace,
      requests: requests.trim(),
    });
    navigate(`/trips/${id}`);
  };

  const paceLabels = { relaxed: m.trips.paceRelaxed, balanced: m.trips.paceBalanced, busy: m.trips.paceBusy } as const;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow={m.trips.eyebrow} title={m.trips.newTitle} />
      <form onSubmit={submit} className="space-y-6 rounded-3xl bg-card p-6 shadow-soft">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{m.trips.destination}</legend>
          <select
            aria-label={m.trips.destination}
            value={destinationId}
            onChange={(event) => {
              const next = getDestination(event.target.value);
              setDestinationId(event.target.value);
              setBudget((next?.dailyBudget ?? 100) * days);
            }}
            className="h-12 w-full min-w-0 rounded-lg border bg-card px-3 text-sm"
          >
            {countries.map((country) => (
              <optgroup key={country.code} label={country.name}>
                {destinations.filter((item) => item.country === country.code).map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            {m.trips.start}
            <Input type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 h-11 rounded-full" />
          </label>
          <Stepper label={m.trips.days} value={days} min={1} max={10} onChange={setDays} />
          <Stepper label={m.trips.travellers} value={travellers} min={1} max={12} onChange={setTravellers} />
        </div>

        <label className="block text-sm font-medium">
          {m.trips.budgetPerPerson} ($)
          <Input
            type="number"
            min={0}
            step={500}
            value={budget}
            onChange={(event) => setBudget(Math.max(0, Number(event.target.value)))}
            className="mt-2 h-11 rounded-full"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const on = interests.includes(category.id);
            return (
              <Button
                key={category.id}
                type="button"
                aria-pressed={on}
                variant={on ? "default" : "outline"}
                onClick={() => setInterests(on ? interests.filter((id) => id !== category.id) : [...interests, category.id])}
              >
                {category.label}
              </Button>
            );
          })}
        </div>

        <label className="block text-sm">
          {m.trips.pace}
          <select aria-label={m.trips.pace} value={pace} onChange={(event) => setPace(event.target.value as Pace)} className="ms-3 h-11 rounded-full border bg-card px-3">
            <option value="relaxed">{paceLabels.relaxed}</option>
            <option value="balanced">{paceLabels.balanced}</option>
            <option value="busy">{paceLabels.busy}</option>
          </select>
        </label>

        <label className="block text-sm">
          {m.trips.requests}
          <Input aria-label={m.trips.requests} value={requests} onChange={(event) => setRequests(event.target.value)} placeholder={m.trips.requestsPlaceholder} className="mt-2" />
        </label>

        <div className="rounded-2xl bg-muted p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-sun" />
            {fill(m.trips.stopsLine, { days: String(days) })}
          </p>
          <p className="mt-1 text-muted-foreground">
            {fill(m.trips.estimateLine, { amount: formatMoney(estimate), group: formatMoney(estimate * travellers) })}
            {overBudget && <span className="font-semibold text-destructive"> — {m.trips.overBudgetShort}</span>}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{m.trips.offlinePlan}</p>
        </div>

        <Button type="submit" size="lg" className="w-full">{m.trips.create}</Button>
      </form>
    </div>
  );
}
