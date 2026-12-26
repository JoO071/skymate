import { createHmac, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, getRequest, setCookie } from "@tanstack/react-start/server";

/**
 * Calls to the AI team's assistant service at skymatechat.runasp.net.
 *
 * That service has no accounts of its own: every visitor shares one list of conversations. So the
 * site keeps its own record of which conversation ids belong to the signed-in account, in a signed
 * HttpOnly cookie, and only shows those. This is isolation inside our interface; it is not access
 * control on the service itself, which has none.
 */
// SKYMATE_CHAT_BASE exists for the same reason as SKYMATE_API_BASE: a local run can point at a stand-in.
const CHAT_BASE = process.env["SKYMATE_CHAT_BASE"] ?? "https://skymatechat.runasp.net/api/assistant";
const OWNED_COOKIE = "skymate_chat_sessions";
const OWNED_LIMIT = 50;
const OWNED_DAYS = 30;

/** Signs the ownership cookie. Set SKYMATE_CHAT_COOKIE_SECRET to rotate it; the constant is the fallback. */
const SECRET = process.env["SKYMATE_CHAT_COOKIE_SECRET"] ?? "skymate-chat-ownership-v1";

export class ChatServiceError extends Error {}

export type OwnedChats = { userId: number; sessions: string[] };

export async function chatRequest<T>(path: string, options: { method?: "GET" | "POST" | "DELETE"; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`${CHAT_BASE}${path}`, {
    method: options.method ?? "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(60000),
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  const text = await response.text();
  let json: unknown = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  if (!response.ok) {
    console.error("SkyMate AI service error", response.status, path);
    throw new ChatServiceError("The SkyMate AI service could not answer. Please try again.");
  }
  return json as T;
}

const secure = () => new URL(getRequest().url).protocol === "https:";
const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("base64url");

export function readOwned(): OwnedChats | null {
  const raw = getCookie(OWNED_COOKIE);
  if (!raw) return null;
  const [payload, mac] = raw.split(".");
  if (!payload || !mac) return null;
  const expected = sign(payload);
  if (expected.length !== mac.length) return null;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(mac))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<OwnedChats>;
    const userId = Number(parsed.userId);
    const sessions = Array.isArray(parsed.sessions) ? parsed.sessions.filter((id): id is string => typeof id === "string" && /^[A-Za-z0-9-]{1,64}$/.test(id)) : [];
    if (!Number.isInteger(userId) || userId <= 0) return null;
    return { userId, sessions: sessions.slice(0, OWNED_LIMIT) };
  } catch { return null; }
}

export function writeOwned(value: OwnedChats) {
  const payload = Buffer.from(JSON.stringify({ userId: value.userId, sessions: value.sessions.slice(0, OWNED_LIMIT) })).toString("base64url");
  setCookie(OWNED_COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, secure: secure(), sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * OWNED_DAYS });
}

export function clearOwned() { deleteCookie(OWNED_COOKIE, { path: "/" }); }

/** The conversations this account owns. A cookie belonging to a different account is ignored. */
export function ownedFor(userId: number): OwnedChats {
  const stored = readOwned();
  return stored && stored.userId === userId ? stored : { userId, sessions: [] };
}

/** Called once per page load with the account that is signed in, so a shared browser never inherits the last account's chats. */
export function reconcileOwnership(userId: number) {
  const stored = readOwned();
  if (stored && stored.userId !== userId) clearOwned();
}

export function rememberSession(userId: number, sessionId: string) {
  const owned = ownedFor(userId);
  writeOwned({ userId, sessions: [sessionId, ...owned.sessions.filter((id) => id !== sessionId)].slice(0, OWNED_LIMIT) });
}

export function forgetSession(userId: number, sessionId: string) {
  const owned = ownedFor(userId);
  writeOwned({ userId, sessions: owned.sessions.filter((id) => id !== sessionId) });
}
