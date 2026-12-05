import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, l as PLACES } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { D as Pencil, d as Trash2, h as Star, ht as ChevronLeft, mt as ChevronRight, w as Plus, yt as Camera, z as MapPin } from "../_libs/lucide-react.mjs";
import { a as Img, i as EmptyState, l as rise, o as PageHeader, t as AnimatedNumber, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { n as deletePhoto } from "./photos-WUG2Ghtt.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { n as photoKeys, r as travelAnalytics } from "./analytics-zm11Q_DU.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { t as JournalEditor } from "./JournalEditor-DzUbjECi.mjs";
import { t as PersonalPlaceEditor } from "./PersonalPlaceEditor-BQjc0Pk6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/travels-BdrsKfMx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Travels() {
	const s = useApp((x) => x);
	const a = travelAnalytics(s);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [viewing, setViewing] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	const [personal, setPersonal] = (0, import_react.useState)(false);
	const [shot, setShot] = (0, import_react.useState)(0);
	const [scope, setScope] = (0, import_react.useState)("all");
	const places = [...PLACES, ...s.customPlaces];
	const timeline = a.places.map((p) => ({
		p,
		visit: s.visits[p.id]
	})).sort((x, y) => (y.visit?.date ?? "").localeCompare(x.visit?.date ?? ""));
	const memories = s.journal.filter((j) => scope === "all" || j.placeId === scope).sort((x, y) => y.date.localeCompare(x.date));
	const shownKeys = viewing ? photoKeys(viewing) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Memories",
				title: "My Travels",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => setPersonal(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}), "Add place"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "sun",
						onClick: () => setEditing("new"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "New memory"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					["Places", a.places.length],
					["Cities", a.cities.size],
					["Regions", a.regions.size],
					["Countries", a.countries.size]
				].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
						value: Number(value),
						className: "font-display text-4xl text-primary"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: label
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl font-semibold",
				children: "Travel history"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: Array.from(a.cities).map((id) => {
					const d = destinationById(id);
					return d ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/destination/$id",
							params: { id },
							children: [
								d.name,
								" · ",
								d.region,
								" · ",
								d.country
							]
						})
					}, id) : null;
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl font-semibold",
					children: "Photo journal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Journal place filter",
					className: "h-11 max-w-full rounded-full border bg-card px-3",
					value: scope,
					onChange: (e) => setScope(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "All places"
					}), places.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: p.id,
						children: p.name
					}, p.id))]
				})]
			}), memories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				variants: stagger,
				initial: "hidden",
				animate: "show",
				className: "grid grid-cols-2 gap-3 md:grid-cols-3",
				children: memories.map((j) => {
					const keys = photoKeys(j);
					const p = places.find((p) => p.id === j.placeId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.figure, {
						variants: rise,
						className: "relative overflow-hidden rounded-lg bg-card shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							className: "block h-auto w-full rounded-none p-0",
							"aria-label": `View memory ${j.title ?? j.caption}`,
							onClick: () => {
								setViewing(j);
								setShot(0);
							},
							children: keys[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: keys[0],
								alt: j.title ?? j.caption,
								className: "aspect-square"
							}) : p ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
								src: p.image,
								alt: p.name,
								className: "aspect-square w-full"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid aspect-square place-items-center bg-secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
							className: "space-y-1 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										j.date,
										" ",
										keys.length > 0 && `· ${keys.length} photos`
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-sans font-semibold",
									children: j.title ?? "Travel memory"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "line-clamp-2 text-sm",
									children: j.caption
								}),
								j.rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-teal",
									children: [j.rating, "/5 ★"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": `Edit memory ${j.title ?? j.caption}`,
										onClick: () => setEditing(j),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": `Delete memory ${j.title ?? j.caption}`,
										onClick: () => setDeleting(j),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
									})]
								})
							]
						})]
					}, j.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {}),
				title: "No memories here yet",
				body: "Your photos stay private on this device."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl font-semibold",
				children: "Visit timeline"
			}), timeline.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-3 border-l-2 border-secondary pl-4",
				children: timeline.map(({ p, visit }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/place/$id",
					params: { id: p.id },
					className: "flex items-center gap-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: p.image,
						alt: p.name,
						className: "h-16 w-16 shrink-0 rounded-lg"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								visit?.date,
								" · ",
								destinationById(p.destinationId)?.name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3 w-3 fill-sun text-sun" }),
								visit?.rating,
								"/5"
							]
						})
					] })]
				}) }, p.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}),
				title: "No visits yet",
				body: "Your visited places will appear here."
			})] }),
			editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalEditor, {
				...editing === "new" ? {} : { entry: editing },
				onClose: () => setEditing(null)
			}),
			personal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalPlaceEditor, { onClose: () => setPersonal(false) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(viewing),
				onOpenChange: (v) => {
					if (!v) setViewing(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "h-[94dvh] max-w-[96vw] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: viewing?.title ?? "Travel memory" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
							viewing?.date,
							" · ",
							viewing?.rating ?? "—",
							"/5"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-h-0",
							children: shownKeys[shot] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: shownKeys[shot],
								alt: viewing?.title ?? "Memory",
								className: "h-[65dvh] object-contain"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: viewing?.caption })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "outline",
									"aria-label": "Previous photo",
									disabled: shot === 0,
									onClick: () => setShot(shot - 1),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: shownKeys.length ? `${shot + 1} / ${shownKeys.length}` : "Text memory" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "outline",
									"aria-label": "Next photo",
									disabled: shot >= shownKeys.length - 1,
									onClick: () => setShot(shot + 1),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: viewing?.caption })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(deleting),
				onOpenChange: (v) => {
					if (!v) setDeleting(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete this memory?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Its photos will also be removed from this device." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: () => {
							if (!deleting) return;
							Promise.all(photoKeys(deleting).map(deletePhoto));
							actions.removeJournal(deleting.id);
							setDeleting(null);
						},
						children: "Delete memory"
					})
				] })
			})
		]
	});
}
//#endregion
export { Travels as component };
