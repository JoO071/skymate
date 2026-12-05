import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-DEgvZhrl.js
var $$splitComponentImporter = () => import("./new-D4w0dX0R.mjs");
var Route = createFileRoute("/trips/new")({
	validateSearch: (s) => typeof s["destination"] === "string" ? { destination: s["destination"] } : {},
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Plan a trip — SkyMate" },
		{
			name: "description",
			content: "Create a trip with dates, travellers and a per-person budget."
		},
		{
			property: "og:title",
			content: "Plan a trip — SkyMate"
		},
		{
			property: "og:description",
			content: "Build a day-by-day itinerary with estimated costs."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
