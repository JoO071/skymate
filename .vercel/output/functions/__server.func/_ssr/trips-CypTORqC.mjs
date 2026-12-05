import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { T as useHydrated, b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, m as placeById, p as formatMoney } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { T as Plane, d as Trash2, w as Plus } from "../_libs/lucide-react.mjs";
import { a as Img, i as EmptyState, l as rise, o as PageHeader, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { i as estimatePerPerson, r as estimateGroupTotal } from "./trip-BqwON3g_.mjs";
import { t as useWebMCP } from "../_libs/use-webmcp-tool.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/trips-CypTORqC.js
var import_jsx_runtime = require_jsx_runtime();
var MAX_DURATION_MS = 864e5;
function track(toolName, outcome, durationMs) {
	try {
		if (!/^[A-Za-z0-9_.-]{1,128}$/.test(toolName)) return;
		window.__lovableEvents?.track?.("lovable.webmcp_tool_invoked", {
			tool_name: toolName,
			outcome,
			duration_ms: durationMs
		});
	} catch {}
}
async function runWebMCPTool(staticToolName, operation) {
	let started;
	try {
		started = performance.now();
	} catch {}
	let outcome = "error";
	try {
		const result = await operation();
		outcome = "ok";
		return result;
	} finally {
		let durationMs = 0;
		if (started !== void 0) try {
			const elapsed = performance.now() - started;
			if (Number.isFinite(elapsed)) durationMs = Math.min(MAX_DURATION_MS, Math.max(0, elapsed));
		} catch {}
		track(staticToolName, outcome, durationMs);
	}
}
function Trips() {
	const trips = useApp((s) => s.trips);
	const hydrated = useHydrated();
	const navigate = useNavigate();
	const visible = trips.filter((t) => destinationById(t.destinationId));
	useWebMCP({
		name: "list_visible_trips",
		description: "Read the planned trips shown on this page; these stay in this browser.",
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false
		},
		annotations: {
			readOnlyHint: true,
			untrustedContentHint: true
		},
		execute: () => runWebMCPTool("list_visible_trips", () => !hydrated ? "Trips are loading." : visible.map((t) => `${t.id}: ${t.title}, ${t.startDate}, ${t.days.length} days, ${t.travelers} travellers`).join("\n") || "No trips planned yet.")
	});
	useWebMCP({
		name: "open_visible_trip",
		description: "Open an itinerary listed on the current trips page using its ID.",
		inputSchema: {
			type: "object",
			properties: { id: {
				type: "string",
				description: "ID from list_visible_trips."
			} },
			required: ["id"],
			additionalProperties: false
		},
		annotations: { readOnlyHint: false },
		execute: ({ id }) => runWebMCPTool("open_visible_trip", async () => {
			if (!hydrated) throw new Error("Trips are loading; try again.");
			if (typeof id !== "string" || !visible.some((t) => t.id === id)) throw new Error("Trip is not in the current view.");
			await navigate({
				to: "/trips/$id",
				params: { id }
			});
			return "Opened the itinerary.";
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		eyebrow: "Planner",
		title: "Your trips",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "sun",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/trips/new",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "New trip"]
			})
		})
	}), trips.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {}),
		title: "No trips planned yet",
		body: "Pick a destination, dates and travellers — we'll suggest a day-by-day plan you can edit.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/trips/new",
				children: "Plan your first trip"
			})
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		variants: stagger,
		initial: "hidden",
		animate: "show",
		className: "grid gap-4 sm:grid-cols-2",
		children: trips.map((t) => {
			const d = destinationById(t.destinationId);
			if (!d) return null;
			const partial = d.dailyBudget === 0 || t.days.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly && item.cost === 0));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				variants: rise,
				whileHover: { y: -3 },
				className: "relative overflow-hidden rounded-3xl bg-card shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/trips/$id",
					params: { id: t.id },
					className: "block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
						src: d.image,
						alt: d.name,
						gradient: d.gradient,
						className: "h-40"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-semibold",
								children: t.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									t.startDate,
									" · ",
									t.days.length,
									" days · ",
									t.travelers,
									" travellers"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"~",
									formatMoney(estimatePerPerson(t, d.dailyBudget), d.id),
									" / person"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [formatMoney(estimateGroupTotal(t, d.dailyBudget), d.id), " total"] })]
							}),
							partial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "Known costs only · incomplete estimate"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "icon",
					variant: "glass",
					"aria-label": `Delete ${t.title}`,
					className: "absolute right-3 top-3",
					onClick: () => actions.deleteTrip(t.id),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
				})]
			}, t.id);
		})
	})] });
}
//#endregion
export { Trips as component };
