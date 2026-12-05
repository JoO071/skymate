import { _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_threadId-BiD-wTg_.js
var $$splitComponentImporter = () => import("./_threadId-DPmQhv5v.mjs");
var Route = createFileRoute("/assistant/$threadId")({
	head: () => ({ meta: [
		{ title: "Travel conversation — SkyMate AI" },
		{
			name: "description",
			content: "Continue your private SkyMate AI travel conversation and review cited answers."
		},
		{
			property: "og:title",
			content: "Travel conversation — SkyMate AI"
		},
		{
			property: "og:description",
			content: "Your saved travel conversation with SkyMate AI."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
