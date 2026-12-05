import { supabase } from "@/integrations/supabase/client";

export interface ChatThread { id: string; title: string; updated_at: string }
export interface ChatMsg { id: string; role: "user" | "assistant"; content: string; sources: { title: string; url: string }[] }

export async function listThreads(): Promise<ChatThread[]> {
  const { data, error } = await supabase.from("chat_threads").select("id,title,updated_at").order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
export async function createThread(): Promise<string> {
  const { data, error } = await supabase.from("chat_threads").insert({}).select("id").single();
  if (error) throw error;
  return data.id;
}
export async function deleteThread(id: string) {
  const { error } = await supabase.from("chat_threads").delete().eq("id", id);
  if (error) throw error;
}
export async function listMessages(threadId: string): Promise<ChatMsg[]> {
  const { data, error } = await supabase.from("chat_messages").select("id,role,content,sources").eq("thread_id", threadId).order("created_at");
  if (error) throw error;
  return (data ?? []).map((m) => ({ id: m.id, role: m.role === "assistant" ? "assistant" : "user", content: m.content, sources: Array.isArray(m.sources) ? (m.sources as ChatMsg["sources"]) : [] }));
}
