import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { a as DISHES, f as destinationById, h as placesFor, m as placeById, n as CATEGORIES, p as formatMoney } from "./_ssr/data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./_ssr/store-Chb6tScu.mjs";
import { l as AnimatePresence, s as motion } from "./_libs/framer-motion+[...].mjs";
import { Dt as ArrowUp, T as Plane, bt as CalendarPlus, d as Trash2, jt as ArrowDown, kt as ArrowLeft, w as Plus } from "./_libs/lucide-react.mjs";
import { a as Img, i as EmptyState } from "./_ssr/ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./_ssr/input-B8Q2ztVi.mjs";
import { t as Route } from "./_id-CsrOFcus.mjs";
import { a as moveStop, i as estimatePerPerson, n as budgetSplit, r as estimateGroupTotal, t as activityCostPerPerson } from "./_ssr/trip-BqwON3g_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-kzWoOVlL.js
var import_jsx_runtime = require_jsx_runtime();
var n = 0;
var nid = () => `n${Date.now().toString(36)}${n++}`;
function TripPage() {
	const { id } = Route.useParams();
	const trip = useApp((s) => s.trips.find((t) => t.id === id));
	if (!trip) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {}),
		title: "Trip not found",
		body: "It may have been deleted on this device.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/trips",
				children: "Back to trips"
			})
		})
	});
	const d = destinationById(trip.destinationId);
	if (!d) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Destination unavailable." });
	const save = (t) => actions.saveTrip(t);
	const setDays = (days) => save({
		...trip,
		days
	});
	const perPerson = estimatePerPerson(trip, d.dailyBudget);
	const over = perPerson > trip.budgetPerPerson;
	const suggestions = placesFor(d.id);
	const split = budgetSplit(trip, d.dailyBudget);
	const partialEstimate = d.dailyBudget === 0 || trip.days.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly && item.cost === 0));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/trips",
				className: "inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "All trips"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-[2rem] shadow-lift",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: d.image,
						alt: d.name,
						gradient: d.gradient,
						className: "h-52 w-full"
					}),
					d.image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `absolute inset-x-0 bottom-0 p-6 ${d.image ? "text-on-image" : "text-secondary-foreground"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Trip name",
							value: trip.title,
							onChange: (e) => save({
								...trip,
								title: e.target.value
							}),
							className: "w-full bg-transparent font-display text-3xl font-semibold outline-none sm:text-4xl"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "opacity-90",
							children: [
								d.name,
								" · from ",
								trip.startDate,
								" · ",
								trip.travelers,
								" travellers"
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Activities / person"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl",
							children: formatMoney(activityCostPerPerson(trip), d.id)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: partialEstimate ? "Known costs / person" : `Estimated / person (incl. ${formatMoney(d.dailyBudget, d.id)}/day)`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `font-display text-2xl ${over ? "text-destructive" : "text-primary"}`,
								children: formatMoney(perPerson, d.id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Budget ",
									formatMoney(trip.budgetPerPerson, d.id),
									over ? " — over" : partialEstimate ? " — incomplete estimate" : " — on track"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl bg-primary p-5 text-primary-foreground shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm opacity-85",
							children: "Group total"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl",
							children: formatMoney(estimateGroupTotal(trip, d.dailyBudget), d.id)
						})]
					})
				]
			}),
			partialEstimate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Some activity prices or daily living costs are not listed. Totals include known costs only."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 border-y py-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Trip preferences"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Start date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Trip start date",
									type: "date",
									value: trip.startDate,
									onChange: (e) => save({
										...trip,
										startDate: e.target.value
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Travellers", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Trip travellers",
									type: "number",
									min: 1,
									max: 12,
									value: trip.travelers,
									onChange: (e) => save({
										...trip,
										travelers: Math.max(1, Math.min(12, Number(e.target.value) || 1))
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Budget per person", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Trip budget",
									type: "number",
									min: 0,
									value: trip.budgetPerPerson,
									onChange: (e) => save({
										...trip,
										budgetPerPerson: Math.max(0, Number(e.target.value) || 0)
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Pace", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Trip pace",
							value: trip.pace ?? "balanced",
							onChange: (e) => save({
								...trip,
								pace: e.target.value
							}),
							className: "ml-3 h-11 rounded-full border bg-card px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "relaxed",
									children: "Relaxed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "balanced",
									children: "Balanced"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "busy",
									children: "Busy"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: (trip.interests ?? []).includes(c.id) ? "default" : "outline",
							"aria-pressed": (trip.interests ?? []).includes(c.id),
							onClick: () => save({
								...trip,
								interests: (trip.interests ?? []).includes(c.id) ? (trip.interests ?? []).filter((x) => x !== c.id) : [...trip.interests ?? [], c.id]
							}),
							children: c.label
						}, c.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Special requests", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": "Special requests",
							value: trip.requests ?? "",
							onChange: (e) => save({
								...trip,
								requests: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Indicative local estimate, not live prices. Food stops are additional to the meal allowance; adjust costs to avoid double-counting. Requests are saved for your planning; no bookings or availability checks."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
						children: Object.entries(split).map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm capitalize text-muted-foreground",
							children: [label, " / person"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: ["~", formatMoney(value, d.id)]
						})] }, label))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
					initial: false,
					children: trip.days.map((day, di) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
						layout: true,
						initial: {
							opacity: 0,
							y: 10
						},
						animate: {
							opacity: 1,
							y: 0
						},
						exit: {
							opacity: 0,
							height: 0
						},
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-xl font-semibold",
									children: [
										"Day ",
										di + 1,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 text-sm font-normal text-muted-foreground",
											children: (/* @__PURE__ */ new Date(`${trip.startDate}T12:00:00Z`)).getTime() ? new Date((/* @__PURE__ */ new Date(`${trip.startDate}T12:00:00Z`)).getTime() + di * 864e5).toISOString().slice(0, 10) : ""
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									"aria-label": `Remove day ${di + 1}`,
									disabled: trip.days.length === 1,
									onClick: () => setDays(trip.days.filter((x) => x.id !== day.id)),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove day"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
									initial: false,
									children: day.items.map((it, ii) => {
										const upd = (patch) => setDays(trip.days.map((x) => x.id === day.id ? {
											...x,
											items: x.items.map((y) => y.id === it.id ? {
												...y,
												...patch
											} : y)
										} : x));
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.li, {
											layout: true,
											initial: { opacity: 0 },
											animate: { opacity: 1 },
											exit: {
												opacity: 0,
												x: -20
											},
											className: "flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													className: "h-5 w-5 accent-primary",
													"aria-label": `Complete ${it.title}`,
													checked: it.completed ?? false,
													onChange: (e) => upd({ completed: e.target.checked })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													"aria-label": "Time",
													type: "time",
													value: it.time,
													onChange: (e) => upd({ time: e.target.value }),
													className: "h-10 w-28 rounded-full bg-card"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													"aria-label": "Activity",
													value: it.title,
													onChange: (e) => upd({ title: e.target.value }),
													className: "h-10 min-w-0 flex-1 rounded-full bg-card"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													"aria-label": "Cost per person",
													type: "number",
													min: 0,
													value: it.cost,
													onChange: (e) => upd({ cost: Number(e.target.value) || 0 }),
													className: "h-10 w-28 rounded-full bg-card"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "icon",
													variant: "ghost",
													title: "Move up",
													"aria-label": `Move ${it.title} up`,
													disabled: ii === 0,
													onClick: () => setDays(moveStop(trip.days, day.id, it.id, day.id, ii - 1)),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "icon",
													variant: "ghost",
													title: "Move down",
													"aria-label": `Move ${it.title} down`,
													disabled: ii === day.items.length - 1,
													onClick: () => setDays(moveStop(trip.days, day.id, it.id, day.id, ii + 1)),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, {})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													"aria-label": `Move ${it.title} to day`,
													className: "h-10 max-w-full rounded-full border bg-card px-2 text-sm",
													value: day.id,
													onChange: (e) => setDays(moveStop(trip.days, day.id, it.id, e.target.value, trip.days.find((d) => d.id === e.target.value)?.items.length ?? 0)),
													children: trip.days.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
														value: d.id,
														children: ["Day ", i + 1]
													}, d.id))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "icon",
													variant: "ghost",
													"aria-label": `Remove ${it.title}`,
													onClick: () => setDays(trip.days.map((x) => x.id === day.id ? {
														...x,
														items: x.items.filter((y) => y.id !== it.id)
													} : x)),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
												})
											]
										}, it.id);
									})
								})
							}),
							day.items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "A free day — add a stop or keep it for wandering."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setDays(trip.days.map((x) => x.id === day.id ? {
											...x,
											items: [...x.items, {
												id: nid(),
												title: "New activity",
												time: "18:00",
												cost: 0
											}]
										} : x)),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add stop"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Add a suggested place",
										value: "",
										onChange: (e) => {
											const p = suggestions.find((s) => s.id === e.target.value);
											if (p) setDays(trip.days.map((x) => x.id === day.id ? {
												...x,
												items: [...x.items, {
													id: nid(),
													title: p.name,
													time: "10:00",
													cost: p.cost,
													placeId: p.id
												}]
											} : x));
										},
										className: "h-9 rounded-full border bg-card px-3 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "+ Suggested place…"
										}), suggestions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: s.id,
											children: [
												s.name,
												" (",
												s.cost ? formatMoney(s.cost, d.id) : "free",
												")"
											]
										}, s.id))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Add food stop",
										value: "",
										className: "h-9 max-w-full rounded-full border bg-card px-3 text-xs",
										onChange: (e) => {
											const dish = DISHES.find((d) => d.id === e.target.value);
											if (dish) setDays(trip.days.map((x) => x.id === day.id ? {
												...x,
												items: [...x.items, {
													id: nid(),
													title: `${dish.name} at ${dish.where}`,
													cost: dish.price,
													time: "13:00",
													kind: "food"
												}]
											} : x));
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "+ Local food…"
										}), DISHES.filter((x) => x.destinationId === d.id).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: x.id,
											children: x.name
										}, x.id))]
									})
								]
							})
						]
					}, day.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "sun",
					onClick: () => setDays([...trip.days, {
						id: nid(),
						items: []
					}]),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, {}), "Add day"]
				})]
			})
		]
	});
}
//#endregion
export { TripPage as component };
