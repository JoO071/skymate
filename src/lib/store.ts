import { useEffect, useSyncExternalStore } from "react";
import { usdFor, type CountryCode, type Place } from "./data";
import type { Trip } from "./trip";
import { savePhrase, type SavedPhrase } from "./phrasebook";

export type Theme = "light" | "dark" | "system";
export interface Visit { date: string; rating: number }
export interface JournalEntry { id: string; placeId?: string; caption: string; date: string; photoKey?: string; photoKeys?: string[]; title?: string; rating?: number }
export interface Review { id: string; rating: number; text: string; date: string }
export interface TranslationRecord { id: string; from: string; to: string; source: string; result: string; favorite: boolean; at: number }

export interface AppState {
  onboarded: boolean; country: CountryCode; name: string; theme: Theme;
  authLanguage?: "en" | "ar";
  phrases?: SavedPhrase[];
  saved: string[]; visits: Record<string, Visit>; notes: Record<string, string>;
  trips: Trip[]; journal: JournalEntry[]; translations: TranslationRecord[];
  customPlaces: Place[]; foodWanted: string[]; foodTried: string[];
  bio: string; avatarKey?: string; coverKey?: string;
  interests: string[];
  reviews: Record<string, Review[]>; readNotifications: string[];
  notifications: { tripReminders: boolean; journalReminders: boolean };
  privacy: { preciseLocation: boolean; shareJournal: boolean; usageStats: boolean };
}

const KEY = "travel-explorer:v1";
export const DEFAULT_STATE: AppState = {
  onboarded: false, country: "IN", name: "Traveller", theme: "light",
  saved: ["amber-fort", "eravikulam", "great-pyramid"],
  visits: { "city-palace": { date: "2026-02-14", rating: 5 }, "hawa-mahal": { date: "2025-12-03", rating: 4 } },
  notes: { "city-palace": "Ask for the combined ticket with the Crystal Gallery." },
  trips: [], journal: [
    { id: "j1", placeId: "city-palace", caption: "Golden hour over Lake Pichola from the palace balcony.", date: "2026-02-14" },
    { id: "j2", placeId: "hawa-mahal", caption: "Chai on a rooftop opposite the Palace of Winds.", date: "2025-12-03" },
  ],
  translations: [],
  customPlaces: [], foodWanted: [], foodTried: [], bio: "", interests: [], reviews: {}, readNotifications: [],
  notifications: { tripReminders: false, journalReminders: false },
  privacy: { preciseLocation: false, shareJournal: false, usageStats: false },
};

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

/**
 * Trips saved before the site moved to dollars keep their budget in the destination's own currency.
 * Turn that number into dollars once, so an old trip does not read as "$15,000".
 */
function migrateTrips(trips: Trip[] | undefined): Trip[] {
  if (!Array.isArray(trips)) return [];
  return trips.map((trip) => (trip.currency === "USD" ? trip : { ...trip, budgetPerPerson: Math.round(usdFor(trip.budgetPerPerson ?? 0, trip.destinationId)), currency: "USD" as const }));
}

function load() {  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const old = JSON.parse(raw) as Partial<AppState>;
      state = { ...DEFAULT_STATE, ...old, privacy: { ...DEFAULT_STATE.privacy, ...old.privacy }, notifications: { ...DEFAULT_STATE.notifications, ...old.notifications }, trips: migrateTrips(old.trips) };
    }
  } catch { /* corrupted storage falls back to defaults */ }
}

export function setState(fn: (s: AppState) => AppState) {
  if (typeof window === "undefined") return;
  load();
  state = fn(state);
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }
const getSnapshot = () => { load(); return state; };
const getServer = () => DEFAULT_STATE;

// The server cannot see what this browser has stored, so it always renders the defaults. The first
// client render has to match that HTML or React throws a hydration error (React #418) and the page
// flashes English before the stored language is applied. So the stored state is only read once the
// shell has hydrated: markHydrated() is called from the root component after mount.
let hydrated = false;
export function markHydrated() {
  if (hydrated) return;
  hydrated = true;
  listeners.forEach((l) => l());
}

export function getLanguageSnapshot() {
  return hydrated ? getSnapshot().authLanguage : getServer().authLanguage;
}

export function useApp<T>(select: (s: AppState) => T): T {
  const value = useSyncExternalStore(
    subscribe,
    () => select(hydrated ? getSnapshot() : getServer()),
    () => select(getServer()),
  );
  // Runs once the first component has hydrated, so the stored language and saved places apply from
  // the render after that instead of during hydration.
  useEffect(markHydrated, []);
  return value;
}

export const actions = {
  toggleSaved: (id: string) => setState((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
  setVisit: (id: string, v: Visit | null) => setState((s) => {
    const visits = { ...s.visits };
    if (v) visits[id] = v; else delete visits[id];
    return { ...s, visits };
  }),
  setNote: (id: string, note: string) => setState((s) => ({ ...s, notes: { ...s.notes, [id]: note } })),
  saveTrip: (t: Trip) => setState((s) => ({ ...s, trips: s.trips.some((x) => x.id === t.id) ? s.trips.map((x) => (x.id === t.id ? t : x)) : [...s.trips, t] })),
  deleteTrip: (id: string) => setState((s) => ({ ...s, trips: s.trips.filter((t) => t.id !== id) })),
  addJournal: (e: JournalEntry) => setState((s) => ({ ...s, journal: [e, ...s.journal] })),
  saveJournal: (e: JournalEntry) => setState((s) => ({ ...s, journal: s.journal.some((j) => j.id === e.id) ? s.journal.map((j) => j.id === e.id ? e : j) : [e, ...s.journal] })),
  addPlace: (p: Place) => setState((s) => ({ ...s, customPlaces: [...s.customPlaces, p] })),
  savePlace: (p: Place) => setState((s) => ({ ...s, customPlaces: s.customPlaces.some((x) => x.id === p.id) ? s.customPlaces.map((x) => x.id === p.id ? p : x) : [...s.customPlaces, p] })),
  deletePlace: (id: string) => setState((s) => {
    if (!s.customPlaces.some((p) => p.id === id)) return s;
    const visits = { ...s.visits }, notes = { ...s.notes }, reviews = { ...s.reviews };
    delete visits[id]; delete notes[id]; delete reviews[id];
    return { ...s, customPlaces: s.customPlaces.filter((p) => p.id !== id), saved: s.saved.filter((x) => x !== id), journal: s.journal.filter((j) => j.placeId !== id), visits, notes, reviews };
  }),
  savePhrase: (p: SavedPhrase) => setState((s) => ({ ...s, phrases: savePhrase(s.phrases ?? [], p) })),
  deletePhrase: (id: string) => setState((s) => ({ ...s, phrases: (s.phrases ?? []).filter((p) => p.id !== id) })),
  toggleFood: (id: string, list: "foodWanted" | "foodTried") => setState((s) => ({ ...s, [list]: s[list].includes(id) ? s[list].filter((x) => x !== id) : [...s[list], id] })),
  removeJournal: (id: string) => setState((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) })),
  addTranslation: (r: TranslationRecord) => setState((s) => ({ ...s, translations: [r, ...s.translations].slice(0, 50) })),
  toggleFavTranslation: (id: string) => setState((s) => ({ ...s, translations: s.translations.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t)) })),
  clearTranslations: () => setState((s) => ({ ...s, translations: s.translations.filter((t) => t.favorite) })),
  addReview: (placeId: string, r: Review) => setState((s) => ({ ...s, reviews: { ...s.reviews, [placeId]: [r, ...(s.reviews[placeId] ?? [])] } })),
  removeReview: (placeId: string, id: string) => setState((s) => ({ ...s, reviews: { ...s.reviews, [placeId]: (s.reviews[placeId] ?? []).filter((r) => r.id !== id) } })),
  markNotificationsRead: (ids: string[]) => setState((s) => ({ ...s, readNotifications: [...new Set([...s.readNotifications, ...ids])] })),
  update: (patch: Partial<AppState>) => setState((s) => ({ ...s, ...patch })),
  reset: () => setState(() => ({ ...DEFAULT_STATE, onboarded: true })),
  clear: () => setState(() => ({ ...DEFAULT_STATE, onboarded: true, phrases: [], saved: [], visits: {}, notes: {}, trips: [], journal: [], translations: [], customPlaces: [], foodWanted: [], foodTried: [], reviews: {}, readNotifications: [] })),
};

export const uid = () => Math.random().toString(36).slice(2, 10);
