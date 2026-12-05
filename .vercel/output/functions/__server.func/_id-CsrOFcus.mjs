import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-CsrOFcus.js
var $$splitComponentImporter = () => import("./_id-kzWoOVlL.mjs");
var Route = createFileRoute("/trips/$id")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Trip itinerary — SkyMate" },
		{
			name: "description",
			content: "Edit your day-by-day itinerary and see estimated costs per person."
		},
		{
			property: "og:title",
			content: "Trip itinerary — SkyMate"
		},
		{
			property: "og:description",
			content: "Day-by-day plan with costs."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
