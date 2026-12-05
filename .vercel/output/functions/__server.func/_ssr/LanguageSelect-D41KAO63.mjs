import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as LANGUAGES } from "./translator-ZAUFAae4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LanguageSelect-D41KAO63.js
var import_jsx_runtime = require_jsx_runtime();
function LanguageSelect({ value, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block min-w-0 text-sm font-semibold",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			"aria-label": label,
			value,
			onChange: (e) => onChange(e.target.value),
			className: "mt-2 h-11 w-full min-w-0 rounded-lg border bg-card px-3 text-foreground",
			children: LANGUAGES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: l.code,
				children: l.name
			}, l.code))
		})]
	});
}
//#endregion
export { LanguageSelect as t };
