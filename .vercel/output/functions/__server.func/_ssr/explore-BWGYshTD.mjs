import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as CATEGORIES } from "./data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/explore-BWGYshTD.js
var $$splitComponentImporter = () => import("./explore--phcNnIp.mjs");
var Route = createFileRoute("/explore")({
	validateSearch: (s) => {
		const c = CATEGORIES.find((c) => c.id === s["category"]);
		return c ? { category: c.id } : {};
	},
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Explore places — SkyMate" },
		{
			name: "description",
			content: "Search destinations, heritage sites, nature, markets and food across 19 countries with SkyMate."
		},
		{
			property: "og:title",
			content: "Explore — SkyMate"
		},
		{
			property: "og:description",
			content: "Search and filter places to visit."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
