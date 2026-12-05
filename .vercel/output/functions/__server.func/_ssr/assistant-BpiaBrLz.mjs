import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { ct as Compass } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant-BpiaBrLz.js
var import_jsx_runtime = require_jsx_runtime();
function Empty() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-[50vh] place-items-center rounded-3xl bg-card p-8 text-center shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "mx-auto h-10 w-10 text-teal" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl",
				children: "Ask SkyMate AI anything"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-md text-muted-foreground",
				children: "Visas, tickets, current prices, trains, scams to avoid, what to wear, emergencies — it searches the web live. Start a new chat."
			})
		] })
	});
}
//#endregion
export { Empty as component };
