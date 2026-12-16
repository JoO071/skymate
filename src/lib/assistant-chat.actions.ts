import { z } from "zod";

/** Session and message ids on the AI team's service are GUIDs; anything else is not one of ours. */
const serviceId = z.string().trim().regex(/^[A-Za-z0-9-]{1,64}$/, "Not a SkyMate AI id");

/**
 * Every call the web app may make to the AI team's assistant service at skymatechat.runasp.net.
 * Validated before it reaches the server, exactly like the SkyMate API operations.
 */
export const assistantChatAction = z.discriminatedUnion("op", [
  z.object({ op: z.literal("assistantSessions") }),
  z.object({ op: z.literal("assistantMessages"), sessionId: serviceId }),
  z.object({ op: z.literal("assistantSend"), sessionId: serviceId.nullable(), message: z.string().trim().min(1).max(1000) }),
  z.object({ op: z.literal("assistantFeedback"), messageId: serviceId, isHelpful: z.boolean() }),
  z.object({ op: z.literal("assistantDelete"), sessionId: serviceId }),
]);

export type AssistantChatAction = z.infer<typeof assistantChatAction>;

export type AssistantRoute = { path: string; method: "GET" | "POST" | "DELETE"; body?: unknown };

/** Pure mapping from an action to the AI service's own endpoint. */
export function assistantRouteFor(a: AssistantChatAction): AssistantRoute {
  switch (a.op) {
    case "assistantSessions": return { path: "/sessions", method: "GET" };
    case "assistantMessages": return { path: `/sessions/${a.sessionId}/messages`, method: "GET" };
    case "assistantSend": return { path: "/chat", method: "POST", body: { sessionId: a.sessionId, message: a.message, tripId: null } };
    case "assistantFeedback": return { path: `/messages/${a.messageId}/feedback`, method: "POST", body: { isHelpful: a.isHelpful } };
    case "assistantDelete": return { path: `/sessions/${a.sessionId}`, method: "DELETE" };
  }
}
