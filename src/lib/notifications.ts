import type { AppState } from "./store";
import { destinationById } from "./data";
export interface AppNotification { id: string; title: string; body: string; to: string; when: string }
/** Derived in-app reminders: upcoming trips, unrated visits and food to try. Never persisted. */
export function buildNotifications(s: AppState, today = new Date()): AppNotification[] {
  const out: AppNotification[] = [];
  const day = 86400000;
  for (const t of s.trips) {
    const days = Math.ceil((new Date(t.startDate).getTime() - today.getTime()) / day);
    if (days >= 0 && days <= 30) out.push({ id: `trip-${t.id}-${t.startDate}`, title: days === 0 ? `${t.title} starts today` : `${t.title} in ${days} day${days === 1 ? "" : "s"}`, body: `Check your plan for ${destinationById(t.destinationId)?.name ?? "your trip"}.`, to: `/trips/${t.id}`, when: t.startDate });
  }
  const visitsNoMemory = Object.entries(s.visits).filter(([id]) => !s.journal.some((j) => j.placeId === id));
  for (const [id, v] of visitsNoMemory.slice(0, 3)) out.push({ id: `memory-${id}`, title: "Add a memory", body: "You marked a place visited but have no photos or notes for it yet.", to: `/place/${id}`, when: v.date });
  const wanted = s.foodWanted.filter((f) => !s.foodTried.includes(f));
  if (wanted.length) out.push({ id: `food-${wanted.length}`, title: `${wanted.length} dish${wanted.length > 1 ? "es" : ""} to try`, body: "Your want-to-try list is waiting.", to: "/food", when: "" });
  return out;
}
