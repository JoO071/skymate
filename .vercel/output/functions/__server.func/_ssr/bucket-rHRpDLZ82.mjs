import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as DISHES, f as destinationById, i as DESTINATIONS, l as PLACES, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { T as Plane, et as Heart, o as UtensilsCrossed } from "../_libs/lucide-react.mjs";
import { a as Img, i as EmptyState, o as PageHeader, r as DestinationCard, s as PlaceCard } from "./ui-bits-DEAOkuoy.mjs";
import { t as Route } from "./bucket-BnqGwHkA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bucket-rHRpDLZ82.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Bucket() {
	const state = useApp((s) => s);
	const { tab } = Route.useSearch();
	const [country, setCountry] = (0, import_react.useState)("all");
	const [region, setRegion] = (0, import_react.useState)("");
	const [hideVisited, setHideVisited] = (0, import_react.useState)(false);
	const matches = (id) => {
		const d = destinationById(id);
		return (country === "all" || d?.country === country) && (!region || d?.region === region);
	};
	const places = [...PLACES, ...state.customPlaces].filter((p) => state.saved.includes(p.id) && matches(p.destinationId) && (!hideVisited || !state.visits[p.id]));
	const dests = DESTINATIONS.filter((d) => state.saved.includes(d.id) && matches(d.id));
	const wishes = DISHES.filter((d) => state.foodWanted.includes(d.id) && matches(d.destinationId));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Someday starts here",
				title: "My bucket list"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex flex-wrap gap-2",
				"aria-label": "Bucket list views",
				children: [
					["saved", "Saved places"],
					["food", "Food"],
					["trips", "Trips"]
				].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: tab === value ? "default" : "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/bucket",
						search: { tab: value },
						"aria-current": tab === value ? "page" : void 0,
						children: label
					})
				}, value))
			}),
			tab !== "trips" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Bucket country",
						value: country,
						onChange: (e) => {
							setCountry(e.target.value);
							setRegion("");
						},
						className: "h-11 max-w-full rounded-lg border bg-card px-3",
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
						"aria-label": "Bucket region",
						value: region,
						onChange: (e) => setRegion(e.target.value),
						className: "h-11 max-w-full rounded-lg border bg-card px-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All regions"
						}), [...new Set(DESTINATIONS.filter((d) => country === "all" || d.country === country).map((d) => d.region))].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r }, r))]
					}),
					tab === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "accent-primary",
							checked: hideVisited,
							onChange: (e) => setHideVisited(e.target.checked)
						}), "Hide visited"]
					})
				]
			}),
			tab === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [dests.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl",
				children: "Destinations"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: dests.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCard, { d })
				}, d.id))
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-4 text-2xl",
				children: ["Places · ", places.length]
			}), places.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: places.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {}),
				title: "No saved places here",
				body: "Your saved places appear here.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explore",
						children: "Explore places"
					})
				})
			})] })] }),
			tab === "food" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { children: wishes.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3 sm:grid-cols-2",
				children: wishes.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3 rounded-lg border bg-card p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: d.image,
						alt: d.name,
						className: "h-20 w-20 shrink-0 rounded-lg"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl",
								children: d.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: destinationById(d.destinationId)?.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-2 flex min-h-11 items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "accent-primary",
									checked: state.foodTried.includes(d.id),
									onChange: () => actions.toggleFood(d.id, "foodTried")
								}), "Tried"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => actions.toggleFood(d.id, "foodWanted"),
								children: "Remove"
							})
						]
					})]
				}, d.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UtensilsCrossed, {}),
				title: "No food wishes here",
				body: "Your must-try dishes appear here.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/food",
						children: "Find local dishes"
					})
				})
			}) }),
			tab === "trips" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "sun",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/trips/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {}), "Plan a trip"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 grid gap-3 sm:grid-cols-2",
					children: state.trips.map((trip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/trips/$id",
						params: { id: trip.id },
						className: "rounded-lg border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl",
							children: trip.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: [
								trip.startDate,
								" · ",
								trip.days.length,
								" days · ",
								trip.travelers,
								" travellers"
							]
						})]
					}, trip.id))
				}),
				state.trips.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-muted-foreground",
					children: "No trips planned yet."
				})
			] })
		]
	});
}
//#endregion
export { Bucket as component };
