import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { wt as Bell } from "../_libs/lucide-react.mjs";
import { i as EmptyState, l as rise, o as PageHeader, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notifications-CtGU5tQy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Derived in-app reminders: upcoming trips, unrated visits and food to try. Never persisted. */
function buildNotifications(s, today = /* @__PURE__ */ new Date()) {
	const out = [];
	const day = 864e5;
	for (const t of s.trips) {
		const days = Math.ceil((new Date(t.startDate).getTime() - today.getTime()) / day);
		if (days >= 0 && days <= 30) out.push({
			id: `trip-${t.id}-${t.startDate}`,
			title: days === 0 ? `${t.title} starts today` : `${t.title} in ${days} day${days === 1 ? "" : "s"}`,
			body: `Check your plan for ${destinationById(t.destinationId)?.name ?? "your trip"}.`,
			to: `/trips/${t.id}`,
			when: t.startDate
		});
	}
	const visitsNoMemory = Object.entries(s.visits).filter(([id]) => !s.journal.some((j) => j.placeId === id));
	for (const [id, v] of visitsNoMemory.slice(0, 3)) out.push({
		id: `memory-${id}`,
		title: "Add a memory",
		body: "You marked a place visited but have no photos or notes for it yet.",
		to: `/place/${id}`,
		when: v.date
	});
	const wanted = s.foodWanted.filter((f) => !s.foodTried.includes(f));
	if (wanted.length) out.push({
		id: `food-${wanted.length}`,
		title: `${wanted.length} dish${wanted.length > 1 ? "es" : ""} to try`,
		body: "Your want-to-try list is waiting.",
		to: "/food",
		when: ""
	});
	return out;
}
function NotificationsPage() {
	const state = useApp((s) => s);
	const items = (0, import_react.useMemo)(() => buildNotifications(state), [state]);
	const read = state.readNotifications;
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => actions.markNotificationsRead(items.map((i) => i.id)), 1500);
		return () => clearTimeout(t);
	}, [items]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "In-app",
			title: "Notifications"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-muted-foreground",
			children: "Reminders are shown inside the app only; no push notifications are sent."
		}),
		items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {}),
			title: "All caught up",
			body: "Plan a trip or mark places visited and reminders will appear here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.ul, {
			variants: stagger,
			initial: "hidden",
			animate: "show",
			className: "space-y-3",
			children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.li, {
				variants: rise,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: n.to,
					className: cn("flex gap-3 rounded-3xl bg-card p-4 shadow-soft hover:shadow-lift", !read.includes(n.id) && "ring-2 ring-sun"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold",
						children: n.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: n.body
					})] })]
				})
			}, n.id))
		})
	] });
}
//#endregion
export { NotificationsPage as component };
