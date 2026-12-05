import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { a as DISHES, h as placesFor, p as formatMoney } from "./_ssr/data-BMezslX1.mjs";
import { i as useApp } from "./_ssr/store-Chb6tScu.mjs";
import { t as Route } from "./_id-UYQS7WOZ.mjs";
import { a as useSpring, i as useTransform, o as useScroll, r as useReducedMotion, s as motion } from "./_libs/framer-motion+[...].mjs";
import { T as Plane, h as Star, i as Wallet, kt as ArrowLeft, tt as Footprints, xt as CalendarDays, z as MapPin } from "./_libs/lucide-react.mjs";
import { a as Img, c as SaveButton, s as PlaceCard, u as stagger } from "./_ssr/ui-bits-DEAOkuoy.mjs";
import { a as hasSeasonGuide, i as favorableMonth, n as climateGuidance, o as historyFor, r as extraFor, t as MONTHS } from "./_ssr/seasons-C1GqLpnY.mjs";
import { t as CatalogCredit } from "./_ssr/CatalogCredit-CGwzfdFF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-BeCt0HQQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Cinematic hero: the photo slowly zooms and the title drifts as you scroll in. */
function JourneyHero({ d, children }) {
	const ref = (0, import_react.useRef)(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start start", "end start"]
	});
	const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.08, 1.3]);
	const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 120]);
	const fade = useTransform(scrollYProgress, [0, .8], [1, reduce ? 1 : 0]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref,
		className: "relative overflow-hidden rounded-[2rem] shadow-lift",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				style: { scale },
				initial: reduce ? false : { scale: 1.25 },
				animate: { scale: 1.08 },
				transition: {
					duration: 2.4,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
					src: d.image,
					alt: d.name,
					gradient: d.gradient,
					className: "h-80 w-full sm:h-[30rem]"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim" }),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				style: {
					y,
					opacity: fade
				},
				className: "absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
						initial: {
							opacity: 0,
							y: 12
						},
						animate: {
							opacity: .85,
							y: 0
						},
						transition: { delay: .2 },
						className: "text-sm uppercase tracking-[0.2em]",
						children: d.region
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.h1, {
						initial: {
							opacity: 0,
							y: 24
						},
						animate: {
							opacity: 1,
							y: 0
						},
						transition: {
							delay: .35,
							duration: .7
						},
						className: "text-5xl font-semibold sm:text-6xl",
						children: d.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
						initial: { opacity: 0 },
						animate: { opacity: .9 },
						transition: { delay: .6 },
						className: "mt-1 text-lg",
						children: d.tagline
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.p, {
						initial: { opacity: 0 },
						animate: { opacity: .8 },
						transition: { delay: 1 },
						className: "mt-4 flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footprints, { className: "h-4 w-4" }),
							"Scroll down to walk through ",
							d.name
						]
					})
				]
			})
		]
	});
}
/** Scroll-driven walk: a traveller follows a winding path past every stop. */
function DestinationJourney({ d, places }) {
	if (places.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JourneyPath, {
		d,
		places
	});
}
function JourneyPath({ d, places }) {
	const ref = (0, import_react.useRef)(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start 70%", "end 60%"]
	});
	const progress = useSpring(scrollYProgress, {
		stiffness: 120,
		damping: 30,
		restDelta: .001
	});
	const stops = places.slice(0, 6);
	const h = stops.length * 220;
	const path = stops.reduce((acc, _, i) => {
		const y = i * 220 + 110, x = i % 2 ? 75 : 25;
		if (i === 0) return `M50 0 Q${x} 50 ${x} ${y}`;
		const py = (i - 1) * 220 + 110;
		return `${acc} C${(i - 1) % 2 ? 75 : 25} ${py + 110} ${x} ${y - 110} ${x} ${y}`;
	}, "") + ` Q50 ${h - 40} 50 ${h}`;
	const top = useTransform(progress, [0, 1], ["0%", "100%"]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "journey-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "journey-title",
				className: "mb-1 text-2xl font-semibold",
				children: ["Walk through ", d.name]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-6 text-sm text-muted-foreground",
				children: "A suggested route — scroll and follow the traveller from stop to stop."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref,
				className: "relative overflow-x-clip",
				style: { height: h },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: `0 0 100 ${h}`,
						preserveAspectRatio: "none",
						className: "absolute inset-0 h-full w-full",
						"aria-hidden": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: path,
							fill: "none",
							stroke: "var(--border)",
							strokeWidth: "0.8",
							strokeDasharray: "2 2",
							vectorEffect: "non-scaling-stroke",
							style: { strokeWidth: 3 }
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
							d: path,
							fill: "none",
							stroke: "var(--teal)",
							vectorEffect: "non-scaling-stroke",
							style: {
								strokeWidth: 4,
								pathLength: reduce ? 1 : progress
							},
							strokeLinecap: "round"
						})]
					}),
					!reduce && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Walker, { top }),
					stops.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stop, {
						p,
						i,
						d
					}, p.id))
				]
			})
		]
	});
}
function Walker({ top }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		style: { top },
		className: "pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2",
		"aria-hidden": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
			animate: { y: [
				0,
				-5,
				0
			] },
			transition: {
				duration: .6,
				repeat: Infinity
			},
			className: "grid h-11 w-11 place-items-center rounded-full bg-sun text-sun-foreground shadow-lift ring-4 ring-background",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footprints, { className: "h-5 w-5" })
		})
	});
}
function Stop({ p, i, d }) {
	const left = i % 2 === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: {
			opacity: 0,
			x: left ? -40 : 40,
			scale: .95
		},
		whileInView: {
			opacity: 1,
			x: 0,
			scale: 1
		},
		viewport: {
			once: true,
			margin: "-80px"
		},
		transition: {
			duration: .6,
			ease: [
				.22,
				1,
				.36,
				1
			]
		},
		className: `absolute w-[46%] ${left ? "left-0" : "right-0"}`,
		style: { top: i * 220 + 20 },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/place/$id",
			params: { id: p.id },
			className: "group block overflow-hidden rounded-3xl bg-card shadow-soft transition-shadow hover:shadow-lift",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
				src: p.image,
				alt: p.name,
				gradient: d.gradient,
				className: "h-24 w-full transition-transform duration-700 group-hover:scale-105 sm:h-32"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
							"Stop ",
							i + 1,
							p.rating > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto flex items-center gap-0.5 font-semibold text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3 w-3 fill-sun text-sun" }), p.rating]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "line-clamp-1 font-semibold",
						children: p.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hidden line-clamp-1 text-xs text-muted-foreground sm:block",
						children: p.tip
					})
				]
			})]
		})
	});
}
function SeasonGuide({ destinationId }) {
	const [month, setMonth] = (0, import_react.useState)(1);
	if (!hasSeasonGuide(destinationId)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2 border-y py-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-2xl font-semibold",
			children: "Best time to visit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: climateGuidance(destinationId, month)
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4 border-y py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl font-semibold",
				children: "Best time to visit"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-6 gap-2 sm:grid-cols-12",
				role: "group",
				"aria-label": "Select travel month",
				children: MONTHS.map((name, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					"aria-pressed": month === i + 1,
					variant: month === i + 1 ? "default" : favorableMonth(destinationId, i + 1) ? "secondary" : "outline",
					onClick: () => setMonth(i + 1),
					className: "px-1",
					children: name
				}, name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-semibold",
				children: [
					MONTHS[month - 1],
					" · ",
					favorableMonth(destinationId, month) ? "Recommended season" : "Plan around seasonal conditions"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: climateGuidance(destinationId, month)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "General seasonal guidance, not a live weather forecast. Confirm current conditions and closures before travel."
			})
		]
	});
}
function DestinationPage() {
	const { d } = Route.useLoaderData();
	const custom = useApp((s) => s.customPlaces);
	const places = [...placesFor(d.id), ...custom.filter((p) => p.destinationId === d.id)];
	const dishes = DISHES.filter((x) => x.destinationId === d.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			d.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(JourneyHero, {
				d,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "glass",
					size: "icon",
					className: "absolute left-4 top-4 z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explore",
						"aria-label": "Back to Explore",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, {
					placeId: d.id,
					className: "absolute right-4 top-4 z-10"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-4 border-b py-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/explore",
							className: "inline-flex min-h-11 items-center gap-2 text-teal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "Explore"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, { placeId: d.id })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-teal",
						children: d.region
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "break-words text-4xl font-semibold",
						children: d.name
					}),
					d.nameAr && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						lang: "ar",
						className: "text-lg text-muted-foreground",
						children: d.nameAr
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg text-muted-foreground",
						children: d.tagline
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg leading-relaxed lg:col-span-2",
					children: d.description
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 rounded-3xl bg-card p-5 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4 text-teal" }),
								"Best time: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.bestTime })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex flex-wrap items-center gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4 text-teal" }),
								"Daily budget: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.dailyBudget > 0 ? `${formatMoney(d.dailyBudget, d.id)} / person` : "Not listed" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: d.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground",
								children: t
							}, t))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "sun",
							className: "w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/trips/new",
								search: { destination: d.id },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {}), "Plan a trip here"]
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogCredit, { item: d }),
			historyFor(d.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: "History & character"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "leading-relaxed text-muted-foreground",
				children: historyFor(d.id)
			})] }),
			extraFor(d.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					["Climate", extraFor(d.id)?.climate],
					["Recommended stay", extraFor(d.id)?.duration],
					["Things to do", extraFor(d.id)?.activities.join(" · ")]
				].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-card p-4 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-widest text-teal",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: v
					})]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationJourney, {
				d,
				places
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonGuide, { destinationId: d.id }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: ["Around ", d.name]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/map",
						search: places[0] ? { place: places[0].id } : {},
						children: "Map & directions"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/food",
						children: "Food spots & dishes"
					})
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-2xl font-semibold",
					children: "Hidden gems & quieter stops"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: places.filter((p) => p.rating > 0 && p.rating < 4.5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
				}),
				!places.some((p) => p.rating > 0 && p.rating < 4.5) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Add your own quieter discoveries to My Travels."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: "Activities"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: places.filter((p) => p.category === "experience" || p.category === "nature").map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/place/$id",
					params: { id: p.id },
					className: "font-semibold text-teal",
					children: p.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: p.tip
				})] }, p.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl font-semibold",
				children: "Places to see"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				variants: stagger,
				initial: "hidden",
				animate: "show",
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: places.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }, p.id))
			})] }),
			dishes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-4 text-2xl font-semibold",
				children: ["Taste of ", d.name]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: dishes.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-4 rounded-3xl bg-card p-3 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: x.image,
						alt: x.name,
						gradient: d.gradient,
						className: "h-20 w-20 shrink-0 rounded-2xl"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: x.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: x.description
					})] })]
				}, x.id))
			})] })
		]
	});
}
//#endregion
export { DestinationPage as component };
