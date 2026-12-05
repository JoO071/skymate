import { request } from "./http";

/** Who wrote a message. The API serialises the enum as these strings. */
export type ConversationRole = "User" | "Assistant";

export interface Conversation {
  id: number;
  title: string | null;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export interface ConversationMessage {
  id: number;
  role: ConversationRole;
  content: string;
  createdAtUtc: string;
}

/** One question and its answer, both already saved by the server. */
export interface ConversationTurn {
  userMessage: ConversationMessage;
  assistantMessage: ConversationMessage;
}

/** GET /conversations */
export const listConversations = () => request<Conversation[]>("/conversations");

/** POST /conversations */
export const createConversation = (title?: string) =>
  request<Conversation>("/conversations", { method: "POST", body: { title: title ?? null } });

/** GET /conversations/{id} */
export const getConversation = (id: number) => request<Conversation>(`/conversations/${id}`);

/** GET /conversations/{id}/messages */
export const listMessages = (id: number) => request<ConversationMessage[]>(`/conversations/${id}/messages`);

/** POST /conversations/{id}/messages: the server asks the model and saves both messages. */
export const sendMessage = (id: number, content: string, tripId?: number) =>
  request<ConversationTurn>(`/conversations/${id}/messages`, { method: "POST", body: { content, tripId: tripId ?? null } });

/** DELETE /conversations/{id} */
export const deleteConversation = (id: number) => request<void>(`/conversations/${id}`, { method: "DELETE" });
