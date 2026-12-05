import { Yt as notFound, _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById } from "./_ssr/data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-UYQS7WOZ.js
var $$splitComponentImporter = () => import("./_id-BeCt0HQQ.mjs");
var $$splitNotFoundComponentImporter = () => import("./_id-COHOZyZy.mjs");
var Route = createFileRoute("/destination/$id")({
	loader: ({ params }) => {
		const d = destinationById(params.id);
		if (!d) throw notFound();
		return { d };
	},
	head: ({ loaderData }) => ({ meta: loaderData ? [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: `${loaderData.d.name} travel guide — SkyMate` },
		{
			name: "description",
			content: loaderData.d.description.slice(0, 155)
		},
		{
			property: "og:title",
			content: `${loaderData.d.name} — ${loaderData.d.tagline}`
		},
		{
			property: "og:description",
			content: loaderData.d.description.slice(0, 155)
		},
		...loaderData.d.image.startsWith("https://") ? [{
			property: "og:image",
			content: loaderData.d.image
		}, {
			name: "twitter:image",
			content: loaderData.d.image
		}] : []
	] : [{ title: "Destination not found — SkyMate" }, {
		name: "robots",
		content: "noindex"
	}] }),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
