import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as supabase } from "./_ssr/client-B8tMqQFA.mjs";
import { Kt as redirect, _ as lazyRouteComponent, v as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-DIYRX64Z.js
var import_jsx_runtime = require_jsx_runtime();
var $$splitComponentImporter = () => import("./_._lovable.oauth.consent-CbzWXm8B.mjs");
var $$splitErrorComponentImporter = () => import("./_._lovable.oauth.consent-B7Vot51a.mjs");
var Route = createFileRoute("/.lovable/oauth/consent")({
	ssr: false,
	validateSearch: (s) => ({ authorization_id: typeof s["authorization_id"] === "string" ? s["authorization_id"] : "" }),
	head: () => ({ meta: [
		{ title: "Connect an assistant — SkyMate" },
		{
			name: "description",
			content: "Review and approve an assistant's access to your SkyMate account."
		},
		{
			property: "og:title",
			content: "Connect an assistant — SkyMate"
		},
		{
			property: "og:description",
			content: "Secure, account-scoped assistant access with your permission."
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
	beforeLoad: async ({ search, location }) => {
		if (!search.authorization_id) throw new Error("This connection request is missing its authorization ID.");
		const { data, error } = await supabase.auth.getSession();
		if (error) throw error;
		if (!data.session) throw redirect({
			to: "/auth",
			search: { next: location.pathname + location.searchStr + (location.hash ? `#${location.hash}` : "") }
		});
	},
	loader: async ({ location }) => {
		const id = new URLSearchParams(location.searchStr).get("authorization_id");
		if (!id) throw new Error("Missing authorization ID.");
		const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
		if (error) throw error;
		if (data && "redirect_url" in data) throw redirect({ href: data.redirect_url });
		if (!data) throw new Error("This request has expired. Start the connection again.");
		const { data: session } = await supabase.auth.getSession();
		return {
			details: data,
			email: session.session?.user.email ?? "Your account"
		};
	},
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg p-8",
		role: "status",
		children: "Loading connection request…"
	}),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
