import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as DESTINATIONS, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { i as useApp } from "./store-Chb6tScu.mjs";
import { xt as CalendarDays } from "../_libs/lucide-react.mjs";
import { a as Img, i as EmptyState, o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { a as hasSeasonGuide, i as favorableMonth, n as climateGuidance, t as MONTHS } from "./seasons-C1GqLpnY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/seasons-C9JVExTy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Seasons() {
	const home = useApp((s) => s.country);
	const [country, setCountry] = (0, import_react.useState)("all");
	const [month, setMonth] = (0, import_react.useState)(1);
	(0, import_react.useEffect)(() => {
		setMonth((/* @__PURE__ */ new Date()).getMonth() + 1);
	}, []);
	const destinations = DESTINATIONS.filter((d) => d.country === (country === "all" ? home : country));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Choose your moment",
				title: "Best time to visit",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Season country",
					value: country,
					onChange: (e) => setCountry(e.target.value),
					className: "h-11 max-w-full rounded-lg border bg-card px-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Home country"
					}), COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: c.code,
						children: [
							c.flag,
							" ",
							c.name
						]
					}, c.code))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-4 gap-2 sm:grid-cols-6",
				role: "group",
				"aria-label": "Month",
				children: MONTHS.map((name, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "rounded-lg px-2",
					variant: month === i + 1 ? "default" : "outline",
					"aria-pressed": month === i + 1,
					onClick: () => setMonth(i + 1),
					children: name
				}, name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "border-l-2 border-teal pl-3 text-sm text-muted-foreground",
				children: "General seasonal guidance, not a live forecast. Check current weather and local closures before you travel."
			}),
			[
				"good",
				"other",
				"unknown"
			].map((group) => {
				const list = destinations.filter((d) => group === "unknown" ? !hasSeasonGuide(d.id) : hasSeasonGuide(d.id) && favorableMonth(d.id, month) === (group === "good"));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "mb-4 text-2xl",
					children: [
						group === "good" ? `Great in ${MONTHS[month - 1]}` : group === "other" ? "Better at another time" : "Season not listed",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-sans text-sm text-muted-foreground",
							children: ["· ", list.length]
						})
					]
				}), list.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: list.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/destination/$id",
						params: { id: d.id },
						className: "flex gap-4 rounded-lg border bg-card p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
							src: d.image,
							alt: d.name,
							className: "h-24 w-24 shrink-0 rounded-lg"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "break-words text-xl",
									children: d.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs font-semibold text-teal",
									children: ["Best: ", d.bestTime]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: climateGuidance(d.id, month)
								})
							]
						})]
					}, d.id))
				}) : group === "good" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {}),
					title: "No ideal picks this month",
					body: "Try another month or country."
				})] }, group);
			})
		]
	});
}
//#endregion
export { Seasons as component };
