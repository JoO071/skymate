import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-ENITLdCW.mjs";
import { h as stringType, m as objectType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant.functions-DW6rsNoE.js
var ASSISTANT_SYSTEM = `You are "SkyMate AI", a warm, practical travel companion inside SkyMate. Help with anything a traveller needs: itineraries, current prices, visas, transport, weather, safety, scams, etiquette, phrases, food, packing, emergencies and bookings. Search the web for anything current (prices, schedules, opening hours, rules, news) and cite sources as markdown links. Give real booking/map links when useful (Google Maps, official sites, Booking.com, Skyscanner, 12Go, IRCTC, Uber/Careem). Reply in the user's language. Be concise and use markdown lists.`;
/** Sends one message in a thread owned by the caller, saves both turns, returns the reply. */
var sendAssistantMessage_createServerFn_handler = createServerRpc({
	id: "8c90d46f19347dc6eb554371817d0ca3267967968a59b2cb5b8deda869be6bfe",
	name: "sendAssistantMessage",
	filename: "src/lib/assistant.functions.ts"
}, (opts) => sendAssistantMessage.__executeServer(opts));
var sendAssistantMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	threadId: stringType().uuid(),
	content: stringType().trim().min(1).max(4e3)
}).parse(d)).handler(sendAssistantMessage_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const { data: thread, error: te } = await supabase.from("chat_threads").select("id,title").eq("id", data.threadId).eq("user_id", userId).maybeSingle();
	if (te || !thread) throw new Error("Conversation not found");
	const { error: ie } = await supabase.from("chat_messages").insert({
		thread_id: thread.id,
		user_id: userId,
		role: "user",
		content: data.content
	});
	if (ie) {
		console.error(ie);
		throw new Error("Could not save your message");
	}
	const { data: history, error: he } = await supabase.from("chat_messages").select("role,content").eq("thread_id", thread.id).order("created_at").limit(60);
	if (he) throw new Error("Could not load the conversation");
	const { runAiText } = await import("./ai.server-C-uSAqje.mjs");
	const reply = await runAiText(ASSISTANT_SYSTEM, (history ?? []).map((m) => ({
		role: m.role === "assistant" ? "assistant" : "user",
		content: m.content
	})), true);
	const { error: ae } = await supabase.from("chat_messages").insert({
		thread_id: thread.id,
		user_id: userId,
		role: "assistant",
		content: reply.text,
		sources: reply.sources
	});
	if (ae) {
		console.error(ae);
		throw new Error("Could not save the reply");
	}
	const title = thread.title === "New chat" ? data.content.slice(0, 60) : thread.title;
	await supabase.from("chat_threads").update({
		title,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", thread.id);
	return {
		content: reply.text,
		sources: reply.sources
	};
});
//#endregion
export { sendAssistantMessage_createServerFn_handler };
