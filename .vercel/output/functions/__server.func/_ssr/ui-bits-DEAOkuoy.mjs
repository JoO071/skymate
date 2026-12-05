import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, n as CATEGORIES, u as countryName } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { l as AnimatePresence, n as animate, r as useReducedMotion, s as motion, t as useInView } from "../_libs/framer-motion+[...].mjs";
import { _t as Check, et as Heart, h as Star, t as X, z as MapPin } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ui-bits-DEAOkuoy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WIKI_STEPS = [
	330,
	500,
	960,
	1280
];
var WIKI = /^(https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[^/]+\/[^/]+\/([^/]+))\/\d+px-[^?]+/;
function sizedImage(url, width) {
	if (url.includes("images.unsplash.com")) return url.replace(/([?&])w=\d+/, `$1w=${width}`);
	const m = url.match(WIKI);
	if (m) {
		const w = WIKI_STEPS.find((s) => s >= width) ?? 1280;
		return `${m[1]}/${w}px-${m[2]}`;
	}
	return url;
}
function imageSrcSet(url) {
	if (url.includes("images.unsplash.com")) return [
		480,
		800,
		1200
	].map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
	if (WIKI.test(url)) return [
		500,
		960,
		1280
	].map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
}
var stagger = {
	hidden: {},
	show: { transition: { staggerChildren: .06 } }
};
var rise = {
	hidden: {
		opacity: 0,
		y: 14
	},
	show: {
		opacity: 1,
		y: 0,
		transition: {
			duration: .4,
			ease: [
				.22,
				1,
				.36,
				1
			]
		}
	}
};
function Img({ src, alt, gradient, className, eager = false }) {
	const [status, setStatus] = (0, import_react.useState)({
		src,
		value: "loading"
	});
	const state = status.src === src ? status.value : "loading";
	const imageRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const image = imageRef.current;
		if (image?.complete) setStatus({
			src,
			value: image.naturalWidth > 0 ? "ok" : "error"
		});
	}, [src]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative overflow-hidden bg-hero", className),
		style: gradient ? { backgroundImage: gradient } : void 0,
		children: [
			src && state !== "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				ref: imageRef,
				src,
				srcSet: imageSrcSet(src),
				sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
				alt,
				loading: eager ? "eager" : "lazy",
				fetchPriority: eager ? "high" : "auto",
				decoding: "async",
				onLoad: () => setStatus({
					src,
					value: "ok"
				}),
				onError: () => setStatus({
					src,
					value: "error"
				}),
				className: cn("h-full w-full object-cover transition-[opacity,transform,filter] duration-500 ease-out motion-reduce:transition-none", state === "ok" ? "scale-100 opacity-100 blur-0" : "scale-[1.03] opacity-0 blur-sm")
			}, src),
			src && state === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 animate-pulse bg-linear-to-br from-secondary via-muted to-secondary",
				"aria-hidden": true
			}),
			(!src || state === "error") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "img",
				"aria-label": `${alt} — photo unavailable`,
				className: "absolute inset-0 grid place-items-center bg-secondary text-secondary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
					className: "h-10 w-10 opacity-50",
					"aria-hidden": true
				})
			})
		]
	});
}
function PageHeader({ eyebrow, title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mb-6 flex flex-wrap items-end justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [eyebrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal",
			children: eyebrow
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl font-semibold text-foreground sm:text-4xl",
			children: title
		})] }), children]
	});
}
function AnimatedNumber({ value, className }) {
	const ref = (0, import_react.useRef)(null);
	const inView = useInView(ref, { once: true });
	const reduce = useReducedMotion();
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el || !inView) return;
		if (reduce) {
			el.textContent = value.toLocaleString();
			return;
		}
		const c = animate(0, value, {
			duration: 1.1,
			ease: "easeOut",
			onUpdate: (v) => {
				el.textContent = Math.round(v).toLocaleString();
			}
		});
		return () => c.stop();
	}, [
		inView,
		value,
		reduce
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		ref,
		className,
		children: value
	});
}
function SaveButton({ placeId, className }) {
	const saved = useApp((s) => s.saved.includes(placeId));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		variant: "ghost",
		size: "icon",
		type: "button",
		"aria-pressed": saved,
		"aria-label": saved ? "Remove from bucket list" : "Add to bucket list",
		onClick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			actions.toggleSaved(placeId);
		},
		className: cn("grid h-10 w-10 place-items-center rounded-full bg-card/90 text-foreground shadow-soft backdrop-blur transition-colors hover:text-sun", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("h-5 w-5", saved && "fill-sun text-sun") })
	});
}
function DestinationCard({ d, tall }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		variants: rise,
		whileHover: { y: -4 },
		whileTap: { scale: .98 },
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/destination/$id",
			params: { id: d.id },
			className: "group relative block overflow-hidden rounded-lg bg-card shadow-soft hover:shadow-lift",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
				src: d.image,
				alt: `${d.name}, ${d.region}`,
				gradient: d.gradient,
				className: cn("w-full transition-transform duration-700 group-hover:scale-[1.03]", tall ? "aspect-[3/4]" : "aspect-[4/3]")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 text-card-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-1 text-xs font-medium text-muted-foreground",
						children: [
							"Destination · ",
							countryName(d.country),
							" · ",
							d.region
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "break-words text-xl font-semibold sm:text-2xl",
						children: d.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 line-clamp-2 text-sm text-muted-foreground",
						children: d.tagline
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, {
			placeId: d.id,
			className: "absolute right-3 top-3"
		})]
	});
}
function PlaceCard({ p }) {
	const visited = useApp((s) => Boolean(s.visits[p.id]));
	const d = destinationById(p.destinationId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		variants: rise,
		whileHover: { y: -4 },
		whileTap: { scale: .98 },
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/place/$id",
				params: { id: p.id },
				className: "group block overflow-hidden rounded-3xl bg-card shadow-soft hover:shadow-lift",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
					src: p.image,
					alt: p.name,
					gradient: d?.gradient,
					className: "aspect-[4/3] w-full"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-semibold text-primary",
							children: CATEGORIES.find((category) => category.id === p.category)?.label ?? "Place"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-1 flex items-center gap-2 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
									className: "h-3.5 w-3.5",
									"aria-hidden": true
								}),
								d?.name,
								p.rating > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-auto flex items-center gap-1 font-semibold text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
										className: "h-3.5 w-3.5 fill-sun text-sun",
										"aria-hidden": true
									}), p.rating]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-sans text-base font-semibold text-foreground",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-2 text-sm text-muted-foreground",
							children: p.description
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveButton, {
				placeId: p.id,
				className: "absolute right-3 top-3"
			}),
			visited && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "absolute left-3 top-3 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" }), "Visited"]
			})
		]
	});
}
function EmptyState({ icon, title, body, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center rounded-3xl border border-dashed bg-card/60 px-6 py-12 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 grid h-14 w-14 place-items-center rounded-full bg-secondary text-secondary-foreground",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-xl font-semibold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-sm text-sm text-muted-foreground",
				children: body
			}),
			action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5",
				children: action
			})
		]
	});
}
function BottomSheet({ open, onClose, title, children }) {
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const k = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", k);
		return () => window.removeEventListener("keydown", k);
	}, [open, onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		role: "dialog",
		"aria-label": title,
		initial: { y: "100%" },
		animate: { y: 0 },
		exit: { y: "100%" },
		transition: {
			type: "spring",
			damping: 30,
			stiffness: 300
		},
		drag: "y",
		dragConstraints: {
			top: 0,
			bottom: 0
		},
		dragElastic: {
			top: 0,
			bottom: .5
		},
		onDragEnd: (_, i) => i.offset.y > 100 && onClose(),
		className: "absolute inset-x-2 bottom-2 z-[500] mx-auto max-w-lg rounded-3xl bg-card p-4 shadow-lift sm:inset-x-4 sm:bottom-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mb-3 h-1.5 w-10 rounded-full bg-border",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "icon",
				onClick: onClose,
				"aria-label": "Close",
				className: "absolute right-3 top-3 h-10 w-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
			}),
			children
		]
	}) });
}
//#endregion
export { Img as a, SaveButton as c, EmptyState as i, rise as l, BottomSheet as n, PageHeader as o, DestinationCard as r, PlaceCard as s, AnimatedNumber as t, stagger as u };
