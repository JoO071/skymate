import { CHAT_BACKEND } from "./chat-backend";
import { conversationTitle, deleteConversation, isAssistantMessage, listConversations, listMessages, rateMessage, sendChatMessage } from "./chat";
import { deleteAssistantSession, isAssistantRole, listAssistantMessages, listAssistantSessions, rateAssistantMessage, sendAssistantMessage } from "./assistant-chat";

/**
 * One chat screen, two assistants. Everything the chat pages need, whichever backend the
 * CHAT_BACKEND constant selects.
 */
export interface ChatThread { id: string; title: string }
export interface ChatMessage { id: string; role: string; content: string; isHelpful?: boolean | null }

export const chatBackend = CHAT_BACKEND;
/** A new chat gets its id on the first message with the AI service; the SkyMate API needs a conversation first. */
export const chatStartsEmpty = CHAT_BACKEND === "skymatechat";

export const isAssistant = (role: string) => (CHAT_BACKEND === "skymatechat" ? isAssistantRole(role) : isAssistantMessage(role));

export async function listChats(): Promise<ChatThread[]> {
  if (CHAT_BACKEND === "skymatechat") {
    const sessions = await listAssistantSessions();
    return sessions.map((session) => ({ id: session.id, title: session.title?.trim() || "Chat" }));
  }
  const conversations = await listConversations();
  return conversations.map((conversation) => ({ id: String(conversation.id), title: conversationTitle(conversation) }));
}

export async function chatMessages(threadId: string): Promise<ChatMessage[]> {
  if (CHAT_BACKEND === "skymatechat") {
    const messages = await listAssistantMessages(threadId);
    return messages.map((message) => ({ id: message.id, role: message.role, content: message.content, isHelpful: message.isHelpful ?? null }));
  }
  const messages = await listMessages(Number(threadId));
  return messages.map((message) => ({ id: String(message.id), role: message.role, content: message.content, isHelpful: message.isHelpful ?? null }));
}

/** Sends a message and returns the thread it belongs to: the same id, or the one the service just created. */
export async function sendChat(threadId: string | null, content: string): Promise<{ id: string }> {
  if (CHAT_BACKEND === "skymatechat") {
    const turn = await sendAssistantMessage(threadId, content);
    return { id: turn.sessionId };
  }
  if (!threadId) throw new Error("Start a conversation first.");
  await sendChatMessage(Number(threadId), content);
  return { id: threadId };
}

export async function rateChat(threadId: string, messageId: string, isHelpful: boolean): Promise<void> {
  if (CHAT_BACKEND === "skymatechat") {
    await rateAssistantMessage(messageId, isHelpful);
    return;
  }
  await rateMessage(Number(threadId), Number(messageId), isHelpful);
}

export async function deleteChat(threadId: string): Promise<void> {
  if (CHAT_BACKEND === "skymatechat") {
    await deleteAssistantSession(threadId);
    return;
  }
  await deleteConversation(Number(threadId));
}
