import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./_ssr/button-BpVlou2Z.mjs";
import { b as Send, ct as Compass } from "./_libs/lucide-react.mjs";
import { l as createServerFn } from "./_ssr/createServerFn-DDDJMFWM.mjs";
import { n as useServerFn, t as createSsrRpc } from "./_ssr/createSsrRpc-rGeMAp8f.mjs";
import { t as requireSupabaseAuth } from "./_ssr/auth-middleware-ENITLdCW.mjs";
import { t as Route } from "./_threadId-BiD-wTg_.mjs";
import { r as listMessages } from "./_ssr/chat-threads-BMzcdepR.mjs";
import { h as stringType, m as objectType } from "./_libs/@lovable.dev/mcp-js+[...].mjs";
import { i as useQueryClient, n as useQuery } from "./_libs/tanstack__react-query.mjs";
import { t as Markdown } from "./_libs/react-markdown+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_threadId-DPmQhv5v.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Sends one message in a thread owned by the caller, saves both turns, returns the reply. */
var sendAssistantMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	threadId: stringType().uuid(),
	content: stringType().trim().min(1).max(4e3)
}).parse(d)).handler(createSsrRpc("8c90d46f19347dc6eb554371817d0ca3267967968a59b2cb5b8deda869be6bfe"));
var STARTERS = [
	"Do I need a visa for India as an Egyptian?",
	"Cheapest way from Cairo to Luxor this week?",
	"What does a tuk-tuk cost in Jaipur right now?",
	"Emergency numbers and nearest hospital in Munnar"
];
function Thread() {
	const { threadId } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadView, { threadId }, threadId);
}
function ThreadView({ threadId }) {
	const qc = useQueryClient();
	const send = useServerFn(sendAssistantMessage);
	const msgs = useQuery({
		queryKey: ["messages", threadId],
		queryFn: () => listMessages(threadId)
	});
	const [pending, setPending] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [text, setText] = (0, import_react.useState)("");
	const box = (0, import_react.useRef)(null);
	const end = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		box.current?.focus();
	}, [pending]);
	(0, import_react.useEffect)(() => {
		end.current?.scrollIntoView({ block: "end" });
	}, [msgs.data, pending]);
	const submit = async (value) => {
		const content = value.trim();
		if (!content || pending) return;
		setText("");
		setError("");
		setPending({
			id: "pending",
			role: "user",
			content,
			sources: []
		});
		try {
			await send({ data: {
				threadId,
				content
			} });
		} catch (e) {
			setError(e instanceof Error ? e.message : "Something went wrong");
			setText(content);
		} finally {
			await qc.invalidateQueries({ queryKey: ["messages", threadId] });
			await qc.invalidateQueries({ queryKey: ["threads"] });
			setPending(null);
		}
	};
	const list = [...msgs.data ?? [], ...pending ? [pending] : []];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[calc(100dvh-12rem)] min-h-[420px] flex-col rounded-3xl bg-card shadow-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-4 overflow-y-auto p-4 sm:p-6",
			"aria-live": "polite",
			children: [
				msgs.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Loading conversation…"
				}),
				msgs.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-destructive",
					children: "Couldn't load this conversation."
				}),
				msgs.data?.length === 0 && !pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2 sm:grid-cols-2",
					children: STARTERS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void submit(s),
						className: "rounded-2xl border p-3 text-left text-sm hover:bg-muted",
						children: s
					}, s))
				}),
				list.map((m) => m.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground whitespace-pre-wrap",
					children: m.content
				}, m.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[auto_minmax(0,1fr)] gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-8 w-8 place-items-center rounded-full bg-sun/20 text-sun",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-4 w-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "prose prose-sm max-w-none dark:prose-invert prose-a:text-teal [&_a]:underline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, {
							components: { a: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								...p,
								target: "_blank",
								rel: "noreferrer"
							}) },
							children: m.content
						})
					})]
				}, m.id)),
				pending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					role: "status",
					className: "flex items-center gap-2 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-4 w-4 animate-spin text-sun" }), "SkyMate AI is searching and thinking…"]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: end })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex items-end gap-2 border-t p-3",
			onSubmit: (e) => {
				e.preventDefault();
				submit(text);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				ref: box,
				"aria-label": "Message",
				rows: 1,
				value: text,
				onChange: (e) => setText(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter" && !e.shiftKey) {
						e.preventDefault();
						submit(text);
					}
				},
				placeholder: "Ask about prices, routes, visas…",
				className: "max-h-40 min-h-11 flex-1 resize-none rounded-2xl border bg-background px-4 py-2.5 text-sm"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				size: "icon",
				"aria-label": "Send",
				disabled: !text.trim() || Boolean(pending),
				className: "h-11 w-11 shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {})
			})]
		})]
	});
}
//#endregion
export { Thread as component };
