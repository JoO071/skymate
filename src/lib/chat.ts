import { skyMateCall } from "./skymate-backend.functions";
import type { SkyMateAction } from "./skymate-actions";

/** Chat threads live on the team's SkyMate API: one conversation holding user and assistant messages. */
export interface Conversation {
  id: number;
  title: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}
export interface ChatMessage {
  id: number;
  role: string;
  content: string;
  createdAtUtc: string;
  /** The API returns the rating saved on an assistant reply, or null when it has none. */
  isHelpful?: boolean | null;
}
export interface ChatTurn {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

async function run<T>(action: SkyMateAction): Promise<T> {
  const result = await skyMateCall({ data: action });
  if (!result.ok) throw new Error(result.error);
  return (result.data && result.data !== "null" ? JSON.parse(result.data) : null) as T;
}

export const listConversations = () => run<Conversation[]>({ op: "conversations" });
export const createConversation = (title?: string) =>
  run<Conversation>(title ? { op: "newConversation", title } : { op: "newConversation" });
export const deleteConversation = (id: number) => run<null>({ op: "deleteConversation", id });
export const listMessages = (id: number) => run<ChatMessage[]>({ op: "conversationMessages", id });
export const sendChatMessage = (id: number, content: string) => run<ChatTurn>({ op: "sendChatMessage", id, content });
/** Rates one assistant reply. The API answers 204, so there is no body to return. */
export const rateMessage = (id: number, messageId: number, isHelpful: boolean) =>
  run<null>({ op: "messageFeedback", id, messageId, isHelpful });

export const isAssistantMessage = (role: string) => role.toLowerCase() === "assistant";
export const conversationTitle = (conversation: Conversation) => conversation.title?.trim() || `Chat ${conversation.id}`;
