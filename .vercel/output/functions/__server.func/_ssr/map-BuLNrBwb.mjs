import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/map-BuLNrBwb.js
var $$splitComponentImporter = () => import("./map-BdphGAia.mjs");
var Route = createFileRoute("/map")({
	validateSearch: (s) => typeof s["place"] === "string" ? { place: s["place"] } : {},
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Map — SkyMate" },
		{
			name: "description",
			content: "An interactive map of your visited places and bucket list."
		},
		{
			property: "og:title",
			content: "Travel map — SkyMate"
		},
		{
			property: "og:description",
			content: "See visited and bucket-list places on a map."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
