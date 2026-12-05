import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { f as destinationById, n as CATEGORIES } from "./data-BMezslX1.mjs";
import { i as useApp } from "./store-Chb6tScu.mjs";
import { Et as Award } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { r as travelAnalytics, t as achievements } from "./analytics-zm11Q_DU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics-B6lHgw_r.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Analytics() {
	const state = useApp((s) => s), a = travelAnalytics(state), badges = achievements(state);
	const [now, setNow] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setNow(/* @__PURE__ */ new Date());
	}, []);
	const regions = Array.from(a.regions).map((region) => ({
		label: region ?? "Unknown",
		value: a.places.filter((p) => destinationById(p.destinationId)?.region === region).length
	}));
	const categories = CATEGORIES.map((c) => ({
		label: c.label,
		value: a.places.filter((p) => p.category === c.id).length
	}));
	const months = now ? Array.from({ length: 12 }, (_, i) => {
		const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + i, 1));
		const prefix = date.toISOString().slice(0, 7);
		return {
			label: date.toLocaleDateString("en", {
				month: "short",
				year: "2-digit",
				timeZone: "UTC"
			}),
			value: a.places.filter((p) => state.visits[p.id]?.date.startsWith(prefix)).length
		};
	}) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Every journey counts",
				title: "Travel analytics"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					["Places", a.places.length],
					["Countries", a.countries.size],
					["Photos", a.photos],
					["Dishes tried", state.foodTried.length]
				].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border bg-card p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-sm text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-2 font-display text-3xl text-primary",
						children: value
					})]
				}, label))
			}),
			[
				{
					title: "Places by region",
					rows: regions
				},
				{
					title: "Places by category",
					rows: categories
				},
				{
					title: "Monthly travel activity",
					rows: months
				}
			].map(({ title, rows }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl",
				children: title
			}), rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.label }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
							"aria-label": `${r.label} visits`,
							value: r.value,
							max: Math.max(1, ...rows.map((x) => x.value)),
							className: "h-3 w-full accent-primary"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.value })
					]
				}, r.label))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No visits recorded yet."
			})] }, title)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-4 text-2xl",
				children: [
					"Achievements · ",
					badges.filter((b) => b.unlocked).length,
					"/14"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: badges.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 rounded-lg border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: b.unlocked ? "shrink-0 text-sun" : "shrink-0 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-sans font-semibold",
						children: b.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							Math.min(b.value, b.goal),
							" / ",
							b.goal,
							" ",
							b.unit,
							" · ",
							b.unlocked ? "Earned" : "In progress"
						]
					})] })]
				}, b.name))
			})] })
		]
	});
}
//#endregion
export { Analytics as component };
