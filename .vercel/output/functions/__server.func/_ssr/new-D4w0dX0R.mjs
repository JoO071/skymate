import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, i as DESTINATIONS, m as placeById, n as CATEGORIES, p as formatMoney, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { N as Minus, g as Sparkles, w as Plus } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input$1 } from "./input-B8Q2ztVi.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as estimatePerPerson, n as budgetSplit, o as suggestItinerary } from "./trip-BqwON3g_.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-rGeMAp8f.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-ENITLdCW.mjs";
import { d as enumType, h as stringType, m as objectType, p as numberType, s as arrayType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { t as Route } from "./new-DEgvZhrl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-D4w0dX0R.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Input = objectType({
	destinationId: stringType().min(1).max(60),
	days: numberType().int().min(1).max(10),
	interests: arrayType(stringType().max(30)).max(10),
	pace: enumType([
		"relaxed",
		"balanced",
		"busy"
	]),
	budgetPerPerson: numberType().min(0).max(1e8),
	travelers: numberType().int().min(1).max(50).default(1),
	requests: stringType().max(500)
});
/** AI itinerary with live web-searched prices, grounded on catalog place ids. */
var planTripWithAI = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => Input.parse(d)).handler(createSsrRpc("35257148d48bde440baf6dc68c7899ee9812659abf0767620013eaf1bdae59eb"));
function Stepper({ label, value, set, min, max }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-2 text-sm font-medium",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "icon",
				variant: "outline",
				"aria-label": `Fewer ${label}`,
				disabled: value <= min,
				onClick: () => set(value - 1),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-8 text-center font-display text-2xl",
				"aria-live": "polite",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "icon",
				variant: "outline",
				"aria-label": `More ${label}`,
				disabled: value >= max,
				onClick: () => set(value + 1),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {})
			})
		]
	})] });
}
function NewTrip() {
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [dest, setDest] = (0, import_react.useState)(search.destination && destinationById(search.destination) ? search.destination : "udaipur");
	const [start, setStart] = (0, import_react.useState)(() => new Date(Date.now() + 12096e5).toISOString().slice(0, 10));
	const [days, setDays] = (0, import_react.useState)(3);
	const [travelers, setTravelers] = (0, import_react.useState)(2);
	const [budget, setBudget] = (0, import_react.useState)(15e3);
	const [title, setTitle] = (0, import_react.useState)("");
	const [interests, setInterests] = (0, import_react.useState)([]);
	const [pace, setPace] = (0, import_react.useState)("balanced");
	const [requests, setRequests] = (0, import_react.useState)("");
	const [ai, setAi] = (0, import_react.useState)(null);
	const [aiBusy, setAiBusy] = (0, import_react.useState)(false);
	const { user } = useAuth();
	const plan = useServerFn(planTripWithAI);
	(0, import_react.useEffect)(() => {
		setAi(null);
	}, [
		dest,
		days,
		pace,
		interests
	]);
	const d = destinationById(dest);
	if (!d) return null;
	const preview = ai?.days ?? suggestItinerary(dest, days, interests, pace);
	const runAi = async () => {
		setAiBusy(true);
		try {
			setAi(await plan({ data: {
				destinationId: dest,
				days,
				interests,
				pace,
				budgetPerPerson: budget,
				travelers,
				requests
			} }));
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "AI planner unavailable — using the local plan.");
		} finally {
			setAiBusy(false);
		}
	};
	const aiLiving = ai ? ai.living.reduce((t, l) => t + l.stay + l.food + l.transport, 0) : 0;
	const estimate = ai ? ai.days.reduce((t, x) => t + x.items.reduce((a, i) => a + i.cost, 0), 0) + aiLiving : estimatePerPerson({ days: preview }, d.dailyBudget);
	const partialEstimate = !ai && (d.dailyBudget === 0 || preview.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Planner",
			title: "Plan a new trip"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "space-y-6 rounded-3xl bg-card p-6 shadow-soft",
			onSubmit: (e) => {
				e.preventDefault();
				const id = uid();
				actions.saveTrip({
					id,
					title: title.trim() || `${d.name} getaway`,
					destinationId: dest,
					startDate: start,
					travelers,
					budgetPerPerson: budget,
					days: preview,
					interests,
					pace,
					requests
				});
				navigate({
					to: "/trips/$id",
					params: { id }
				});
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-sm font-medium",
					children: "Destination"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					"aria-label": "Trip destination",
					value: dest,
					onChange: (e) => setDest(e.target.value),
					className: "h-12 w-full min-w-0 rounded-lg border bg-card px-3 text-sm",
					children: COUNTRIES.map((country) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
						label: `${country.flag} ${country.name}`,
						children: DESTINATIONS.filter((destination) => destination.country === country.code).map((destination) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: destination.id,
							children: destination.name
						}, destination.id))
					}, country.code))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-medium",
					children: ["Trip name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input$1, {
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: `${d.name} getaway`,
						className: "mt-2 h-11 rounded-full"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Start date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input$1, {
								type: "date",
								required: true,
								value: start,
								onChange: (e) => setStart(e.target.value),
								className: "mt-2 h-11 rounded-full"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stepper, {
							label: "Days",
							value: days,
							set: setDays,
							min: 1,
							max: 10
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stepper, {
							label: "Travellers",
							value: travelers,
							set: setTravelers,
							min: 1,
							max: 12
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-medium",
					children: [
						"Budget per person (",
						d.id && formatMoney(0, d.id).replace("0", ""),
						")",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input$1, {
							type: "number",
							min: 0,
							step: 500,
							value: budget,
							onChange: (e) => setBudget(Number(e.target.value)),
							className: "mt-2 h-11 rounded-full"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						"aria-pressed": interests.includes(c.id),
						variant: interests.includes(c.id) ? "default" : "outline",
						onClick: () => setInterests(interests.includes(c.id) ? interests.filter((x) => x !== c.id) : [...interests, c.id]),
						children: c.label
					}, c.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: ["Pace", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Pace",
						value: pace,
						onChange: (e) => setPace(e.target.value),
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: ["Special requests", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input$1, {
						"aria-label": "Special requests",
						value: requests,
						onChange: (e) => setRequests(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-muted p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2 font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-sun" }),
								"We'll suggest ",
								preview.reduce((s, x) => s + x.items.length, 0),
								" stops across ",
								days,
								" days"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-muted-foreground",
							children: [
								partialEstimate ? "Known costs only:" : "Estimated",
								" ",
								formatMoney(estimate, dest),
								" per person · ",
								formatMoney(estimate * travelers, dest),
								" for the group ",
								estimate > budget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-destructive",
									children: "— over budget"
								})
							]
						}),
						partialEstimate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: "Some prices and daily living costs are not listed. This is not a complete trip budget."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "sun",
						disabled: aiBusy,
						onClick: () => void runAi(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {}), aiBusy ? "Planning…" : ai ? "Re-plan with AI" : "Plan with AI"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "text-teal underline",
							children: "Sign in"
						}), " to plan with AI."]
					}), ai && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => setAi(null),
						children: "Use local plan"
					})]
				}),
				aiBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "animate-pulse rounded-2xl bg-muted p-3 text-sm",
					children: "Searching current ticket, hotel, food and transport prices online… this can take up to a minute."
				}),
				ai && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-2xl bg-accent p-3 text-sm text-accent-foreground",
					children: [
						"AI plan: ",
						ai.summary,
						" Prices were looked up online just now; confirm before paying."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-xl font-semibold",
						children: ai ? "AI day-by-day plan with live prices" : "Local itinerary preview"
					}),
					!ai && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-muted-foreground",
						children: "Indicative only. Meals 30%, accommodation 50%, transport 20% of daily living allowance; stop costs are additional. Use “Plan with AI” for current prices."
					}),
					preview.map((day, i) => {
						const l = ai?.living[i];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-semibold",
									children: ["Day ", i + 1]
								}), l && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: [
										"Stay ~",
										formatMoney(l.stay, d.id),
										" · Food ~",
										formatMoney(l.food, d.id),
										" · Transport ~",
										formatMoney(l.transport, d.id),
										" · Day total ~",
										formatMoney(l.stay + l.food + l.transport + day.items.reduce((a, x) => a + x.cost, 0), d.id)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-1 space-y-1 text-sm text-muted-foreground",
								children: day.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-foreground",
									children: [
										it.time,
										" · ",
										it.title,
										" · ",
										!ai && it.placeId && placeById(it.placeId)?.guideOnly ? "Price not listed" : it.cost ? `~${formatMoney(it.cost, d.id)}` : "Free"
									]
								}), it.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs",
									children: it.note
								})] }, it.id))
							})]
						}, day.id);
					}),
					!ai && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-3",
						children: Object.entries(budgetSplit({ days: preview }, d.dailyBudget)).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm capitalize",
							children: [
								k,
								": ~",
								formatMoney(v, d.id)
							]
						}, k))
					}),
					ai && ai.sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Price sources"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-wrap gap-x-3",
							children: ai.sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: s.url,
								target: "_blank",
								rel: "noreferrer",
								className: "text-teal underline",
								children: s.title
							}) }, s.url))
						})]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					children: "Create trip"
				})
			]
		})]
	});
}
//#endregion
export { NewTrip as component };
