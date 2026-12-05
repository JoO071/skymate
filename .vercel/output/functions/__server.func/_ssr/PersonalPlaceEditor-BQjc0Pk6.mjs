import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { w as ClientOnly } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, i as DESTINATIONS, n as CATEGORIES } from "./data-BMezslX1.mjs";
import { n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { i as savePhoto, n as deletePhoto } from "./photos-WUG2Ghtt.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PersonalPlaceEditor-BQjc0Pk6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PersonalPlaceEditor({ onClose, place }) {
	const [name, setName] = (0, import_react.useState)(place?.name ?? "");
	const [dest, setDest] = (0, import_react.useState)(place?.destinationId ?? "udaipur");
	const [category, setCategory] = (0, import_react.useState)(place?.category ?? "experience");
	const [tips, setTips] = (0, import_react.useState)(place?.tip ?? "");
	const [lat, setLat] = (0, import_react.useState)(place?.lat ?? 24.5854);
	const [lng, setLng] = (0, import_react.useState)(place?.lng ?? 73.7125);
	const [files, setFiles] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const d = destinationById(dest);
	if (!d) return null;
	async function save() {
		if (!d) return;
		setBusy(true);
		const photos = [];
		try {
			for (const file of files) {
				const key = uid();
				await savePhoto(key, file);
				photos.push(key);
			}
			const id = place?.id ?? `personal-${uid()}`;
			actions.savePlace({
				description: "Your personal discovery",
				image: d.image,
				rating: 0,
				hours: 1,
				cost: 0,
				...place,
				id,
				name: name.trim(),
				destinationId: dest,
				category,
				lat,
				lng,
				tip: tips
			});
			if (photos.length) actions.addJournal({
				id: uid(),
				placeId: id,
				title: name.trim(),
				caption: tips,
				date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				photoKeys: photos,
				rating: 5
			});
			if (!place) actions.toggleSaved(id);
			toast.success("Personal place saved");
			onClose();
		} catch {
			await Promise.all(photos.map(deletePhoto));
			toast.error("Couldn't save this place's photos.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (v) => {
			if (!v && !busy) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90dvh] max-w-2xl overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: place ? "Edit personal place" : "Add a personal place" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Keep your own discoveries and tips." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						save();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": "Place name",
							placeholder: "Place name",
							required: true,
							value: name,
							onChange: (e) => setName(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Place city",
								value: dest,
								onChange: (e) => {
									setDest(e.target.value);
									const city = destinationById(e.target.value);
									if (city) {
										setLat(city.lat);
										setLng(city.lng);
									}
								},
								className: "h-11 rounded-md border bg-card px-2",
								children: DESTINATIONS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.id,
									children: c.name
								}, c.id))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Place category",
								value: category,
								onChange: (e) => setCategory(e.target.value),
								className: "h-11 rounded-md border bg-card px-2",
								children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.id,
									children: c.label
								}, c.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-48 overflow-hidden rounded-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientOnly, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Latitude", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Latitude",
									type: "number",
									step: "any",
									min: -90,
									max: 90,
									required: true,
									value: lat,
									onChange: (e) => setLat(Number(e.target.value))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Longitude", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": "Longitude",
									type: "number",
									step: "any",
									min: -180,
									max: 180,
									required: true,
									value: lng,
									onChange: (e) => setLng(Number(e.target.value))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							"aria-label": "Place tips",
							placeholder: "Tips and notes",
							value: tips,
							onChange: (e) => setTips(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": "Place photos",
							type: "file",
							multiple: true,
							accept: "image/*",
							onChange: (e) => setFiles(Array.from(e.target.files ?? []))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: busy || !name.trim(),
							children: busy ? "Saving…" : "Save personal place"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { PersonalPlaceEditor as t };
