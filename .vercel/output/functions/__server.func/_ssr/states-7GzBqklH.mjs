import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as DESTINATIONS, l as PLACES, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { i as useApp } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { l as rise, o as PageHeader, r as DestinationCard, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/states-7GzBqklH.js
var import_jsx_runtime = require_jsx_runtime();
function StatesPage() {
	const visits = useApp((s) => s.visits);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Country → State → City",
				title: "Browse by region"
			}),
			COUNTRIES.map((c) => {
				const dests = DESTINATIONS.filter((d) => d.country === c.code);
				if (!dests.length) return null;
				const regions = [...new Set(dests.map((d) => d.region))];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": `c-${c.code}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: `c-${c.code}`,
						className: "mb-4 text-3xl font-semibold",
						children: [
							c.flag,
							" ",
							c.name
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-6",
						children: regions.map((r) => {
							const list = dests.filter((d) => d.region === r);
							const ids = PLACES.filter((p) => list.some((d) => d.id === p.destinationId)).map((p) => p.id);
							const done = ids.filter((id) => visits[id]).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex items-baseline justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xl font-semibold",
									children: r
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										done,
										"/",
										ids.length,
										" places visited"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								variants: stagger,
								initial: "hidden",
								whileInView: "show",
								viewport: { once: true },
								className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
								children: list.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCard, { d }, d.id))
							})] }, r);
						})
					})]
				}, c.code);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.p, {
				variants: rise,
				className: "text-xs text-muted-foreground",
				children: ["Guide photos come from Wikimedia Commons; descriptions are adapted from Wikipedia. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/explore",
					className: "underline",
					children: "Search everything"
				})]
			})
		]
	});
}
//#endregion
export { StatesPage as component };
