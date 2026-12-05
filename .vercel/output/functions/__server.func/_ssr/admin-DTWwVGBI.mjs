import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById } from "./data-BMezslX1.mjs";
import { _t as Check, t as X } from "../_libs/lucide-react.mjs";
import { o as PageHeader, t as AnimatedNumber } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { n as listAll } from "./community-CZOY5Sl2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-DTWwVGBI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Row({ s }) {
	const qc = useQueryClient();
	const [note, setNote] = (0, import_react.useState)("");
	const set = async (status) => {
		const { error } = await supabase.from("community_spots").update({
			status,
			review_note: note || null
		}).eq("id", s.id);
		if (error) toast.error(error.message);
		else {
			toast.success(status === "approved" ? "Approved" : "Rejected");
			qc.invalidateQueries({ queryKey: ["spots"] });
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-3xl bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					destinationById(s.destination_id)?.name,
					" · by ",
					s.author_name,
					" · ",
					new Date(s.created_at).toLocaleDateString(),
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: s.status })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: s.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: s.description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Review note",
						placeholder: "Note (optional)",
						value: note,
						onChange: (e) => setNote(e.target.value),
						className: "max-w-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void set("approved"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}), "Approve"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => void set("rejected"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {}), "Reject"]
					})
				]
			})
		]
	});
}
function AdminPage() {
	const { user, isAdmin, ready } = useAuth();
	const q = useQuery({
		queryKey: ["spots", "all"],
		queryFn: listAll,
		enabled: isAdmin
	});
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-12 text-center text-muted-foreground",
		children: "Checking access…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-12 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sign in as an admin to moderate." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/auth",
			className: "text-teal underline",
			children: "Sign in"
		})]
	});
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-12 text-center text-muted-foreground",
		children: "This page is for moderators only."
	});
	const all = q.data ?? [];
	const count = (st) => all.filter((s) => s.status === st).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Admin",
				title: "Moderation queue"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-3",
				children: [
					"pending",
					"approved",
					"rejected"
				].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-card p-4 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
						value: count(st),
						className: "font-display text-3xl"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm capitalize text-muted-foreground",
						children: st
					})]
				}, st))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: all.filter((s) => s.status === "pending").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { s }, s.id))
			}),
			count("pending") === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Nothing waiting for review."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
				className: "cursor-pointer text-sm font-semibold",
				children: [
					"All submissions (",
					all.length,
					")"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-3",
				children: all.filter((s) => s.status !== "pending").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { s }, s.id))
			})] })
		]
	});
}
//#endregion
export { AdminPage as component };
