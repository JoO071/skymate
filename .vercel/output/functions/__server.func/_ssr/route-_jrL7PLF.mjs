import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { S as useParams, b as Link, g as Outlet, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as MessageSquarePlus, ct as Compass, d as Trash2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as listThreads, n as deleteThread, t as createThread } from "./chat-threads-BMzcdepR.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/route-_jrL7PLF.js
var import_jsx_runtime = require_jsx_runtime();
function AssistantLayout() {
	const { user, ready } = useAuth();
	const navigate = useNavigate();
	const qc = useQueryClient();
	const params = useParams({ strict: false });
	const threads = useQuery({
		queryKey: ["threads", user?.id],
		queryFn: listThreads,
		enabled: Boolean(user)
	});
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-6 text-muted-foreground",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg rounded-3xl bg-card p-8 text-center shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "mx-auto h-10 w-10 text-teal" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl",
				children: "Meet SkyMate AI"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted-foreground",
				children: "Sign in to chat. Your conversations are saved to your account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/auth",
					children: "Sign in"
				})
			})
		]
	});
	const startNew = async () => {
		try {
			const id = await createThread();
			await qc.invalidateQueries({ queryKey: ["threads"] });
			navigate({
				to: "/assistant/$threadId",
				params: { threadId: id }
			});
		} catch {
			toast.error("Could not start a new chat");
		}
	};
	const remove = async (id) => {
		try {
			await deleteThread(id);
			await qc.invalidateQueries({ queryKey: ["threads"] });
			if (params.threadId === id) navigate({ to: "/assistant" });
		} catch {
			toast.error("Could not delete the chat");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "rounded-3xl bg-card p-3 shadow-soft",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				className: "w-full",
				onClick: () => void startNew(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {}), "New chat"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Conversations",
				className: "mt-3 max-h-[30vh] space-y-1 overflow-y-auto md:max-h-[70vh]",
				children: [
					threads.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-2 text-sm text-muted-foreground",
						children: "Loading…"
					}),
					threads.data?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-2 text-sm text-muted-foreground",
						children: "No chats yet."
					}),
					threads.data?.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-xl ${params.threadId === t.id ? "bg-secondary" : "hover:bg-muted"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/assistant/$threadId",
							params: { threadId: t.id },
							className: "truncate px-3 py-2 text-sm",
							children: t.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Delete ${t.title}`,
							onClick: () => void remove(t.id),
							className: "grid h-9 w-9 place-items-center text-muted-foreground hover:text-destructive",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})]
					}, t.id))
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "min-w-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
		})]
	});
}
//#endregion
export { AssistantLayout as component };
