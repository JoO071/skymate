import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";
export default defineTool({
  name: "list_my_conversations", title: "List my travel conversations",
  description: "List up to 20 of the OAuth caller's travel assistant conversations, using existing account permissions.",
  inputSchema: {}, annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_args, ctx) => {
    const client = supabaseForUser(ctx);
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("Sign in to list your conversations.");
    const { data, error } = await client.from("chat_threads").select("id,title,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(20);
    if (error) throw new ToolError("Could not load your conversations. Please reconnect and try again.");
    return { content: [{ type: "text", text: data?.map(t => `${t.id}: ${t.title} (${t.updated_at})`).join("\n") || "No saved conversations." }] };
  },
});
