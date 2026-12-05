import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { kt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/privacy-DruTwIM0.js
var import_jsx_runtime = require_jsx_runtime();
function Privacy() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				"aria-label": "SkyMate home",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/auth",
				className: "inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "Back to account"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.18em] text-teal",
						children: "SkyMate · Your data"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-4xl",
						children: "Privacy, in plain language"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: "Last updated 5 December 2026."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Stored on your device"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "Your trips, visits, favorites, notes, translation history, food lists, settings and journal entries stay in this browser. Journal and profile photos use device storage. They are not uploaded with your account and do not automatically move between devices."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Stored with your account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "When you sign in, SkyMate stores your account identity and role. Community spots and moderation decisions are stored so they can be reviewed and shared. AI planner requests and assistant conversations are processed and saved to provide those features; your chats are visible only to your account."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "External services"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "Guide images come from their listed image hosts. OpenStreetMap receives the map area you open. Weather and currency tools send the requested location or currency to their public data providers. AI features process the travel questions and planning details you submit. Do not enter passwords, payment details or sensitive documents in chat."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Translation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "Online translation sends the text and selected languages to the AI service only when you translate. History and saved phrases stay on this device. Offline phrases use a limited built-in phrasebook. Voice input may be processed by your browser's speech service. No image translation or OCR is offered."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Connected mobile account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "Connecting SkyMate sends the email and password you enter to skymate-api.runasp.net for a separate login. Your external access token is held in a protected HttpOnly session cookie, not local storage. Trips and conversations shown there belong to that external account; new messages are stored by that backend. Your existing web account and local journal are not migrated. Disconnect removes this browser's external session cookie; it does not sign you out on other devices."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Your choices"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "You can change privacy settings, sign out, delete your own community submissions and clear device data from Profile. Clearing device data cannot be undone. Account deletion is not currently self-service."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "Security"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-7 text-muted-foreground",
					children: "Passwords are handled by the account service and are never stored as readable text in SkyMate. Account permissions protect cloud records. No online service can guarantee absolute security, so use a unique password and keep your browser updated."
				})] })
			]
		})]
	});
}
//#endregion
export { Privacy as component };
