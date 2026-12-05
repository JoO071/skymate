import { z } from "zod";

const email = z.string().trim().email().max(256);
const pwd = z.string().min(1).max(1024);
const id = z.number().int().positive();
const text = (max: number) => z.string().trim().min(1).max(max);
/** Every SkyMate API operation the web app may call, validated before it reaches the server. */
export const skyMateAction = z.discriminatedUnion("op", [
  z.object({ op: z.literal("register"), firstName: text(100), lastName: text(100), email, password: pwd, confirmPassword: pwd }),
  z.object({ op: z.literal("login"), email, password: pwd }),
  z.object({ op: z.literal("confirmEmail"), email, token: text(2048) }),
  z.object({ op: z.literal("resendConfirmation"), email }),
  z.object({ op: z.literal("forgotPassword"), email }),
  z.object({ op: z.literal("resetPassword"), email, token: text(2048), newPassword: pwd, confirmPassword: pwd }),
  z.object({ op: z.literal("confirmEmailChange"), userId: id, newEmail: email, token: text(2048) }),
  z.object({ op: z.literal("load") }),
  z.object({ op: z.literal("logout") }),
  z.object({ op: z.literal("logoutAll") }),
  z.object({ op: z.literal("changePassword"), currentPassword: pwd, newPassword: pwd, confirmPassword: pwd }),
  z.object({ op: z.literal("changeEmail"), newEmail: email, currentPassword: pwd }),
  z.object({ op: z.literal("deleteAccount"), password: pwd }),
  z.object({ op: z.literal("updateProfile"), firstName: text(100), lastName: text(100) }),
  z.object({ op: z.literal("setPhone"), phoneNumber: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, "Use international format, e.g. +201001234567") }),
  z.object({ op: z.literal("removePhone") }),
  z.object({ op: z.literal("savePreference"), id: id.optional(), type: text(100), interest: text(200), pace: text(50) }),
  z.object({ op: z.literal("deletePreference"), id }),
  z.object({ op: z.literal("trip"), id }),
  z.object({ op: z.literal("messages"), id }),
  z.object({ op: z.literal("createConversation"), title: z.string().trim().max(200).optional(), tripId: id.optional() }),
  z.object({ op: z.literal("sendMessage"), id, content: text(4000) }),
  z.object({ op: z.literal("deleteConversation"), id }),
  z.object({ op: z.literal("feedback"), id, messageId: id, isHelpful: z.boolean() }),
  z.object({ op: z.literal("kbList") }),
  z.object({ op: z.literal("kbSave"), id: id.optional(), title: text(200), content: text(20000), isActive: z.boolean() }),
  z.object({ op: z.literal("kbDelete"), id }),
  z.object({ op: z.literal("kbSeed") }),
  z.object({ op: z.literal("exportTraining") }),
]);
export type SkyMateAction = z.infer<typeof skyMateAction>;
type Route = { path: string; method: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown; auth: boolean };
/** Pure mapping from an action to the documented SkyMate REST call. */
export function routeFor(a: SkyMateAction): Route {
  const { op, ...rest } = a as SkyMateAction & Record<string, unknown>;
  const open = (path: string, body: unknown = rest): Route => ({ path, method: "POST", body, auth: false });
  switch (a.op) {
    case "register": return open("/auth/register");
    case "login": return open("/auth/login");
    case "confirmEmail": return open("/auth/confirm-email");
    case "resendConfirmation": return open("/auth/resend-confirmation");
    case "forgotPassword": return open("/auth/forgot-password");
    case "resetPassword": return open("/auth/reset-password");
    case "confirmEmailChange": return open("/auth/confirm-email-change");
    case "load": return { path: "/users/me", method: "GET", auth: true };
    case "logout": return { path: "/auth/logout", method: "POST", auth: true };
    case "logoutAll": return { path: "/auth/logout-all", method: "POST", auth: true };
    case "changePassword": return { path: "/auth/change-password", method: "POST", body: rest, auth: true };
    case "changeEmail": return { path: "/auth/email", method: "PUT", body: rest, auth: true };
    case "deleteAccount": return { path: "/auth/account", method: "DELETE", body: rest, auth: true };
    case "updateProfile": return { path: "/users/me", method: "PUT", body: rest, auth: true };
    case "setPhone": return { path: "/users/me/phone-number", method: "PUT", body: rest, auth: true };
    case "removePhone": return { path: "/users/me/phone-number", method: "DELETE", auth: true };
    case "savePreference": return a.id ? { path: `/users/me/preferences/${a.id}`, method: "PUT", body: { type: a.type, interest: a.interest, pace: a.pace }, auth: true } : { path: "/users/me/preferences", method: "POST", body: { type: a.type, interest: a.interest, pace: a.pace }, auth: true };
    case "deletePreference": return { path: `/users/me/preferences/${a.id}`, method: "DELETE", auth: true };
    case "trip": return { path: `/trips/${a.id}`, method: "GET", auth: true };
    case "messages": return { path: `/conversations/${a.id}/messages`, method: "GET", auth: true };
    case "createConversation": return { path: "/conversations", method: "POST", body: { title: a.title || "SkyMate web chat", ...(a.tripId ? { tripId: a.tripId } : {}) }, auth: true };
    case "sendMessage": return { path: `/conversations/${a.id}/messages`, method: "POST", body: { content: a.content }, auth: true };
    case "deleteConversation": return { path: `/conversations/${a.id}`, method: "DELETE", auth: true };
    case "feedback": return { path: `/conversations/${a.id}/messages/${a.messageId}/feedback`, method: "POST", body: { isHelpful: a.isHelpful }, auth: true };
    case "kbList": return { path: "/admin/assistant/knowledge-base", method: "GET", auth: true };
    case "kbSave": return a.id ? { path: `/admin/assistant/knowledge-base/${a.id}`, method: "PUT", body: { title: a.title, content: a.content, isActive: a.isActive }, auth: true } : { path: "/admin/assistant/knowledge-base", method: "POST", body: { title: a.title, content: a.content, isActive: a.isActive }, auth: true };
    case "kbDelete": return { path: `/admin/assistant/knowledge-base/${a.id}`, method: "DELETE", auth: true };
    case "kbSeed": return { path: "/admin/assistant/knowledge-base/seed-defaults", method: "POST", auth: true };
    case "exportTraining": return { path: "/admin/assistant/training-data/export", method: "GET", auth: true };
  }
}
