import { t as cn } from "./utils-C_uf36nf.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { T as Plane } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SkyMateLogo-CbWM14so.js
var import_jsx_runtime = require_jsx_runtime();
function SkyMateMark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-teal text-on-image shadow-soft", className),
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -bottom-3 -left-2 h-7 w-7 rounded-full bg-sun/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {
			className: "relative h-5 w-5 -rotate-12",
			strokeWidth: 2.2
		})]
	});
}
function SkyMateLogo({ className, compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("flex items-center gap-3", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateMark, {}), !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "leading-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block font-display text-2xl font-semibold tracking-[-0.03em]",
				children: "SkyMate"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block font-sans text-[9px] font-bold uppercase tracking-[0.2em] opacity-65",
				children: "Your next chapter"
			})]
		})]
	});
}
//#endregion
export { SkyMateMark as n, SkyMateLogo as t };
