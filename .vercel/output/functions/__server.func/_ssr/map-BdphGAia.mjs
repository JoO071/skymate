import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link, w as ClientOnly } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, i as DESTINATIONS, l as PLACES } from "./data-BMezslX1.mjs";
import { i as useApp } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { A as Navigation, K as LocateFixed, V as MapPinOff, h as Star, r as WifiOff } from "../_libs/lucide-react.mjs";
import { a as Img, c as SaveButton, n as BottomSheet, o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { n as photoKeys } from "./analytics-zm11Q_DU.mjs";
import { t as Route } from "./map-BuLNrBwb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/map-BdphGAia.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MapPage() {
	const search = Route.useSearch();
	const custom = useApp((s) => s.customPlaces);
	const journal = useApp((s) => s.journal);
	const precise = useApp((s) => s.privacy.preciseLocation);
	const [locationError, setLocationError] = (0, import_react.useState)("");
	const memoryKeys = Object.fromEntries(journal.filter((j) => j.placeId && photoKeys(j)[0]).map((j) => [j.placeId, photoKeys(j)[0]]));
	const visits = useApp((s) => s.visits);
	const saved = useApp((s) => s.saved);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [selected, setSelected] = (0, import_react.useState)(search.place ?? null);
	const [tilesFailed, setTilesFailed] = (0, import_react.useState)(false);
	const [, setFocus] = (0, import_react.useState)();
	const places = (0, import_react.useMemo)(() => [...PLACES, ...custom].filter((p) => filter === "all" || (filter === "visited" ? visits[p.id] : filter === "saved" ? saved.includes(p.id) : journal.some((j) => j.placeId === p.id))), [
		filter,
		visits,
		saved,
		custom,
		journal
	]);
	const sel = [...PLACES, ...custom].find((p) => p.id === selected);
	(0, import_react.useEffect)(() => {
		const offline = () => setTilesFailed(true);
		window.addEventListener("offline", offline);
		return () => window.removeEventListener("offline", offline);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Wander",
			title: "Map",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex rounded-full bg-muted p-1",
				role: "group",
				"aria-label": "Marker filter",
				children: [
					"all",
					"visited",
					"saved",
					"memories"
				].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"aria-pressed": filter === f,
					onClick: () => setFilter(f),
					className: cn("h-9 rounded-full px-4 text-sm font-medium capitalize", filter === f ? "bg-card shadow-soft" : "text-muted-foreground"),
					children: f === "saved" ? "Bucket list" : f
				}, f))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-3 flex flex-wrap gap-2",
			children: DESTINATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => setFocus({
					lat: d.lat,
					lng: d.lng,
					zoom: 12
				}),
				children: d.name
			}, d.id))
		}),
		precise && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			className: "mb-3",
			onClick: () => {
				if (!navigator.geolocation) {
					setLocationError("Location is unavailable in this browser.");
					return;
				}
				navigator.geolocation.getCurrentPosition((p) => setFocus({
					lat: p.coords.latitude,
					lng: p.coords.longitude,
					zoom: 13
				}), () => setLocationError("Location permission was denied or your position is unavailable."));
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, {}), "My location"]
		}),
		locationError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			className: "mb-3 text-sm text-destructive",
			children: locationError
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative h-[60vh] min-h-[420px] overflow-hidden rounded-[2rem] bg-muted shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientOnly, { fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full animate-pulse bg-muted" }) }),
				tilesFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "absolute left-14 right-3 top-3 z-[450] flex items-start gap-2 rounded-lg bg-card p-3 text-sm shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-4 w-4 text-sun" }), "Map tiles are unavailable. An internet connection is needed for the street map and directions. Your saved and visited pins and local memory photos remain available."]
				}),
				places.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-x-0 top-1/3 z-[450] mx-auto w-fit rounded-2xl bg-card p-4 text-center shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinOff, { className: "mx-auto mb-1 text-muted-foreground" }), "No places in this filter yet."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-3 left-3 z-[400] flex gap-3 rounded-full bg-card/90 px-3 py-1.5 text-xs shadow-soft backdrop-blur",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "h-3 w-3 rounded-full bg-primary" }), "Visited"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "h-3 w-3 rounded-full bg-sun" }), "Bucket list"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "h-3 w-3 rounded-full bg-ocean" }), "Other"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomSheet, {
					open: Boolean(sel),
					onClose: () => setSelected(null),
					title: sel?.name ?? "Place",
					children: sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: {
							opacity: 0,
							y: 8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						className: "flex gap-4",
						children: [memoryKeys[sel.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
							photoKey: memoryKeys[sel.id],
							alt: sel.name,
							className: "h-24 w-24 shrink-0 rounded-lg"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
							src: sel.image,
							alt: sel.name,
							gradient: destinationById(sel.destinationId)?.gradient,
							className: "h-24 w-24 shrink-0 rounded-2xl"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 pr-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										destinationById(sel.destinationId)?.name,
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "inline h-3 w-3 fill-sun text-sun" }),
										" ",
										sel.rating,
										visits[sel.id] && " · Visited"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-sans text-lg font-semibold",
									children: sel.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "line-clamp-2 text-sm text-muted-foreground",
									children: sel.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/place/$id",
												params: { id: sel.id },
												children: "View place"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, { placeId: sel.id }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "icon",
											variant: "outline",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												"aria-label": "Directions to place",
												href: `https://www.openstreetmap.org/directions?to=${sel.lat}%2C${sel.lng}`,
												target: "_blank",
												rel: "noreferrer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, {})
											})
										})
									]
								})
							]
						})]
					}, sel.id)
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted-foreground",
			children: "Map data © OpenStreetMap contributors."
		})
	] });
}
//#endregion
export { MapPage as component };
