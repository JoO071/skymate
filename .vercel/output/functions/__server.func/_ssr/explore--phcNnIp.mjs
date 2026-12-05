import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as DISHES, f as destinationById, i as DESTINATIONS, l as PLACES, n as CATEGORIES, r as COUNTRIES, u as countryName } from "./data-BMezslX1.mjs";
import { i as useApp } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { S as SearchX, et as Heart, x as Search } from "../_libs/lucide-react.mjs";
import { i as EmptyState, o as PageHeader, r as DestinationCard, s as PlaceCard, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Route } from "./explore-BWGYshTD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/explore--phcNnIp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DISCOVERY_FILTERS = [
	"popular",
	"hidden gems",
	"nature",
	"adventure",
	"historical",
	"religious",
	"family",
	"free",
	"paid",
	"visited",
	"unvisited"
];
function matchesFilter(p, filter, visited) {
	switch (filter) {
		case "popular": return p.rating >= 4.7;
		case "hidden gems": return p.rating > 0 && p.rating < 4.5;
		case "nature": return p.category === "nature";
		case "adventure": return p.category === "experience" || p.id === "attukal";
		case "historical": return p.category === "heritage";
		case "religious": return p.category === "spiritual";
		case "family": return p.hours > 0 && p.hours <= 2 && p.id !== "camel-ride";
		case "free": return !p.guideOnly && p.cost === 0;
		case "paid": return p.cost > 0;
		case "visited": return visited;
		case "unvisited": return !visited;
	}
}
function searchPlace(p, q) {
	const d = destinationById(p.destinationId);
	return `${p.name} ${p.nameAr ?? ""} ${p.description} ${p.tip} ${d?.name} ${d?.nameAr ?? ""} ${d?.region} ${countryName(d?.country ?? "")}`.toLowerCase().includes(q.trim().toLowerCase());
}
var chip = (on) => cn("h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors", on ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-soft hover:bg-muted");
function Explore() {
	const search = Route.useSearch();
	const visits = useApp((s) => s.visits);
	const custom = useApp((s) => s.customPlaces);
	const [region, setRegion] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [filters, setFilters] = (0, import_react.useState)([]);
	const home = useApp((s) => s.country);
	const saved = useApp((s) => s.saved);
	const [q, setQ] = (0, import_react.useState)("");
	const [cat, setCat] = (0, import_react.useState)(search.category ?? null);
	const [country, setCountry] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("rating");
	const [tab, setTab] = (0, import_react.useState)("all");
	const [destinationLimit, setDestinationLimit] = (0, import_react.useState)(12);
	const [placeLimit, setPlaceLimit] = (0, import_react.useState)(24);
	const active = country === "all" ? null : country;
	(0, import_react.useEffect)(() => {
		setDestinationLimit(12);
		setPlaceLimit(24);
	}, [
		q,
		cat,
		country,
		region,
		city,
		filters,
		sort,
		tab
	]);
	const results = (0, import_react.useMemo)(() => {
		const term = q.trim().toLowerCase();
		return [...PLACES, ...custom].filter((p) => {
			const d = destinationById(p.destinationId);
			if (tab === "saved" && !saved.includes(p.id)) return false;
			if (cat && p.category !== cat) return false;
			if (active && d?.country !== active) return false;
			if (region && d?.region !== region) return false;
			if (city && p.destinationId !== city) return false;
			if (!filters.every((f) => matchesFilter(p, f, Boolean(visits[p.id])))) return false;
			return searchPlace(p, term);
		}).sort((a, b) => sort === "rating" ? b.rating - a.rating : sort === "cost" ? (a.guideOnly ? Infinity : a.cost) - (b.guideOnly ? Infinity : b.cost) : a.name.localeCompare(b.name));
	}, [
		q,
		cat,
		active,
		sort,
		tab,
		saved,
		custom,
		region,
		city,
		filters,
		visits
	]);
	const dests = DESTINATIONS.filter((d) => (active ? d.country === active : q ? true : d.country === home) && (!q || `${d.name} ${d.nameAr ?? ""} ${d.region} ${countryName(d.country)}`.toLowerCase().includes(q.toLowerCase())) && (!region || d.region === region) && (!city || d.id === city));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Discover",
			title: "Explore"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Search Amber Fort, tea, pyramids…",
				"aria-label": "Search places",
				className: "h-12 rounded-full bg-card pl-12 text-base shadow-soft"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1",
			role: "group",
			"aria-label": "Categories",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				className: chip(cat === null),
				onClick: () => setCat(null),
				"aria-pressed": cat === null,
				children: "All"
			}), CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				className: chip(cat === c.id),
				"aria-pressed": cat === c.id,
				onClick: () => setCat(cat === c.id ? null : c.id),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						children: c.emoji
					}),
					" ",
					c.label
				]
			}, c.id))]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex rounded-full bg-muted p-1",
					role: "tablist",
					children: ["all", "saved"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						role: "tab",
						"aria-selected": tab === t,
						onClick: () => setTab(t),
						className: cn("flex h-9 items-center gap-1 rounded-full px-4 text-sm font-medium", tab === t ? "bg-card shadow-soft" : "text-muted-foreground"),
						children: [t === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" }), t === "all" ? "All places" : `Saved (${saved.length})`]
					}, t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Country filter",
					value: country,
					onChange: (e) => {
						setCountry(e.target.value);
						setRegion("");
						setCity("");
					},
					className: "h-11 rounded-full border bg-card px-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "All countries"
					}), COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: c.code,
						children: [
							c.flag,
							" ",
							c.name
						]
					}, c.code))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Sort",
					value: sort,
					onChange: (e) => setSort(e.target.value),
					className: "h-11 rounded-full border bg-card px-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "rating",
							children: "Top rated"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "cost",
							children: "Lowest cost"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "name",
							children: "Name A–Z"
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "Region filter",
				value: region,
				onChange: (e) => {
					setRegion(e.target.value);
					setCity("");
				},
				className: "h-11 max-w-full rounded-full border bg-card px-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "All states / regions"
				}), [...new Set(DESTINATIONS.filter((d) => !active || d.country === active).map((d) => d.region))].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r }, r))]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				"aria-label": "City filter",
				value: city,
				onChange: (e) => setCity(e.target.value),
				className: "h-11 max-w-full rounded-full border bg-card px-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "All cities"
				}), DESTINATIONS.filter((d) => (!active || d.country === active) && (!region || d.region === region)).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: d.id,
					children: d.name
				}, d.id))]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			role: "group",
			"aria-label": "Discovery filters",
			children: [DISCOVERY_FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				"aria-pressed": filters.includes(f),
				variant: filters.includes(f) ? "default" : "outline",
				onClick: () => setFilters(filters.includes(f) ? filters.filter((x) => x !== f) : [...filters, f]),
				className: "capitalize",
				children: f
			}, f)), (filters.length > 0 || cat || q || region || city) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "sm",
				onClick: () => {
					setFilters([]);
					setCat(null);
					setQ("");
					setRegion("");
					setCity("");
					setCountry("all");
				},
				children: "Clear filters"
			})]
		}),
		tab === "all" && dests.length > 0 && !cat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-4 text-2xl font-semibold",
					children: "Destinations"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					variants: stagger,
					initial: "hidden",
					animate: "show",
					className: "grid grid-cols-2 gap-3 md:grid-cols-3",
					children: dests.slice(0, destinationLimit).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCard, {
						d,
						tall: true
					}, d.id))
				}),
				dests.length > destinationLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					className: "mt-4",
					onClick: () => setDestinationLimit((n) => n + 12),
					children: [
						"More destinations (",
						dests.length - destinationLimit,
						")"
					]
				})
			]
		}),
		q.trim() && tab === "all" && (!cat || cat === "food") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: "Dishes & food spots"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: DISHES.filter((x) => {
					const d = destinationById(x.destinationId);
					return (!active || d?.country === active) && (!region || d?.region === region) && (!city || city === x.destinationId) && `${x.name} ${x.where} ${x.description} ${d?.name} ${d?.region}`.toLowerCase().includes(q.toLowerCase());
				}).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/food",
					className: "rounded-lg border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: x.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							x.where,
							" · ",
							destinationById(x.destinationId)?.name
						]
					})]
				}, x.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "mb-4 text-2xl font-semibold",
					children: [results.length, " places"]
				}),
				results.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					variants: stagger,
					initial: "hidden",
					animate: "show",
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: results.slice(0, placeLimit).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
				}, `${cat}-${country}-${tab}-${sort}`) : tab === "saved" && !q && !cat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {}),
					title: "Your bucket list is empty",
					body: "Tap the heart on any place to save it here — it's kept on this device."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchX, {}),
					title: "No places match",
					body: "Try a different word or clear a filter."
				}),
				results.length > placeLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					className: "mt-4",
					onClick: () => setPlaceLimit((n) => n + 24),
					children: [
						"More places (",
						results.length - placeLimit,
						")"
					]
				})
			]
		})
	] });
}
//#endregion
export { Explore as component };
