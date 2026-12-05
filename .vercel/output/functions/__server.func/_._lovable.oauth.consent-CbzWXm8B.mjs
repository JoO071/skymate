import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
import { t as supabase } from "./_ssr/client-B8tMqQFA.mjs";
import { t as Route } from "./_._lovable.oauth.consent-DIYRX64Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-CbzWXm8B.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Consent() {
	const { details, email } = Route.useLoaderData();
	const { authorization_id } = Route.useSearch();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	async function decide(approve) {
		if (busy) return;
		setBusy(true);
		setError("");
		try {
			const result = approve ? await supabase.auth.oauth.approveAuthorization(authorization_id) : await supabase.auth.oauth.denyAuthorization(authorization_id);
			if (result.error) throw result.error;
			const target = result.data?.redirect_url;
			if (!target) throw new Error("No return address was provided. Please restart the connection.");
			window.location.assign(target);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not update your connection. Try again.");
			setBusy(false);
		}
	}
	const clientName = details.client.name || "this assistant";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto my-12 max-w-lg space-y-6 px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "font-display text-3xl",
				children: [
					"Connect ",
					clientName,
					" to SkyMate"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: email
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				onClick: async () => {
					await supabase.auth.signOut();
					window.location.reload();
				},
				children: "Switch account"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-muted-foreground",
				children: [
					"This lets ",
					clientName,
					" use this app as you."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 border-y border-border py-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-all text-sm",
						children: ["Return address: ", details.redirect_uri]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Requested identity access"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "list-inside list-disc text-sm",
						children: details.scope.split(" ").filter(Boolean).map((scope) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: scope === "openid" ? "Identify your account" : scope === "email" ? "Share your email address" : scope === "profile" ? "Share your basic profile" : `Additional permission requested: ${scope}` }, scope))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Enabled tools search destination guides and list your saved assistant conversations. This does not bypass app permissions. Trips, favorites and journal photos stay in your browser and are not available to the remote assistant."
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					onClick: () => void decide(true),
					children: busy ? "Updating…" : "Approve connection"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					disabled: busy,
					onClick: () => void decide(false),
					children: "Cancel connection"
				})]
			})
		]
	});
}
//#endregion
export { Consent as component };
