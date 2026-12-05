import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { l as PLACES } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { d as Trash2 } from "../_libs/lucide-react.mjs";
import { i as savePhoto, n as deletePhoto } from "./photos-WUG2Ghtt.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { n as photoKeys } from "./analytics-zm11Q_DU.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/JournalEditor-DzUbjECi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function JournalEditor({ entry, initialPlace, onClose }) {
	const custom = useApp((s) => s.customPlaces);
	const [title, setTitle] = (0, import_react.useState)(entry?.title ?? "");
	const [notes, setNotes] = (0, import_react.useState)(entry?.caption ?? "");
	const [date, setDate] = (0, import_react.useState)(entry?.date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [rating, setRating] = (0, import_react.useState)(entry?.rating ?? 5);
	const [place, setPlace] = (0, import_react.useState)(entry?.placeId ?? initialPlace ?? "");
	const [kept, setKept] = (0, import_react.useState)(entry ? photoKeys(entry) : []);
	const [files, setFiles] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save() {
		setBusy(true);
		const added = [];
		try {
			for (const file of files) {
				const key = uid();
				await savePhoto(key, file);
				added.push(key);
			}
			actions.saveJournal({
				id: entry?.id ?? uid(),
				title: title.trim() || "Travel memory",
				caption: notes.trim(),
				date,
				rating,
				photoKeys: [...kept, ...added],
				...place ? { placeId: place } : {}
			});
			if (entry) await Promise.all(photoKeys(entry).filter((key) => !kept.includes(key)).map(deletePhoto));
			toast.success("Memory saved");
			onClose();
		} catch {
			await Promise.all(added.map(deletePhoto));
			toast.error("Couldn't save photos. Try smaller images or check browser storage.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (open) => {
			if (!open && !busy) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90dvh] max-w-2xl overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: entry ? "Edit memory" : "New memory" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Private on this device." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-4",
					onSubmit: (e) => {
						e.preventDefault();
						save();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Memory title",
								value: title,
								onChange: (e) => setTitle(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Memory date",
									type: "date",
									required: true,
									value: date,
									onChange: (e) => setDate(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Rating", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Memory rating",
									className: "h-10 w-full rounded-md border bg-card px-3",
									value: rating,
									onChange: (e) => setRating(Number(e.target.value)),
									children: [
										1,
										2,
										3,
										4,
										5
									].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: r,
										children: [r, " stars"]
									}, r))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Memory place",
							value: place,
							onChange: (e) => setPlace(e.target.value),
							className: "h-11 w-full rounded-md border bg-card px-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "No place"
							}), [...PLACES, ...custom].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: p.id,
								children: p.name
							}, p.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Notes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								"aria-label": "Memory notes",
								value: notes,
								onChange: (e) => setNotes(e.target.value)
							})]
						}),
						kept.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2",
							children: kept.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-square",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
									photoKey: key,
									alt: title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "glass",
									size: "icon",
									className: "absolute right-1 top-1",
									"aria-label": "Remove photo",
									onClick: () => setKept(kept.filter((k) => k !== key)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})]
							}, key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Photos", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Memory photos",
								type: "file",
								accept: "image/*",
								multiple: true,
								onChange: (e) => setFiles(Array.from(e.target.files ?? []))
							})]
						}),
						files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [files.length, " new photos selected"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							type: "submit",
							children: busy ? "Saving…" : "Save memory"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { JournalEditor as t };
