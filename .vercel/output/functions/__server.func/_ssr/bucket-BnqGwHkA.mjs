import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bucket-BnqGwHkA.js
var $$splitComponentImporter = () => import("./bucket-rHRpDLZ82.mjs");
var Route = createFileRoute("/bucket")({
	validateSearch: (s) => ({ tab: s["tab"] === "food" ? "food" : s["tab"] === "trips" ? "trips" : "saved" }),
	head: () => ({ meta: [
		{ title: "My bucket list — SkyMate" },
		{
			name: "description",
			content: "Your saved places, destinations, food wishes and upcoming journeys, in one place."
		},
		{
			property: "og:title",
			content: "SkyMate bucket list"
		},
		{
			property: "og:description",
			content: "Places to go, dishes to try and trips to plan."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
