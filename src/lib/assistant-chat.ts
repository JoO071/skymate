import { assistantChatCall } from "./assistant-chat.functions";
import type { AssistantChatAction } from "./assistant-chat.actions";

/** Conversations on the AI team's assistant service. Ids are GUIDs, not numbers. */
export interface AssistantSession {
  id: string;
  title: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
export interface AssistantMessage {
  id: string;
  role: string;
  content: string;
  isHelpful?: boolean | null;
}

async function run<T>(action: AssistantChatAction): Promise<T> {
  const result = await assistantChatCall({ data: action });
  if (!result.ok) throw new Error(result.error);
  return (result.data && result.data !== "null" ? JSON.parse(result.data) : null) as T;
}

/** Only the conversations this account started, as the site remembers them. */
export const listAssistantSessions = () => run<AssistantSession[]>({ op: "assistantSessions" });
export const listAssistantMessages = (sessionId: string) => run<AssistantMessage[]>({ op: "assistantMessages", sessionId });
export const sendAssistantMessage = (sessionId: string | null, message: string) =>
  run<{ sessionId: string; messageId: string | null; reply: string }>({ op: "assistantSend", sessionId, message });
export const rateAssistantMessage = (messageId: string, isHelpful: boolean) =>
  run<null>({ op: "assistantFeedback", messageId, isHelpful });
export const deleteAssistantSession = (sessionId: string) => run<null>({ op: "assistantDelete", sessionId });

/** The service answers with role "model" for the assistant. */
export const isAssistantRole = (role: string) => role.toLowerCase() === "assistant" || role.toLowerCase() === "model";
