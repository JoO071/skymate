import { placesFor, type Place } from "./data";

export interface ItineraryItem { id: string; title: string; time: string; cost: number; placeId?: string; completed?: boolean; kind?: "attraction" | "food" | "custom"; note?: string }
export interface TripDay { id: string; items: ItineraryItem[] }
export interface Trip {
  id: string; title: string; destinationId: string; startDate: string; travelers: number;
  budgetPerPerson: number; days: TripDay[];
  /** "USD" on trips made after every price moved to dollars; missing on older trips saved in the destination's currency. */
  currency?: "USD";
  interests?: string[]; pace?: "relaxed" | "balanced" | "busy"; requests?: string;
  /** Optional free text: allergies, medication, mobility needs. Missing on trips saved before it existed. */
  health?: string;
}

/** Longest health note the planner accepts. */
export const HEALTH_NOTE_MAX = 300;

const TIMES = ["09:00", "13:00", "17:00"];

/** Spread a destination's places across days, up to three stops per day. */
export function suggestItinerary(destinationId: string, dayCount: number, interests: string[] = [], pace: Trip["pace"] = "balanced"): TripDay[] {
  const places: Place[] = [...placesFor(destinationId)].sort((a, b) => Number(interests.includes(b.category)) - Number(interests.includes(a.category)));
  const cap = pace === "relaxed" ? 2 : pace === "busy" ? 4 : 3;
  const days: TripDay[] = Array.from({ length: Math.max(1, dayCount) }, (_, i) => ({ id: `${destinationId}-day-${i}`, items: [] }));
  places.forEach((p, i) => {
    const day = days[i % days.length];
    if (day && day.items.length < cap) day.items.push({ id: `${destinationId}-${i}`, title: p.name, time: TIMES[day.items.length] ?? "18:00", cost: p.cost, placeId: p.id, kind: "attraction", ...(p.guideOnly ? { note: "Price not listed; add a current local estimate before budgeting." } : {}) });
  });
  return days;
}
export function moveStop(days: TripDay[], from: string, itemId: string, to: string, index: number): TripDay[] {
  const item = days.find((d) => d.id === from)?.items.find((i) => i.id === itemId);
  if (!item || !days.some((d) => d.id === to)) return days;
  const removed = days.map((d) => ({ ...d, items: d.items.filter((i) => i.id !== itemId) }));
  return removed.map((d) => d.id === to ? { ...d, items: [...d.items.slice(0, Math.max(0, index)), item, ...d.items.slice(Math.max(0, index))] } : d);
}
export function budgetSplit(trip: Pick<Trip, "days">, dailyBudget: number) {
  const living = dailyBudget * trip.days.length;
  return { accommodation: living * .5, meals: living * .3, transport: living * .2, stops: activityCostPerPerson(trip) };
}

/** Per-person cost of planned activities. */
export function activityCostPerPerson(trip: Pick<Trip, "days">) {
  return trip.days.reduce((s, d) => s + d.items.reduce((a, i) => a + i.cost, 0), 0);
}
/** Estimated per-person total: activities plus daily living costs for each day. */
export function estimatePerPerson(trip: Pick<Trip, "days">, dailyBudget: number) {
  return activityCostPerPerson(trip) + dailyBudget * trip.days.length;
}
export function estimateGroupTotal(trip: Pick<Trip, "days" | "travelers">, dailyBudget: number) {
  return estimatePerPerson(trip, dailyBudget) * Math.max(1, trip.travelers);
}
