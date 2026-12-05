import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as DESTINATIONS, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { _t as Check } from "../_libs/lucide-react.mjs";
import { a as Img } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboarding-CjwgXSFP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Onboarding() {
	const [country, setCountry] = (0, import_react.useState)("IN");
	const [name, setName] = (0, import_react.useState)("");
	const navigate = useNavigate();
	const hero = DESTINATIONS.find((d) => d.country === country);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-screen lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative hidden lg:block",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
					src: hero.image,
					alt: hero.name,
					gradient: hero.gradient,
					className: "absolute inset-0",
					eager: true
				}, hero.id),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-12 left-12 max-w-md text-on-image",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm uppercase tracking-[0.2em] opacity-85",
							children: hero.region
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-5xl font-semibold",
							children: hero.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 opacity-90",
							children: hero.tagline
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
			initial: {
				opacity: 0,
				y: 16
			},
			animate: {
				opacity: 1,
				y: 0
			},
			className: "flex flex-col justify-center px-6 py-12 sm:px-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, { className: "mb-8" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal",
					children: "Your next chapter"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-4xl font-semibold sm:text-5xl",
					children: [
						"Where are you",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
							className: "text-teal",
							children: "exploring"
						}),
						" next?"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-md text-muted-foreground",
					children: "SkyMate keeps your plans and memories ready offline. Pick a country to tailor destinations, food and phrases — you can change it any time."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "mt-8 grid gap-3 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "sr-only",
						children: "Country"
					}), COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-pressed": country === c.code,
						onClick: () => setCountry(c.code),
						className: cn("relative rounded-3xl border-2 bg-card p-5 text-left transition-all", country === c.code ? "border-primary shadow-lift" : "border-transparent shadow-soft hover:border-border"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-3xl",
								"aria-hidden": true,
								children: c.flag
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 font-display text-xl font-semibold",
								children: [c.name, c.code === "EG" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 rounded-full bg-accent px-2 py-0.5 align-middle font-sans text-xs text-accent-foreground",
									children: "Starter"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: c.blurb
							}),
							country === c.code && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "absolute right-4 top-4 h-5 w-5 text-primary" })
						]
					}, c.code))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-6 block max-w-sm text-sm font-medium",
					children: ["What should we call you?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Ahmed",
						className: "mt-2 h-11 rounded-full bg-card px-4"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "lg",
					className: "mt-8 w-full sm:w-fit",
					onClick: () => {
						actions.update({
							onboarded: true,
							country,
							name: name.trim() || "Traveller"
						});
						navigate({ to: "/" });
					},
					children: "Start exploring"
				})
			]
		})]
	});
}
//#endregion
export { Onboarding as component };
