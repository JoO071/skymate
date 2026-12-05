import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as DESTINATIONS } from "./data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-CS8KNuou.js
var authHero = DESTINATIONS.find((d) => d.id === "udaipur") ?? DESTINATIONS[0];
function oauthReturnPath(value) {
	if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/";
	try {
		const target = new URL(value, "https://app.invalid");
		if (target.origin !== "https://app.invalid" || target.pathname.startsWith("//")) return "/";
		return target.pathname + target.search + target.hash;
	} catch {
		return "/";
	}
}
var $$splitComponentImporter = () => import("./auth-CfeYkWIM.mjs");
var Route = createFileRoute("/auth")({
	validateSearch: (search) => ({ next: oauthReturnPath(search["next"]) }),
	head: () => ({ meta: [
		{ title: "Your next chapter — SkyMate" },
		{
			name: "description",
			content: "Sign in or create your SkyMate account for AI trip planning, saved conversations and community discoveries."
		},
		{
			property: "og:title",
			content: "Your next chapter — SkyMate"
		},
		{
			property: "og:description",
			content: "Your plans, places and possibilities are right here."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		...authHero?.image.startsWith("https://") ? [{
			property: "og:image",
			content: authHero.image
		}, {
			name: "twitter:image",
			content: authHero.image
		}] : []
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { authHero as n, Route as t };
