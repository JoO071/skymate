import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-Chb6tScu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var PHRASE_CATEGORIES = [
	"Travel",
	"Work",
	"Study",
	"Others"
];
function validPhrase(phrase) {
	return Boolean(phrase.original.trim() && phrase.translated.trim() && PHRASE_CATEGORIES.includes(phrase.category));
}
function savePhrase(phrases, phrase) {
	if (!validPhrase(phrase)) return phrases;
	const normalized = {
		...phrase,
		original: phrase.original.trim(),
		translated: phrase.translated.trim()
	};
	return phrases.some((p) => p.id === phrase.id) ? phrases.map((p) => p.id === phrase.id ? normalized : p) : [normalized, ...phrases];
}
var KEY = "travel-explorer:v1";
var DEFAULT_STATE = {
	onboarded: false,
	country: "IN",
	name: "Traveller",
	theme: "light",
	saved: [
		"amber-fort",
		"eravikulam",
		"great-pyramid"
	],
	visits: {
		"city-palace": {
			date: "2026-02-14",
			rating: 5
		},
		"hawa-mahal": {
			date: "2025-12-03",
			rating: 4
		}
	},
	notes: { "city-palace": "Ask for the combined ticket with the Crystal Gallery." },
	trips: [],
	journal: [{
		id: "j1",
		placeId: "city-palace",
		caption: "Golden hour over Lake Pichola from the palace balcony.",
		date: "2026-02-14"
	}, {
		id: "j2",
		placeId: "hawa-mahal",
		caption: "Chai on a rooftop opposite the Palace of Winds.",
		date: "2025-12-03"
	}],
	translations: [],
	customPlaces: [],
	foodWanted: [],
	foodTried: [],
	bio: "",
	interests: [],
	reviews: {},
	readNotifications: [],
	notifications: {
		tripReminders: false,
		journalReminders: false
	},
	privacy: {
		preciseLocation: false,
		shareJournal: false,
		usageStats: false
	}
};
var state = DEFAULT_STATE;
var loaded = false;
var listeners = /* @__PURE__ */ new Set();
function load() {
	if (loaded || typeof window === "undefined") return;
	loaded = true;
	try {
		const raw = window.localStorage.getItem(KEY);
		if (raw) {
			const old = JSON.parse(raw);
			state = {
				...DEFAULT_STATE,
				...old,
				privacy: {
					...DEFAULT_STATE.privacy,
					...old.privacy
				},
				notifications: {
					...DEFAULT_STATE.notifications,
					...old.notifications
				}
			};
		}
	} catch {}
}
function setState(fn) {
	if (typeof window === "undefined") return;
	load();
	state = fn(state);
	try {
		window.localStorage.setItem(KEY, JSON.stringify(state));
	} catch {}
	listeners.forEach((l) => l());
}
function subscribe(l) {
	listeners.add(l);
	return () => listeners.delete(l);
}
var getSnapshot = () => {
	load();
	return state;
};
var getServer = () => DEFAULT_STATE;
function useApp(select) {
	return (0, import_react.useSyncExternalStore)(subscribe, () => select(getSnapshot()), () => select(getServer()));
}
var actions = {
	toggleSaved: (id) => setState((s) => ({
		...s,
		saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id]
	})),
	setVisit: (id, v) => setState((s) => {
		const visits = { ...s.visits };
		if (v) visits[id] = v;
		else delete visits[id];
		return {
			...s,
			visits
		};
	}),
	setNote: (id, note) => setState((s) => ({
		...s,
		notes: {
			...s.notes,
			[id]: note
		}
	})),
	saveTrip: (t) => setState((s) => ({
		...s,
		trips: s.trips.some((x) => x.id === t.id) ? s.trips.map((x) => x.id === t.id ? t : x) : [...s.trips, t]
	})),
	deleteTrip: (id) => setState((s) => ({
		...s,
		trips: s.trips.filter((t) => t.id !== id)
	})),
	addJournal: (e) => setState((s) => ({
		...s,
		journal: [e, ...s.journal]
	})),
	saveJournal: (e) => setState((s) => ({
		...s,
		journal: s.journal.some((j) => j.id === e.id) ? s.journal.map((j) => j.id === e.id ? e : j) : [e, ...s.journal]
	})),
	addPlace: (p) => setState((s) => ({
		...s,
		customPlaces: [...s.customPlaces, p]
	})),
	savePlace: (p) => setState((s) => ({
		...s,
		customPlaces: s.customPlaces.some((x) => x.id === p.id) ? s.customPlaces.map((x) => x.id === p.id ? p : x) : [...s.customPlaces, p]
	})),
	deletePlace: (id) => setState((s) => {
		if (!s.customPlaces.some((p) => p.id === id)) return s;
		const visits = { ...s.visits }, notes = { ...s.notes }, reviews = { ...s.reviews };
		delete visits[id];
		delete notes[id];
		delete reviews[id];
		return {
			...s,
			customPlaces: s.customPlaces.filter((p) => p.id !== id),
			saved: s.saved.filter((x) => x !== id),
			journal: s.journal.filter((j) => j.placeId !== id),
			visits,
			notes,
			reviews
		};
	}),
	savePhrase: (p) => setState((s) => ({
		...s,
		phrases: savePhrase(s.phrases ?? [], p)
	})),
	deletePhrase: (id) => setState((s) => ({
		...s,
		phrases: (s.phrases ?? []).filter((p) => p.id !== id)
	})),
	toggleFood: (id, list) => setState((s) => ({
		...s,
		[list]: s[list].includes(id) ? s[list].filter((x) => x !== id) : [...s[list], id]
	})),
	removeJournal: (id) => setState((s) => ({
		...s,
		journal: s.journal.filter((j) => j.id !== id)
	})),
	addTranslation: (r) => setState((s) => ({
		...s,
		translations: [r, ...s.translations].slice(0, 50)
	})),
	toggleFavTranslation: (id) => setState((s) => ({
		...s,
		translations: s.translations.map((t) => t.id === id ? {
			...t,
			favorite: !t.favorite
		} : t)
	})),
	clearTranslations: () => setState((s) => ({
		...s,
		translations: s.translations.filter((t) => t.favorite)
	})),
	addReview: (placeId, r) => setState((s) => ({
		...s,
		reviews: {
			...s.reviews,
			[placeId]: [r, ...s.reviews[placeId] ?? []]
		}
	})),
	removeReview: (placeId, id) => setState((s) => ({
		...s,
		reviews: {
			...s.reviews,
			[placeId]: (s.reviews[placeId] ?? []).filter((r) => r.id !== id)
		}
	})),
	markNotificationsRead: (ids) => setState((s) => ({
		...s,
		readNotifications: [.../* @__PURE__ */ new Set([...s.readNotifications, ...ids])]
	})),
	update: (patch) => setState((s) => ({
		...s,
		...patch
	})),
	reset: () => setState(() => ({
		...DEFAULT_STATE,
		onboarded: true
	})),
	clear: () => setState(() => ({
		...DEFAULT_STATE,
		onboarded: true,
		phrases: [],
		saved: [],
		visits: {},
		notes: {},
		trips: [],
		journal: [],
		translations: [],
		customPlaces: [],
		foodWanted: [],
		foodTried: [],
		reviews: {},
		readNotifications: []
	}))
};
var uid = () => Math.random().toString(36).slice(2, 10);
//#endregion
export { validPhrase as a, useApp as i, actions as n, uid as r, PHRASE_CATEGORIES as t };
