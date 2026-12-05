import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ASSISTANT_SYSTEM } from "./assistant";

/** Sends one message in a thread owned by the caller, saves both turns, returns the reply. */
export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ threadId: z.string().uuid(), content: z.string().trim().min(1).max(4000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: thread, error: te } = await supabase.from("chat_threads").select("id,title").eq("id", data.threadId).eq("user_id", userId).maybeSingle();
    if (te || !thread) throw new Error("Conversation not found");
    const { error: ie } = await supabase.from("chat_messages").insert({ thread_id: thread.id, user_id: userId, role: "user", content: data.content });
    if (ie) { console.error(ie); throw new Error("Could not save your message"); }
    const { data: history, error: he } = await supabase.from("chat_messages").select("role,content").eq("thread_id", thread.id).order("created_at").limit(60);
    if (he) throw new Error("Could not load the conversation");
    const { runAiText } = await import("./ai.server");
    const reply = await runAiText(ASSISTANT_SYSTEM, (history ?? []).map((m) => ({ role: m.role === "assistant" ? "assistant" as const : "user" as const, content: m.content })), true);
    const { error: ae } = await supabase.from("chat_messages").insert({ thread_id: thread.id, user_id: userId, role: "assistant", content: reply.text, sources: reply.sources });
    if (ae) { console.error(ae); throw new Error("Could not save the reply"); }
    const title = thread.title === "New chat" ? data.content.slice(0, 60) : thread.title;
    await supabase.from("chat_threads").update({ title, updated_at: new Date().toISOString() }).eq("id", thread.id);
    return { content: reply.text, sources: reply.sources };
  });
