import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as CATALOG_IMAGES } from "./data-BMezslX1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CatalogCredit-CGwzfdFF.js
var import_jsx_runtime = require_jsx_runtime();
function CatalogCredit({ item }) {
	const photo = item.image ? CATALOG_IMAGES[item.id] ?? Object.values(CATALOG_IMAGES).find((entry) => entry.image === item.image) : void 0;
	if (!item.sourceUrl && !photo?.sourceUrl) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground",
		children: [item.sourceUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: item.sourceUrl,
			target: "_blank",
			rel: "noreferrer",
			className: "underline underline-offset-4",
			children: ["Wikidata / Wikivoyage · ", item.sourceLicense]
		}), photo?.sourceUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: photo.sourceUrl,
			target: "_blank",
			rel: "noreferrer",
			className: "underline underline-offset-4",
			children: [
				"Photo: ",
				photo.author || "Source credit",
				" · ",
				photo.license
			]
		})]
	});
}
//#endregion
export { CatalogCredit as t };
