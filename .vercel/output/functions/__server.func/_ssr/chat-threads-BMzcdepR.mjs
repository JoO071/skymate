import { t as supabase } from "./client-B8tMqQFA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/chat-threads-BMzcdepR.js
async function listThreads() {
	const { data, error } = await supabase.from("chat_threads").select("id,title,updated_at").order("updated_at", { ascending: false });
	if (error) throw error;
	return data ?? [];
}
async function createThread() {
	const { data, error } = await supabase.from("chat_threads").insert({}).select("id").single();
	if (error) throw error;
	return data.id;
}
async function deleteThread(id) {
	const { error } = await supabase.from("chat_threads").delete().eq("id", id);
	if (error) throw error;
}
async function listMessages(threadId) {
	const { data, error } = await supabase.from("chat_messages").select("id,role,content,sources").eq("thread_id", threadId).order("created_at");
	if (error) throw error;
	return (data ?? []).map((m) => ({
		id: m.id,
		role: m.role === "assistant" ? "assistant" : "user",
		content: m.content,
		sources: Array.isArray(m.sources) ? m.sources : []
	}));
}
//#endregion
export { listThreads as i, deleteThread as n, listMessages as r, createThread as t };
