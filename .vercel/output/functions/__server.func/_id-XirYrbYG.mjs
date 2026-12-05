import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
import { m as placeById } from "./_ssr/data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-XirYrbYG.js
var $$splitComponentImporter = () => import("./_id-D7YHAYNV.mjs");
var $$splitNotFoundComponentImporter = () => import("./_id-gE2O9DVX.mjs");
var Route = createFileRoute("/place/$id")({
	loader: ({ params }) => ({ p: placeById(params.id) ?? null }),
	head: ({ loaderData }) => ({ meta: loaderData?.p ? [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: `${loaderData.p.name} — SkyMate` },
		{
			name: "description",
			content: loaderData.p.description
		},
		{
			property: "og:title",
			content: loaderData.p.name
		},
		{
			property: "og:description",
			content: loaderData.p.description
		},
		...loaderData.p.image.startsWith("https://") ? [{
			property: "og:image",
			content: loaderData.p.image
		}, {
			name: "twitter:image",
			content: loaderData.p.image
		}] : []
	] : [{ title: "Place not found — SkyMate" }, {
		name: "robots",
		content: "noindex"
	}] }),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
