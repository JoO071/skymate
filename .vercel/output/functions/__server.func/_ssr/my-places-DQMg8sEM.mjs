import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { B as MapPinPlus, D as Pencil, d as Trash2, x as Search } from "../_libs/lucide-react.mjs";
import { i as EmptyState, o as PageHeader, s as PlaceCard } from "./ui-bits-DEAOkuoy.mjs";
import { n as deletePhoto } from "./photos-WUG2Ghtt.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { n as photoKeys } from "./analytics-zm11Q_DU.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as PersonalPlaceEditor } from "./PersonalPlaceEditor-BQjc0Pk6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/my-places-DQMg8sEM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MyPlaces() {
	const places = useApp((s) => s.customPlaces);
	const journal = useApp((s) => s.journal);
	const [query, setQuery] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const shown = places.filter((p) => `${p.name} ${p.tip}`.toLowerCase().includes(query.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Your discoveries",
				title: "Places I added",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setEditing("new"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinPlus, {}), "Add place"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Private on this device. Community submissions are separate."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Search personal places",
				placeholder: "Search your places…",
				value: query,
				onChange: (e) => setQuery(e.target.value)
			}),
			shown.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: shown.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceCard, { p }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						"aria-label": `Edit ${p.name}`,
						title: "Edit place",
						onClick: () => setEditing(p),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						"aria-label": `Delete ${p.name}`,
						title: "Delete place",
						onClick: () => setDeleting(p),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
					})]
				})] }, p.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: query ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinPlus, {}),
				title: query ? "No matching places" : "No personal places yet",
				body: "Your own discoveries appear here."
			}),
			editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalPlaceEditor, {
				...editing === "new" ? {} : { place: editing },
				onClose: () => setEditing(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(deleting),
				onOpenChange: (v) => {
					if (!v && !busy) setDeleting(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete personal place?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
						"This removes ",
						deleting?.name,
						", its visit, notes and memories from this device. This cannot be undone."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							variant: "outline",
							onClick: () => setDeleting(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							variant: "destructive",
							onClick: async () => {
								if (!deleting) return;
								setBusy(true);
								try {
									const keys = journal.filter((j) => j.placeId === deleting.id).flatMap(photoKeys);
									await Promise.all(keys.map(deletePhoto));
									actions.deletePlace(deleting.id);
									setDeleting(null);
								} catch {
									toast.error("Could not delete the place photos. Try again.");
								} finally {
									setBusy(false);
								}
							},
							children: "Delete place"
						})]
					})
				] })
			})
		]
	});
}
//#endregion
export { MyPlaces as component };
