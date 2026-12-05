import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { a as validPhrase, i as useApp, n as actions, r as uid, t as PHRASE_CATEGORIES } from "./store-Chb6tScu.mjs";
import { D as Pencil, St as BookOpen, a as Volume2, d as Trash2, st as Copy, w as Plus } from "../_libs/lucide-react.mjs";
import { i as EmptyState, o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as languageName, r as RTL } from "./translator-ZAUFAae4.mjs";
import { t as LanguageSelect } from "./LanguageSelect-D41KAO63.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/phrasebook-DLq3N_-7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Phrasebook() {
	const phrases = useApp((s) => s.phrases);
	const [category, setCategory] = (0, import_react.useState)("All");
	const [query, setQuery] = (0, import_react.useState)("");
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => () => window.speechSynthesis?.cancel(), []);
	const shown = (phrases ?? []).filter((p) => (category === "All" || category === p.category) && `${p.original} ${p.translated}`.toLowerCase().includes(query.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "My phrasebook",
				eyebrow: "Words worth keeping",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setDraft({
						id: uid(),
						original: "",
						translated: "",
						category: "Travel",
						language: "en"
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add phrase"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: ["All", ...PHRASE_CATEGORIES].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: category === c ? "default" : "outline",
					"aria-pressed": category === c,
					onClick: () => setCategory(c),
					children: c
				}, c))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Search phrases",
				placeholder: "Search phrases…",
				value: query,
				onChange: (e) => setQuery(e.target.value)
			}),
			shown.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3 sm:grid-cols-2",
				children: shown.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-lg border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-teal",
							children: [
								p.category,
								" · ",
								languageName(p.language)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2 break-words font-sans text-base font-semibold",
							children: p.original
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							dir: RTL.has(p.language) ? "rtl" : "ltr",
							className: "mt-2 break-words text-muted-foreground",
							children: p.translated
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": `Copy ${p.original}`,
									title: "Copy translation",
									onClick: () => {
										navigator.clipboard?.writeText(p.translated).then(() => toast.success("Copied")).catch(() => toast.error("Copy unavailable"));
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": `Speak ${p.original}`,
									title: "Speak translation",
									onClick: () => {
										if (!window.speechSynthesis) {
											toast.error("Speech unavailable in this browser");
											return;
										}
										const u = new SpeechSynthesisUtterance(p.translated);
										u.lang = p.language;
										window.speechSynthesis.cancel();
										window.speechSynthesis.speak(u);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": `Edit ${p.original}`,
									title: "Edit phrase",
									onClick: () => setDraft({ ...p }),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": `Delete ${p.original}`,
									title: "Delete phrase",
									onClick: () => setDeleting(p),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})
							]
						})
					]
				}, p.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {}),
				title: "No phrases here yet",
				body: "Your personal phrasebook is empty."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(draft),
				onOpenChange: (v) => {
					if (!v) setDraft(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90dvh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: (phrases ?? []).some((p) => p.id === draft?.id) ? "Edit phrase" : "Add phrase" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Your own phrase and translation." }),
						draft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "space-y-4",
							onSubmit: (e) => {
								e.preventDefault();
								if (!validPhrase(draft)) return;
								actions.savePhrase(draft);
								setDraft(null);
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-semibold",
									children: ["Original text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										"aria-label": "Original text",
										required: true,
										value: draft.original,
										onChange: (e) => setDraft({
											...draft,
											original: e.target.value
										}),
										className: "mt-2"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-semibold",
									children: ["Translated text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										"aria-label": "Translated text",
										required: true,
										dir: RTL.has(draft.language) ? "rtl" : "ltr",
										value: draft.translated,
										onChange: (e) => setDraft({
											...draft,
											translated: e.target.value
										}),
										className: "mt-2"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-sm font-semibold",
										children: ["Category", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": "Phrase category",
											value: draft.category,
											onChange: (e) => setDraft({
												...draft,
												category: e.target.value
											}),
											className: "mt-2 h-11 w-full rounded-lg border bg-card px-2",
											children: PHRASE_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSelect, {
										label: "Translation language",
										value: draft.language,
										onChange: (language) => setDraft({
											...draft,
											language
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									disabled: !validPhrase(draft),
									children: "Save phrase"
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(deleting),
				onOpenChange: (v) => {
					if (!v) setDeleting(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete phrase?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: deleting?.original }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setDeleting(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "destructive",
							onClick: () => {
								if (deleting) actions.deletePhrase(deleting.id);
								setDeleting(null);
							},
							children: "Delete phrase"
						})]
					})
				] })
			})
		]
	});
}
//#endregion
export { Phrasebook as component };
