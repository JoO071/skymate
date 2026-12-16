import { createServerFn } from "@tanstack/react-start";
import { assistantChatAction } from "./assistant-chat.actions";

export type AssistantChatResult = { ok: true; data: string } | { ok: false; error: string; auth: boolean };

interface ServiceSession { id: string; title?: string | null; createdAt?: string | null; updatedAt?: string | null; tripId?: number | null }
interface ServiceMessage { id: string; role?: string | null; content?: string | null; isHelpful?: boolean | null }
interface ServiceTurn { sessionId?: string; messageId?: string; reply?: string }

/**
 * Single entry point for the AI team's assistant service. It still requires a SkyMate account:
 * the site's own session is checked first, so a signed-out visitor never reaches the service.
 */
export const assistantChatCall = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => assistantChatAction.parse(input))
  .handler(async ({ data }): Promise<AssistantChatResult> => {
    const api = await import("./skymate-backend.server");
    const chat = await import("./assistant-chat.server");
    try {
      api.verifyBackendRequest();
      const me = await api.withSession((token) => api.backendRequest("/auth/me", { token })) as { id?: number } | null;
      const userId = Number(me?.id);
      if (!Number.isInteger(userId) || userId <= 0) throw new api.BackendAuthError("Sign in to chat.");
      const owned = chat.ownedFor(userId);
      const notYours = () => new chat.ChatServiceError("That conversation is not on this account. Start a new chat.");

      if (data.op === "assistantSessions") {
        const sessions = await chat.chatRequest<ServiceSession[]>("/sessions");
        const list = Array.isArray(sessions) ? sessions.filter((session) => owned.sessions.includes(session.id)) : [];
        return { ok: true, data: JSON.stringify(list.map((session) => ({ id: session.id, title: session.title ?? null, createdAt: session.createdAt ?? null, updatedAt: session.updatedAt ?? null }))) };
      }
      if (data.op === "assistantMessages") {
        if (!owned.sessions.includes(data.sessionId)) throw notYours();
        const messages = await chat.chatRequest<ServiceMessage[]>(`/sessions/${data.sessionId}/messages`);
        const list = Array.isArray(messages) ? messages : [];
        return { ok: true, data: JSON.stringify(list.map((message) => ({ id: message.id, role: message.role ?? "model", content: message.content ?? "", isHelpful: message.isHelpful ?? null }))) };
      }
      if (data.op === "assistantSend") {
        if (data.sessionId && !owned.sessions.includes(data.sessionId)) throw notYours();
        const turn = await chat.chatRequest<ServiceTurn>("/chat", { method: "POST", body: { sessionId: data.sessionId, message: data.message, tripId: null } });
        if (!turn?.sessionId) throw new chat.ChatServiceError("The SkyMate AI service did not return an answer. Please try again.");
        chat.rememberSession(userId, turn.sessionId);
        return { ok: true, data: JSON.stringify({ sessionId: turn.sessionId, messageId: turn.messageId ?? null, reply: turn.reply ?? "" }) };
      }
      if (data.op === "assistantFeedback") {
        await chat.chatRequest(`/messages/${data.messageId}/feedback`, { method: "POST", body: { isHelpful: data.isHelpful } });
        return { ok: true, data: "null" };
      }
      if (!owned.sessions.includes(data.sessionId)) throw notYours();
      await chat.chatRequest(`/sessions/${data.sessionId}`, { method: "DELETE" });
      chat.forgetSession(userId, data.sessionId);
      return { ok: true, data: "null" };
    } catch (error) {
      const auth = error instanceof api.BackendAuthError;
      const message = error instanceof api.BackendError || error instanceof chat.ChatServiceError
        ? error.message
        : "SkyMate AI is unavailable right now. Please try again.";
      return { ok: false, error: message, auth };
    }
  });
