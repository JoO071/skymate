import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Minus, Plus, Sparkles } from "lucide-react";
import { categories, destinations, formatMoney, getDestination } from "../data";
import { actions } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Input, Select, Textarea } from "../components/ui/fields";
import { PageHeader } from "../components/ui/PageHeader";
import { cn } from "../lib/cn";

type Pace = "relaxed" | "balanced" | "busy";
const DAY_MS = 86_400_000;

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
  const [title, setTitle] = useState("");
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
  const used = budget ? Math.min(100, Math.round((estimate / budget) * 100)) : 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    // The interest chips double as the home recommendations signal, so they are saved in both places.
    if (interests.length) actions.update({ interests });
    const id = actions.saveTrip({
      title: title.trim() || destination?.name || "Trip",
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
    <form onSubmit={submit} className="mx-auto max-w-2xl">
      <PageHeader eyebrow={m.trips.eyebrow} title={m.trips.newTitle} />

      <div className="space-y-5 rounded-3xl bg-card p-6 shadow-soft">
        <label className="block text-sm font-medium">
          {m.trips.destination}
          <Select
            className="mt-2 w-full"
            value={destinationId}
            onChange={(event) => {
              const next = getDestination(event.target.value);
              setDestinationId(event.target.value);
              setBudget((next?.dailyBudget ?? 100) * days);
            }}
          >
            {destinations.map((item) => <option key={item.id} value={item.id}>{item.name}, {item.region}</option>)}
          </Select>
        </label>

        <label className="block text-sm font-medium">
          {m.trips.tripName}
          <Input className="mt-2" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={destination?.name} />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {m.trips.start}
            <Input type="date" className="mt-2" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </label>
          <Stepper label={m.trips.days} value={days} min={1} max={21} onChange={setDays} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Stepper label={m.trips.travellers} value={travellers} min={1} max={12} onChange={setTravellers} />
          <label className="block text-sm font-medium">
            {m.trips.budgetPerPerson}
            <span className="mt-2 flex h-11 items-center gap-2 rounded-full border border-input bg-card px-4">
              <span className="text-muted-foreground">$</span>
              <input
                type="number"
                min={0}
                step={50}
                aria-label={m.trips.budgetPerPerson}
                value={budget}
                onChange={(event) => setBudget(Math.max(0, Number(event.target.value)))}
                className="h-full w-full min-w-0 bg-transparent text-sm outline-none"
              />
            </span>
          </label>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">{m.trips.interests}</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const on = interests.includes(category.id);
              return (
                <Button
                  key={category.id}
                  type="button"
                  size="sm"
                  variant={on ? "default" : "outline"}
                  aria-pressed={on}
                  onClick={() => setInterests(on ? interests.filter((id) => id !== category.id) : [...interests, category.id])}
                >
                  <span aria-hidden>{category.emoji}</span> {category.label}
                </Button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">{m.trips.pace}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={m.trips.pace}>
            {(["relaxed", "balanced", "busy"] as const).map((option) => (
              <Button key={option} type="button" size="sm" variant={pace === option ? "default" : "outline"} aria-pressed={pace === option} onClick={() => setPace(option)}>
                {paceLabels[option]}
              </Button>
            ))}
          </div>
        </div>

        <label className="block text-sm font-medium">
          {m.trips.requests}
          <Textarea className="mt-2" value={requests} onChange={(event) => setRequests(event.target.value)} placeholder={m.trips.requestsPlaceholder} />
        </label>

        <div className="rounded-2xl bg-muted p-4 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-medium">{fill(m.trips.estimateFor, { days: String(days), travellers: String(travellers) })}</span>
            <span className="font-display text-xl font-semibold text-primary">{formatMoney(estimate)}</span>
          </div>
          <p className={cn("mt-1", overBudget ? "text-destructive" : "text-muted-foreground")}>
            {overBudget
              ? fill(m.trips.overBudget, { amount: formatMoney(estimate - budget) })
              : budget > estimate
                ? fill(m.trips.withinBudget, { amount: formatMoney(budget - estimate) })
                : m.trips.onBudget}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-primary/15" role="progressbar" aria-label={m.trips.budgetPerPerson} aria-valuenow={used} aria-valuemin={0} aria-valuemax={100}>
            <div className={cn("h-full rounded-full", overBudget ? "bg-destructive" : "bg-primary")} style={{ width: `${used}%` }} />
          </div>
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Sparkles className="h-3.5 w-3.5 text-teal" /> {m.trips.offlinePlan}</p>
        </div>

        <Button type="submit" size="lg" className="w-full">{m.trips.create}</Button>
      </div>
    </form>
  );
}
