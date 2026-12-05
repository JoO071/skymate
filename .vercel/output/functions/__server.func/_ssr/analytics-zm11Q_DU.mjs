import { f as destinationById, l as PLACES } from "./data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics-zm11Q_DU.js
var photoKeys = (entry) => entry.photoKeys ?? (entry.photoKey ? [entry.photoKey] : []);
function travelAnalytics(s) {
	const places = [...PLACES, ...s.customPlaces].filter((p) => s.visits[p.id]);
	const cities = new Set(places.map((p) => p.destinationId));
	const countries = new Set(places.map((p) => destinationById(p.destinationId)?.country).filter(Boolean));
	const regions = new Set(places.map((p) => destinationById(p.destinationId)?.region).filter(Boolean));
	const photos = s.journal.reduce((n, j) => n + photoKeys(j).length, 0);
	const completed = s.trips.flatMap((t) => t.days.flatMap((d) => d.items)).filter((i) => i.completed).length;
	const xp = places.length * 100 + s.journal.length * 40 + s.trips.length * 75 + s.foodTried.length * 25;
	return {
		places,
		cities,
		countries,
		regions,
		photos,
		completed,
		xp,
		level: Math.floor(xp / 500) + 1,
		levelProgress: xp % 500 / 5
	};
}
function achievements(s) {
	const a = travelAnalytics(s);
	return [
		{
			name: "First footprints",
			goal: 1,
			value: a.places.length,
			unit: "visited place"
		},
		{
			name: "Weekend wanderer",
			goal: 5,
			value: a.places.length,
			unit: "visited places"
		},
		{
			name: "Seasoned explorer",
			goal: 20,
			value: a.places.length,
			unit: "visited places"
		},
		{
			name: "City collector",
			goal: 3,
			value: a.cities.size,
			unit: "cities"
		},
		{
			name: "Across borders",
			goal: 2,
			value: a.countries.size,
			unit: "countries"
		},
		{
			name: "Regional rambler",
			goal: 3,
			value: a.regions.size,
			unit: "regions"
		},
		{
			name: "History keeper",
			goal: 3,
			value: a.places.filter((p) => p.category === "heritage").length,
			unit: "heritage visits"
		},
		{
			name: "Into the green",
			goal: 3,
			value: a.places.filter((p) => p.category === "nature").length,
			unit: "nature visits"
		},
		{
			name: "Dream list",
			goal: 5,
			value: s.saved.length,
			unit: "saved places"
		},
		{
			name: "Storyteller",
			goal: 5,
			value: s.journal.length,
			unit: "memories"
		},
		{
			name: "Through the lens",
			goal: 10,
			value: a.photos,
			unit: "journal photos"
		},
		{
			name: "Local palate",
			goal: 3,
			value: s.foodTried.length,
			unit: "dishes tried"
		},
		{
			name: "Journey architect",
			goal: 3,
			value: s.trips.length,
			unit: "planned trips"
		},
		{
			name: "Follow through",
			goal: 10,
			value: a.completed,
			unit: "completed stops"
		}
	].map((x) => ({
		...x,
		unlocked: x.value >= x.goal
	}));
}
//#endregion
export { photoKeys as n, travelAnalytics as r, achievements as t };
