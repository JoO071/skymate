import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, i as DESTINATIONS, l as PLACES, m as placeById, n as CATEGORIES, p as formatMoney } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { B as MapPinPlus, Ct as BookImage, I as MessageCircle, L as Map, Ot as ArrowRight, Q as Languages, St as BookOpen, T as Plane, Z as Layers, c as User, ct as Compass, et as Heart, n as Wrench, o as UtensilsCrossed, s as Users, vt as ChartNoAxesColumn, xt as CalendarDays } from "../_libs/lucide-react.mjs";
import { a as Img, l as rise, r as DestinationCard, s as PlaceCard, t as AnimatedNumber, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { n as photoKeys, r as travelAnalytics } from "./analytics-zm11Q_DU.mjs";
import { i as estimatePerPerson } from "./trip-BqwON3g_.mjs";
import { t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CAb21fUG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var QUICK = [
	{
		to: "/assistant",
		label: "SkyMate AI",
		icon: MessageCircle
	},
	{
		to: "/trips/new",
		label: "Plan a trip",
		icon: Plane
	},
	{
		to: "/explore",
		label: "Explore",
		icon: Compass
	},
	{
		to: "/map",
		label: "Open map",
		icon: Map
	},
	{
		to: "/translator",
		label: "Translate",
		icon: Languages
	},
	{
		to: "/food",
		label: "Local food",
		icon: UtensilsCrossed
	},
	{
		to: "/travels",
		label: "Journal",
		icon: BookImage
	},
	{
		to: "/tools",
		label: "Travel tools",
		icon: Wrench
	},
	{
		to: "/trips",
		label: "My trips",
		icon: CalendarDays
	},
	{
		to: "/community",
		label: "Community",
		icon: Users
	},
	{
		to: "/states",
		label: "Regions",
		icon: Layers
	},
	{
		to: "/profile",
		label: "Profile",
		icon: User
	},
	{
		to: "/bucket",
		label: "Bucket list",
		icon: Heart
	},
	{
		to: "/seasons",
		label: "Best time",
		icon: CalendarDays
	},
	{
		to: "/phrasebook",
		label: "Phrasebook",
		icon: BookOpen
	},
	{
		to: "/conversation",
		label: "Conversation",
		icon: Languages
	},
	{
		to: "/my-places",
		label: "My places",
		icon: MapPinPlus
	},
	{
		to: "/analytics",
		label: "Analytics",
		icon: ChartNoAxesColumn
	}
];
function greeting() {
	const h = (/* @__PURE__ */ new Date()).getHours();
	return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
function Home() {
	const state = useApp((s) => s);
	const { name, country, visits, saved, trips, journal, interests } = state;
	const analytics = travelAnalytics(state);
	const [today, setToday] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setToday((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	}, []);
	const recommendations = PLACES.filter((p) => !visits[p.id] && destinationById(p.destinationId)?.country === country).sort((a, b) => Number(interests.includes(b.category)) - Number(interests.includes(a.category)) || b.rating - a.rating).slice(0, 3);
	const local = DESTINATIONS.filter((d) => d.country === country);
	const totalPlaces = PLACES.filter((p) => destinationById(p.destinationId)?.country === country).length;
	const visitedHere = Object.keys(visits).filter((id) => destinationById(placeById(id)?.destinationId ?? "")?.country === country).length;
	const pct = totalPlaces ? Math.round(visitedHere / totalPlaces * 100) : 0;
	const next = trips.filter((t) => !today || t.startDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
	const nextDest = next ? destinationById(next.destinationId) : void 0;
	const hero = local[0] ?? DESTINATIONS[0];
	if (!hero) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		variants: stagger,
		initial: "hidden",
		animate: "show",
		className: "space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				className: "relative overflow-hidden rounded-[2rem] shadow-lift",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: hero.image,
						alt: `${hero.name}, ${hero.region}`,
						gradient: hero.gradient,
						className: "h-[30rem] w-full sm:h-[28rem]",
						eager: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-x-0 top-0 hidden items-center justify-between p-6 text-on-image sm:flex sm:p-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden rounded-full bg-on-image/15 px-4 py-2 text-xs font-semibold backdrop-blur sm:block",
							children: "Made for the journey"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm opacity-90",
								suppressHydrationWarning: true,
								children: [
									greeting(),
									", ",
									name
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-2 max-w-2xl text-4xl font-semibold leading-[1.06] sm:text-6xl",
								children: [
									"Your next chapter",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
										className: "text-sun",
										children: "starts somewhere new."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-lg text-sm leading-6 opacity-85 sm:text-base",
								children: "Thoughtful guides, flexible plans and a private place for every memory."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "sun",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/trips/new",
										children: ["Plan my next trip ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "glass",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/explore",
										children: "Explore places"
									})
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				"aria-label": "Quick actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold",
						children: "Quick actions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0 text-xs text-muted-foreground",
						children: ["One row · swipe for all ", QUICK.length]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1",
					children: QUICK.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: to === "/travels" ? "outline" : "ghost",
						className: "h-auto min-h-24 w-[5.5rem] shrink-0 snap-start flex-col gap-2 whitespace-normal rounded-lg bg-card px-2 py-3 text-center text-xs shadow-soft sm:w-24 sm:text-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
						})
					}, to))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.section, {
				variants: rise,
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					{
						label: "Places visited",
						value: Object.keys(visits).length
					},
					{
						label: "Bucket list",
						value: saved.length
					},
					{
						label: "Trips planned",
						value: trips.length
					},
					{
						label: "Memories",
						value: journal.length
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
						value: s.value,
						className: "font-display text-4xl font-semibold text-primary"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: s.label
					})]
				}, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
					variants: rise,
					className: "rounded-3xl bg-card p-6 shadow-soft lg:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-semibold",
							children: "Next trip"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/trips",
							className: "text-sm font-semibold text-teal hover:underline",
							children: "All trips"
						})]
					}), next && nextDest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/trips/$id",
						params: { id: next.id },
						className: "mt-4 flex gap-4 rounded-2xl p-2 hover:bg-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
							src: nextDest.image,
							alt: nextDest.name,
							gradient: nextDest.gradient,
							className: "h-24 w-24 shrink-0 rounded-2xl"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: next.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-1 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4" }),
									next.startDate,
									" · ",
									next.days.length,
									" days · ",
									next.travelers,
									" travellers"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-teal",
								children: today ? `${Math.max(0, Math.ceil(((/* @__PURE__ */ new Date(`${next.startDate}T00:00:00Z`)).getTime() - (/* @__PURE__ */ new Date(`${today}T00:00:00Z`)).getTime()) / 864e5))} days to go` : "Upcoming journey"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm",
								children: [
									"~",
									formatMoney(estimatePerPerson(next, nextDest.dailyBudget), nextDest.id),
									" per person"
								]
							})
						] })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-2xl bg-muted p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "No trips yet. Build a day-by-day plan with costs per person in under a minute."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/trips/new",
								children: "Plan a trip"
							})
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
					variants: rise,
					className: "rounded-3xl bg-primary p-6 text-primary-foreground shadow-soft lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-2xl font-semibold",
							children: ["Explorer level ", analytics.level]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								analytics.xp,
								" XP · ",
								Math.round(analytics.levelProgress),
								"% to next level"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm opacity-85",
							children: [
								visitedHere,
								" of ",
								totalPlaces,
								" featured places visited"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 h-3 overflow-hidden rounded-full bg-primary-foreground/20",
							role: "progressbar",
							"aria-label": "Explorer level progress",
							"aria-valuenow": analytics.levelProgress,
							"aria-valuemin": 0,
							"aria-valuemax": 100,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: { width: 0 },
								animate: { width: `${analytics.levelProgress}%` },
								transition: {
									duration: 1.2,
									ease: "easeOut"
								},
								className: "h-full rounded-full bg-sun"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 font-display text-5xl font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, { value: analytics.levelProgress }), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs opacity-85",
							children: [pct, "% of featured places explored"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold",
						children: "Recent memories"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "shrink-0 border-primary/40 bg-card text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/travels",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookImage, { className: "size-4" }),
								"Journal",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })
							]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4",
					children: [journal.slice(0, 6).map((j) => {
						const p = j.placeId ? placeById(j.placeId) : void 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-card shadow-soft",
							children: [photoKeys(j)[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: photoKeys(j)[0] ?? "",
								alt: j.title ?? j.caption,
								className: "aspect-[4/3]"
							}) : p ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
								src: p.image,
								alt: p.name,
								className: "aspect-[4/3]"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/3] bg-hero" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: j.date
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "line-clamp-2 text-sm",
									children: j.caption
								})]
							})]
						}, j.id);
					}), journal.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Add photos to your journal to see them here."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold",
						children: "Bucket list"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explore",
						className: "text-sm font-semibold text-teal",
						children: "All saved places"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [...PLACES, ...state.customPlaces].filter((p) => saved.includes(p.id)).slice(0, 3).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-4 text-2xl font-semibold",
						children: "Follow your interests"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: interests.includes(c.id) ? "default" : "outline",
							"aria-pressed": interests.includes(c.id),
							onClick: () => actions.update({ interests: interests.includes(c.id) ? interests.filter((i) => i !== c.id) : [...interests, c.id] }),
							children: [
								c.emoji,
								" ",
								c.label
							]
						}, c.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-4",
						children: CATEGORIES.filter((c) => interests.includes(c.id)).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/explore",
							search: { category: c.id },
							className: "text-sm font-semibold text-teal",
							children: [
								"Explore ",
								c.label,
								" →"
							]
						}, c.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-4 text-2xl font-semibold",
					children: "Recommended for you"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: recommendations.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.section, {
				variants: rise,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-4 text-2xl font-semibold",
					children: "Featured destinations"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					variants: stagger,
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: local.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCard, { d }, d.id))
				})]
			})
		]
	});
}
//#endregion
export { Home as component };
