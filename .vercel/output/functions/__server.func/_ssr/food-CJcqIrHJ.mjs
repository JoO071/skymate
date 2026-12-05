import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as DISHES, f as destinationById, p as formatMoney } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { Y as Leaf, _t as Check, et as Heart, nt as Flame, o as UtensilsCrossed } from "../_libs/lucide-react.mjs";
import { a as Img, i as EmptyState, l as rise, o as PageHeader, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { t as CatalogCredit } from "./CatalogCredit-CGwzfdFF.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/food-CJcqIrHJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Food() {
	const country = useApp((s) => s.country);
	const wanted = useApp((s) => s.foodWanted);
	const tried = useApp((s) => s.foodTried);
	const [q, setQ] = (0, import_react.useState)("");
	const [region, setRegion] = (0, import_react.useState)("");
	const [listTab, setListTab] = (0, import_react.useState)("all");
	const [vegOnly, setVeg] = (0, import_react.useState)(false);
	const [scope, setScope] = (0, import_react.useState)("home");
	const list = DISHES.filter((d) => (!vegOnly || d.veg) && (listTab !== "wanted" || wanted.includes(d.id)) && (listTab !== "tried" || tried.includes(d.id)) && (!region || destinationById(d.destinationId)?.region === region) && `${d.name} ${d.where} ${d.description} ${destinationById(d.destinationId)?.name}`.toLowerCase().includes(q.toLowerCase()) && (scope === "all" || destinationById(d.destinationId)?.country === country));
	const btn = (on) => cn("flex h-10 items-center gap-1 rounded-full px-4 text-sm font-medium", on ? "bg-primary text-primary-foreground" : "bg-card shadow-soft");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Eat local",
			title: "Food Explorer"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			"aria-label": "Search dishes and spots",
			placeholder: "Search dishes and food spots…",
			value: q,
			onChange: (e) => setQ(e.target.value),
			className: "mb-3"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: btn(scope === "home"),
					"aria-pressed": scope === "home",
					onClick: () => setScope("home"),
					children: "My country"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: btn(scope === "all"),
					"aria-pressed": scope === "all",
					onClick: () => setScope("all"),
					children: "Everywhere"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					className: btn(vegOnly),
					"aria-pressed": vegOnly,
					onClick: () => setVeg(!vegOnly),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "h-4 w-4" }), "Vegetarian"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex flex-wrap gap-2",
			children: [[
				"all",
				"wanted",
				"tried"
			].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: listTab === t ? "default" : "outline",
				"aria-pressed": listTab === t,
				onClick: () => setListTab(t),
				children: t === "all" ? "All dishes" : t === "wanted" ? `Want to try (${wanted.length})` : `Tried (${tried.length})`
			}, t)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Food region",
				className: "h-11 max-w-full rounded-full border bg-card px-3",
				value: region,
				onChange: (e) => setRegion(e.target.value),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "All regions"
				}), [...new Set(DISHES.map((x) => destinationById(x.destinationId)?.region))].filter(Boolean).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r }, r))]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-xs text-muted-foreground",
			children: "Illustrative dish prices and suggested spots, not live menus or verified availability."
		}),
		list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UtensilsCrossed, {}),
			title: "Nothing on the menu",
			body: "Try turning off a filter."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			variants: stagger,
			initial: "hidden",
			animate: "show",
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: list.map((x) => {
				const d = destinationById(x.destinationId);
				if (!d) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
					variants: rise,
					whileHover: { y: -4 },
					className: "overflow-hidden rounded-3xl bg-card shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: x.image,
						alt: x.name,
						gradient: d.gradient,
						className: "aspect-[4/3]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/destination/$id",
									params: { id: d.id },
									className: "font-semibold text-teal hover:underline",
									children: d.name
								}), x.spice > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex",
									"aria-label": `Spice level ${x.spice} of 3`,
									children: Array.from({ length: x.spice }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "h-3.5 w-3.5 text-sun" }, i))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 text-xl font-semibold",
								children: x.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: x.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Try at ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: x.where })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-accent px-2.5 py-1 font-semibold text-accent-foreground",
									children: x.guideOnly ? "Price not listed" : `~${formatMoney(x.price, d.id)}`
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: wanted.includes(x.id) ? "default" : "outline",
									"aria-label": `Want to try ${x.name}`,
									"aria-pressed": wanted.includes(x.id),
									onClick: () => actions.toggleFood(x.id, "foodWanted"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {}), "Want to try"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: tried.includes(x.id) ? "secondary" : "ghost",
									"aria-label": `Tried ${x.name}`,
									"aria-pressed": tried.includes(x.id),
									onClick: () => actions.toggleFood(x.id, "foodTried"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}), "Tried"]
								})]
							}),
							x.veg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 flex items-center gap-1 text-xs text-teal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "h-3 w-3" }), "Vegetarian"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogCredit, { item: x })
							})
						]
					})]
				}, x.id);
			})
		}, `${vegOnly}${scope}`)
	] });
}
//#endregion
export { Food as component };
