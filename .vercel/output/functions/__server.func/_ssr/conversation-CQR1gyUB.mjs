import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { At as ArrowLeftRight, P as Mic, a as Volume2, q as LoaderCircle } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as RTL } from "./translator-ZAUFAae4.mjs";
import { t as LanguageSelect } from "./LanguageSelect-D41KAO63.mjs";
import { t as useTranslation } from "./useTranslation-Mt7F_4Ye.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/conversation-CQR1gyUB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Conversation() {
	const service = useTranslation();
	const [languages, setLanguages] = (0, import_react.useState)(["en", "ar"]);
	const [texts, setTexts] = (0, import_react.useState)(["Hello", ""]);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [listening, setListening] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const recognition = (0, import_react.useRef)(null);
	const active = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		active.current = true;
		return () => {
			active.current = false;
			recognition.current?.abort();
			window.speechSynthesis?.cancel();
		};
	}, []);
	function speak(text, language) {
		if (!window.speechSynthesis) {
			toast.error("Speech unavailable in this browser");
			return;
		}
		const u = new SpeechSynthesisUtterance(text);
		u.lang = language;
		window.speechSynthesis.cancel();
		window.speechSynthesis.speak(u);
	}
	async function translate(side, input = texts[side] ?? "") {
		if (!input.trim()) return;
		const from = languages[side] ?? "en", to = languages[1 - side] ?? "ar";
		setBusy(side);
		setError("");
		try {
			const result = await service.translate({
				text: input,
				from,
				to
			});
			if (!active.current) return;
			setTexts((values) => values.map((v, i) => i === 1 - side ? result.text : i === side ? input : v));
			actions.addTranslation({
				id: uid(),
				from,
				to,
				source: input,
				result: result.text,
				favorite: false,
				at: Date.now()
			});
		} catch (e) {
			if (active.current) setError(e instanceof Error ? e.message : "Translation unavailable. Please try again.");
		} finally {
			if (active.current) setBusy(null);
		}
	}
	function listen(side) {
		if (listening === side) {
			recognition.current?.abort();
			setListening(null);
			return;
		}
		recognition.current?.abort();
		const w = window;
		const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
		if (!Ctor) {
			toast.error("Voice input unavailable in this browser");
			return;
		}
		const r = new Ctor();
		recognition.current = r;
		r.lang = languages[side] ?? "en";
		r.onresult = (e) => {
			const input = e.results[0]?.[0]?.transcript;
			if (input && active.current) translate(side, input);
		};
		r.onend = () => {
			if (active.current && recognition.current === r) setListening(null);
		};
		r.onerror = () => {
			if (active.current) {
				setListening(null);
				toast.error("Microphone permission denied or voice input failed");
			}
		};
		try {
			setListening(side);
			r.start();
		} catch {
			setListening(null);
			toast.error("Voice input could not start");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Across the table",
				title: "Conversation",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "icon",
					variant: "outline",
					title: "Swap sides",
					"aria-label": "Swap conversation sides",
					disabled: busy !== null || listening !== null,
					onClick: () => {
						setLanguages([...languages].reverse());
						setTexts([...texts].reverse());
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					"aria-pressed": !service.offline,
					variant: !service.offline ? "default" : "outline",
					disabled: busy !== null,
					onClick: () => service.setOffline(false),
					children: "Online"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					"aria-pressed": service.offline,
					variant: service.offline ? "default" : "outline",
					disabled: busy !== null,
					onClick: () => service.setOffline(true),
					children: "Offline phrases"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [service.offline ? "Built-in travel phrases only. Text stays on this device." : "Text is sent to the online translation service (Google Translate) when you translate. Voice input depends on your browser.", service.mode && ` Last result: ${service.mode === "live" ? "Online" : "Offline phrase"}.`]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-6 md:grid-cols-2",
				children: [0, 1].map((side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-4 border-t pt-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSelect, {
							label: side === 0 ? "Your language" : "Their language",
							value: languages[side] ?? "en",
							onChange: (language) => {
								setLanguages((v) => v.map((l, i) => i === side ? language : l));
								setTexts(["", ""]);
								setError("");
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							"aria-label": side === 0 ? "Your words" : "Their words",
							dir: RTL.has(languages[side] ?? "") ? "rtl" : "ltr",
							value: texts[side] ?? "",
							maxLength: 500,
							className: "min-h-48 text-lg",
							onChange: (e) => setTexts((v) => v.map((t, i) => i === side ? e.target.value : t))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: listening === side ? "sun" : "outline",
									"aria-label": side === 0 ? "Your microphone" : "Their microphone",
									"aria-pressed": listening === side,
									disabled: busy !== null,
									onClick: () => listen(side),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "outline",
									"aria-label": side === 0 ? "Speak your words" : "Speak their words",
									disabled: !texts[side],
									onClick: () => speak(texts[side] ?? "", languages[side] ?? "en"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									disabled: busy !== null || listening !== null || !texts[side]?.trim(),
									onClick: () => void translate(side),
									children: [
										busy === side && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }),
										"Translate ",
										side === 0 ? "→" : "←"
									]
								})
							]
						})
					]
				}, side))
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: error
			})
		]
	});
}
//#endregion
export { Conversation as component };
