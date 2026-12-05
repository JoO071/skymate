import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useApp, n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { l as AnimatePresence, s as motion } from "../_libs/framer-motion+[...].mjs";
import { At as ArrowLeftRight, I as MessageCircle, P as Mic, St as BookOpen, a as Volume2, d as Trash2, h as Star, pt as CircleAlert, q as LoaderCircle, st as Copy } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as languageName, n as PHRASE_SUGGESTIONS, r as RTL, t as LANGUAGES } from "./translator-ZAUFAae4.mjs";
import { t as useTranslation } from "./useTranslation-Mt7F_4Ye.mjs";
import { i as PopoverTrigger$1, n as PopoverContent$1, r as PopoverPortal, t as Popover$1 } from "../_libs/radix-ui__react-popover.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/translator-CImS7-rG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Popover = Popover$1;
var PopoverTrigger = PopoverTrigger$1;
var PopoverContent = import_react.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent$1, {
	ref,
	align,
	sideOffset,
	className: cn("z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-popover-content-transform-origin)", className),
	...props
}) }));
PopoverContent.displayName = PopoverContent$1.displayName;
function LangPicker({ value, onChange, label }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const list = (0, import_react.useMemo)(() => (label === "From" ? [{
		code: "auto",
		name: "Detect language"
	}, ...LANGUAGES] : LANGUAGES).filter((l) => l.name.toLowerCase().includes(q.toLowerCase())), [q, label]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				"aria-label": `${label}: ${languageName(value)}`,
				className: "min-w-36 justify-between",
				children: languageName(value)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			className: "w-72 rounded-2xl p-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				autoFocus: true,
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: `Search ${LANGUAGES.length} languages`,
				"aria-label": "Search languages",
				className: "mb-2 h-10 rounded-full"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "max-h-64 overflow-y-auto",
				role: "listbox",
				"aria-label": label,
				children: [list.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					role: "option",
					"aria-selected": l.code === value,
					onClick: () => {
						onChange(l.code);
						setOpen(false);
						setQ("");
					},
					className: cn("flex h-10 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-muted", l.code === value && "bg-secondary font-semibold"),
					children: l.name
				}) }, l.code)), list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "p-3 text-sm text-muted-foreground",
					children: "No language found"
				})]
			})]
		})]
	});
}
function Translator() {
	const service = useTranslation();
	const history = useApp((s) => s.translations);
	const [from, setFrom] = (0, import_react.useState)("ar");
	const [to, setTo] = (0, import_react.useState)("en");
	const [text, setText] = (0, import_react.useState)("مرحبا");
	const [result, setResult] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)("");
	const [listening, setListening] = (0, import_react.useState)(false);
	const [historyQuery, setHistoryQuery] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("history");
	async function run() {
		if (!text.trim()) return;
		setStatus("loading");
		setError("");
		try {
			const r = await service.translate({
				text,
				from,
				to
			});
			setResult(r.text);
			setStatus("idle");
			actions.addTranslation({
				id: uid(),
				from,
				to,
				source: text.trim(),
				result: r.text,
				favorite: false,
				at: Date.now()
			});
		} catch (e) {
			setResult("");
			setError(e instanceof Error ? e.message : "Translation unavailable. Please try again.");
			setStatus("error");
		}
	}
	function speak(t, lang) {
		if (!("speechSynthesis" in window)) {
			toast.error("Speech isn't supported in this browser.");
			return;
		}
		const u = new SpeechSynthesisUtterance(t);
		u.lang = lang;
		window.speechSynthesis.cancel();
		window.speechSynthesis.speak(u);
	}
	function listen() {
		const W = window;
		const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
		if (!Ctor) {
			toast.error("Voice input isn't available in this browser.");
			return;
		}
		const r = new Ctor();
		r.lang = from;
		setListening(true);
		r.onresult = (e) => setText(e.results[0]?.[0]?.transcript ?? "");
		r.onend = () => setListening(false);
		r.onerror = () => {
			setListening(false);
			toast.error("Voice input failed or microphone permission was denied.");
		};
		try {
			r.start();
		} catch {
			setListening(false);
			toast.error("Voice input could not start.");
		}
	}
	const shown = history.filter((h) => (tab !== "favorites" || h.favorite) && `${h.source} ${h.result} ${languageName(h.from)} ${languageName(h.to)}`.toLowerCase().includes(historyQuery.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Speak local",
				title: "Translator"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Translation tools",
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/phrasebook",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {}), "My phrasebook"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/conversation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {}), "Conversation"]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				role: "group",
				"aria-label": "Translation mode",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: !service.offline ? "default" : "outline",
					"aria-pressed": !service.offline,
					disabled: status === "loading",
					onClick: () => {
						service.setOffline(false);
						setResult("");
					},
					children: "Online"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: service.offline ? "default" : "outline",
					"aria-pressed": service.offline,
					disabled: status === "loading",
					onClick: () => {
						service.setOffline(true);
						setResult("");
					},
					children: "Offline phrases"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: service.offline ? "Built-in travel phrases only. Text stays on this device." : "Text is sent to the online translation service (Google Translate) when you select Translate. Saved translations stay on this device."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-card p-4 shadow-soft sm:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangPicker, {
								label: "From",
								value: from,
								onChange: (lang) => {
									setFrom(lang);
									setResult("");
									setStatus("idle");
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								whileTap: { rotate: 180 },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Swap languages",
									disabled: status === "loading" || from === "auto",
									onClick: () => {
										setFrom(to);
										setTo(from);
										if (result) {
											setText(result);
											setResult(text);
										}
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangPicker, {
								label: "To",
								value: to,
								onChange: (lang) => {
									setTo(lang);
									setResult("");
									setStatus("idle");
								}
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							dir: RTL.has(from) ? "rtl" : "ltr",
							value: text,
							onChange: (e) => setText(e.target.value),
							"aria-label": "Text to translate",
							maxLength: 500,
							className: "min-h-36 rounded-2xl text-lg",
							onKeyDown: (e) => {
								if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: listening ? "sun" : "ghost",
									"aria-label": listening ? "Listening" : "Voice input",
									"aria-pressed": listening,
									onClick: listen,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Listen to source",
									onClick: () => speak(text, from),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-auto text-xs text-muted-foreground",
									children: [text.length, "/500"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => void run(),
									disabled: !text.trim() || status === "loading",
									children: [status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), "Translate"]
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-h-36 flex-col rounded-2xl bg-secondary p-4",
							"aria-live": "polite",
							children: [status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								role: "alert",
								className: "flex items-center gap-2 text-destructive",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4" }), error]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								dir: RTL.has(to) ? "rtl" : "ltr",
								className: cn("flex-1 text-lg text-secondary-foreground", !result && "opacity-60"),
								children: status === "loading" ? "Translating…" : result || "Translation appears here"
							}), result && status === "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mr-auto self-center text-xs text-muted-foreground",
										children: service.mode === "live" ? "Online" : "Offline phrase"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": "Copy translation",
										onClick: () => {
											if (!navigator.clipboard) {
												toast.error("Copy is unavailable in this browser.");
												return;
											}
											navigator.clipboard.writeText(result).then(() => toast.success("Copied")).catch(() => toast.error("Copy permission was denied."));
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": "Listen to translation",
										onClick: () => speak(result, to),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": "Save to phrasebook",
										title: "Save to phrasebook",
										onClick: () => {
											actions.savePhrase({
												id: uid(),
												original: text.trim(),
												translated: result,
												category: "Travel",
												language: to
											});
											toast.success("Saved to phrasebook");
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {})
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: PHRASE_SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setFrom("en");
								setText(s);
							},
							className: "h-9 rounded-full bg-muted px-3 text-xs font-medium hover:bg-secondary",
							children: s
						}, s))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center gap-2",
					children: [["history", "favorites"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						"aria-pressed": tab === t,
						onClick: () => setTab(t),
						className: cn("h-10 rounded-full px-4 text-sm font-medium capitalize", tab === t ? "bg-primary text-primary-foreground" : "bg-card shadow-soft"),
						children: t
					}, t)), history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						className: "ml-auto",
						onClick: () => actions.clearTranslations(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Clear history"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					"aria-label": "Search translation history",
					value: historyQuery,
					onChange: (e) => setHistoryQuery(e.target.value),
					placeholder: "Search translations…",
					className: "mb-3"
				}),
				shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground",
					children: tab === "favorites" ? "Star a translation to keep it here." : "Your translations will appear here."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
						initial: false,
						children: shown.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.li, {
							layout: true,
							initial: {
								opacity: 0,
								y: -6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							exit: { opacity: 0 },
							className: "flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "min-w-0 flex-1 text-left",
								onClick: () => {
									setFrom(h.from);
									setTo(h.to);
									setText(h.source);
									setResult(h.result);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											languageName(h.from),
											" → ",
											languageName(h.to)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate",
										children: h.source
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-semibold text-primary",
										children: h.result
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								"aria-label": h.favorite ? "Remove favorite" : "Add favorite",
								"aria-pressed": h.favorite,
								onClick: () => actions.toggleFavTranslation(h.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: cn(h.favorite && "fill-sun text-sun") })
							})]
						}, h.id))
					})
				})
			] })
		]
	});
}
//#endregion
export { Translator as component };
