import { i as __toESM } from "./_runtime.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, n as CATEGORIES, p as formatMoney } from "./_ssr/data-BMezslX1.mjs";
import { i as useApp, n as actions, r as uid } from "./_ssr/store-Chb6tScu.mjs";
import { l as AnimatePresence, s as motion } from "./_libs/framer-motion+[...].mjs";
import { A as Navigation, J as Lightbulb, _t as Check, d as Trash2, h as Star, i as Wallet, kt as ArrowLeft, ut as Clock } from "./_libs/lucide-react.mjs";
import { a as Img, c as SaveButton } from "./_ssr/ui-bits-DEAOkuoy.mjs";
import { t as CatalogCredit } from "./_ssr/CatalogCredit-CGwzfdFF.mjs";
import { t as StoredPhoto } from "./_ssr/StoredPhoto-DPKO53EY.mjs";
import { t as Route } from "./_id-XirYrbYG.mjs";
import { t as Input } from "./_ssr/input-B8Q2ztVi.mjs";
import { n as photoKeys } from "./_ssr/analytics-zm11Q_DU.mjs";
import { t as Textarea } from "./_ssr/textarea-kko37XEX.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { t as JournalEditor } from "./_ssr/JournalEditor-DzUbjECi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-D7YHAYNV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NONE = [];
function Reviews({ placeId }) {
	const reviews = useApp((s) => s.reviews[placeId]) ?? NONE;
	const [rating, setRating] = (0, import_react.useState)(0);
	const [text, setText] = (0, import_react.useState)("");
	const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
	const submit = () => {
		if (!rating || !text.trim()) return;
		actions.addReview(placeId, {
			id: uid(),
			rating,
			text: text.trim(),
			date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
		});
		setRating(0);
		setText("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-3xl bg-card p-5 shadow-soft",
		"aria-labelledby": "reviews-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "reviews-title",
					className: "text-2xl font-semibold",
					children: "Your reviews"
				}), reviews.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						avg.toFixed(1),
						" ★ · ",
						reviews.length,
						" saved on this device"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-2 flex gap-1",
				role: "radiogroup",
				"aria-label": "Review rating",
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "radio",
					"aria-checked": rating === n,
					"aria-label": `${n} star${n > 1 ? "s" : ""}`,
					onClick: () => setRating(n),
					className: "grid h-11 w-11 place-items-center rounded-full hover:bg-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
						whileTap: { scale: 1.4 },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: cn("h-6 w-6", n <= rating ? "fill-sun text-sun" : "text-muted-foreground") })
					})
				}, n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: text,
				onChange: (e) => setText(e.target.value),
				placeholder: "What should other travellers know?",
				"aria-label": "Review text"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-3",
				onClick: submit,
				disabled: !rating || !text.trim(),
				children: "Post review"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 space-y-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
					initial: false,
					children: reviews.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.li, {
						layout: true,
						initial: {
							opacity: 0,
							y: -8
						},
						animate: {
							opacity: 1,
							y: 0
						},
						exit: {
							opacity: 0,
							x: 30
						},
						className: "flex gap-3 rounded-2xl bg-muted p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold",
								children: ["★".repeat(r.rating), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 font-normal text-muted-foreground",
									children: r.date
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: r.text
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							"aria-label": "Delete review",
							onClick: () => actions.removeReview(placeId, r.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
						})]
					}, r.id))
				})
			})
		]
	});
}
function PlacePage() {
	const { p: builtin } = Route.useLoaderData();
	const { id } = Route.useParams();
	const custom = useApp((s) => s.customPlaces);
	const p = builtin ?? custom.find((p) => p.id === id);
	if (!p) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl",
			children: "Place unavailable"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/explore",
			className: "text-teal",
			children: "Back to Explore"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceDetails, { p });
}
function PlaceDetails({ p }) {
	const d = destinationById(p.destinationId);
	const [memory, setMemory] = (0, import_react.useState)(false);
	const entries = useApp((s) => s.journal).filter((j) => j.placeId === p.id);
	const visit = useApp((s) => s.visits[p.id]);
	const savedNote = useApp((s) => s.notes[p.id] ?? "");
	const [note, setNote] = (0, import_react.useState)(null);
	const ownPhotos = entries.flatMap(photoKeys);
	const [shot, setShot] = (0, import_react.useState)(0);
	const cat = CATEGORIES.find((c) => c.id === p.category);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	if (!d) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Destination unavailable." });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/destination/$id",
				params: { id: d.id },
				className: "inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), d.name]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative overflow-hidden rounded-[2rem] shadow-lift",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							initial: { opacity: .4 },
							animate: { opacity: 1 },
							children: ownPhotos[shot] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: ownPhotos[shot],
								alt: p.name,
								className: "aspect-[4/3] w-full"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
								src: p.image,
								alt: p.name,
								gradient: d.gradient,
								className: "aspect-[4/3] w-full"
							})
						}, shot), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, {
							placeId: p.id,
							className: "absolute right-4 top-4"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: ownPhotos.map((key, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setShot(i),
							"aria-label": `Show photo ${i + 1}`,
							className: cn("h-16 w-20 overflow-hidden rounded-lg p-0 ring-2 ring-offset-2 ring-offset-background", i === shot ? "ring-primary" : "ring-transparent"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: key,
								alt: "",
								className: "h-16 w-20"
							})
						}, key))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold text-teal",
								children: [
									cat?.emoji,
									" ",
									cat?.label,
									" · ",
									d.name
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-1 text-4xl font-semibold",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-muted-foreground",
								children: p.description
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 text-center text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-card p-3 shadow-soft",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "mx-auto mb-1 h-4 w-4 fill-sun text-sun" }), p.rating || "—"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-card p-3 shadow-soft",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "mx-auto mb-1 h-4 w-4 text-teal" }), p.hours > 0 ? `${p.hours} h` : "Not listed"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-card p-3 shadow-soft",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "mx-auto mb-1 h-4 w-4 text-teal" }), p.guideOnly ? "Not listed" : p.cost ? formatMoney(p.cost, d.id) : "Free"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Guide ratings and prices are indicative, not live facts."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogCredit, { item: p }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex gap-2 rounded-2xl bg-accent p-4 text-sm text-accent-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "h-4 w-4 shrink-0" }), p.tip]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://www.openstreetmap.org/directions?to=${p.lat}%2C${p.lng}`,
									target: "_blank",
									rel: "noreferrer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, {}), "Directions"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/map",
									search: { place: p.id },
									children: "Show on map"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-3xl bg-card p-5 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-semibold",
									children: "Visited"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: visit ? "default" : "outline",
									"aria-pressed": Boolean(visit),
									onClick: () => {
										actions.setVisit(p.id, visit ? null : {
											date: today,
											rating: 5
										});
										toast(visit ? "Marked as not visited" : "Marked as visited");
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}), visit ? "Visited" : "Mark visited"]
								})]
							}), visit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm",
									children: ["Date ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										value: visit.date,
										max: today,
										onChange: (e) => actions.setVisit(p.id, {
											...visit,
											date: e.target.value
										}),
										className: "mt-1 h-11 w-44 rounded-full"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "radiogroup",
									"aria-label": "Your rating",
									className: "flex",
									children: [
										1,
										2,
										3,
										4,
										5
									].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
										whileTap: { scale: .8 },
										role: "radio",
										"aria-checked": visit.rating === n,
										"aria-label": `${n} stars`,
										onClick: () => actions.setVisit(p.id, {
											...visit,
											rating: n
										}),
										className: "grid h-11 w-9 place-items-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: cn("h-6 w-6", n <= visit.rating ? "fill-sun text-sun" : "text-border") })
									}, n))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-3xl bg-card p-5 shadow-soft",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-semibold",
									children: "Notes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: note ?? savedNote,
									onChange: (e) => setNote(e.target.value),
									placeholder: "Opening hours, who to ask, what to wear…",
									className: "mt-3 min-h-24 rounded-2xl"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									className: "mt-3",
									disabled: note === null || note === savedNote,
									onClick: () => {
										actions.setNote(p.id, note ?? "");
										setNote(null);
										toast.success("Note saved");
									},
									children: "Save note"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reviews, { placeId: p.id }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl font-semibold",
					children: "Your memories here"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setMemory(true),
					children: "Add memory"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: entries.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/travels",
					className: "overflow-hidden rounded-lg bg-card p-3",
					children: [
						photoKeys(j)[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
							photoKey: photoKeys(j)[0] ?? "",
							alt: j.title ?? j.caption,
							className: "aspect-square"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-semibold",
							children: j.title ?? j.caption
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: j.date
						})
					]
				}, j.id))
			})] }),
			memory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalEditor, {
				initialPlace: p.id,
				onClose: () => setMemory(false)
			})
		]
	});
}
//#endregion
export { PlacePage as component };
