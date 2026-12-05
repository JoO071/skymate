import { h as placesFor } from "./data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/trip-BqwON3g_.js
var TIMES = [
	"09:00",
	"13:00",
	"17:00"
];
/** Spread a destination's places across days, up to three stops per day. */
function suggestItinerary(destinationId, dayCount, interests = [], pace = "balanced") {
	const places = [...placesFor(destinationId)].sort((a, b) => Number(interests.includes(b.category)) - Number(interests.includes(a.category)));
	const cap = pace === "relaxed" ? 2 : pace === "busy" ? 4 : 3;
	const days = Array.from({ length: Math.max(1, dayCount) }, (_, i) => ({
		id: `${destinationId}-day-${i}`,
		items: []
	}));
	places.forEach((p, i) => {
		const day = days[i % days.length];
		if (day && day.items.length < cap) day.items.push({
			id: `${destinationId}-${i}`,
			title: p.name,
			time: TIMES[day.items.length] ?? "18:00",
			cost: p.cost,
			placeId: p.id,
			kind: "attraction",
			...p.guideOnly ? { note: "Price not listed; add a current local estimate before budgeting." } : {}
		});
	});
	return days;
}
function moveStop(days, from, itemId, to, index) {
	const item = days.find((d) => d.id === from)?.items.find((i) => i.id === itemId);
	if (!item || !days.some((d) => d.id === to)) return days;
	return days.map((d) => ({
		...d,
		items: d.items.filter((i) => i.id !== itemId)
	})).map((d) => d.id === to ? {
		...d,
		items: [
			...d.items.slice(0, Math.max(0, index)),
			item,
			...d.items.slice(Math.max(0, index))
		]
	} : d);
}
function budgetSplit(trip, dailyBudget) {
	const living = dailyBudget * trip.days.length;
	return {
		accommodation: living * .5,
		meals: living * .3,
		transport: living * .2,
		stops: activityCostPerPerson(trip)
	};
}
/** Per-person cost of planned activities. */
function activityCostPerPerson(trip) {
	return trip.days.reduce((s, d) => s + d.items.reduce((a, i) => a + i.cost, 0), 0);
}
/** Estimated per-person total: activities plus daily living costs for each day. */
function estimatePerPerson(trip, dailyBudget) {
	return activityCostPerPerson(trip) + dailyBudget * trip.days.length;
}
function estimateGroupTotal(trip, dailyBudget) {
	return estimatePerPerson(trip, dailyBudget) * Math.max(1, trip.travelers);
}
//#endregion
export { moveStop as a, estimatePerPerson as i, budgetSplit as n, suggestItinerary as o, estimateGroupTotal as r, activityCostPerPerson as t };
