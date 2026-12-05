import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-COHOZyZy.js
var import_jsx_runtime = require_jsx_runtime();
var SplitNotFoundComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "py-20 text-center",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
		className: "text-3xl",
		children: "Destination not found"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/explore",
		className: "mt-4 inline-block text-teal underline",
		children: "Back to Explore"
	})]
});
//#endregion
export { SplitNotFoundComponent as notFoundComponent };
