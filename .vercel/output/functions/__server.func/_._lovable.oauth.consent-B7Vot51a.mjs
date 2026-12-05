import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-B7Vot51a.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error, reset }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "mx-auto my-12 max-w-lg space-y-4 px-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "Connection unavailable"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "text-muted-foreground",
			children: error instanceof Error ? error.message : "The request may have expired. Start the connection again."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: reset,
			children: "Try again"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/",
				children: "Back to SkyMate"
			})
		})
	]
});
//#endregion
export { SplitErrorComponent as errorComponent };
