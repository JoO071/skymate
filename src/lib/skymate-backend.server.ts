import { getCookie, setCookie, deleteCookie, getRequest, setResponseHeader } from "@tanstack/react-start/server";

// The SkyMate API address. SKYMATE_API_BASE exists so a local run can point at a stand-in server.
const BASE = process.env["SKYMATE_API_BASE"] ?? "https://skymate-api.runasp.net/api/v1";
const COOKIE = "skymate_external_session";
const REFRESH = "skymate_external_refresh";
export class BackendError extends Error {}
export class BackendAuthError extends BackendError {}
export function verifyBackendRequest() {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) throw new BackendError("Request not allowed.");
  setResponseHeader("Cache-Control", "no-store");
}
/** Validation messages (400/404/409) from the SkyMate API are shown so users can fix input; auth failures and other bodies never are. */
export function problemMessage(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const p = body as { title?: unknown; detail?: unknown; errors?: unknown };
  const fields = p.errors && typeof p.errors === "object" ? Object.values(p.errors as Record<string, unknown>).flat().filter((v): v is string => typeof v === "string") : [];
  const text = [typeof p.detail === "string" ? p.detail : typeof p.title === "string" ? p.title : "", ...fields].filter(Boolean).join(" ");
  return text ? text.slice(0, 300) : null;
}
export async function backendRequest(path: string, options: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown; token?: string } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? "GET", redirect: "manual", signal: AbortSignal.timeout(60000),
    headers: { "Content-Type": "application/json", ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}) },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  const text = await response.text();
  let json: unknown = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  if (response.status === 401 || response.status === 403) {
    // The API answers a bad or unconfirmed sign-in with its own generic ProblemDetails; say that instead of blaming the session.
    const said = problemMessage(json);
    throw new BackendAuthError(said ?? "SkyMate could not sign you in. Check your email and password, or confirm your email first.");
  }
  if (!response.ok) {
    const message = [400, 404, 409, 422].includes(response.status) ? problemMessage(json) : null;
    if (!message) console.error("SkyMate backend error", response.status, path);
    throw new BackendError(message ?? "SkyMate backend could not complete this request. Please try again.");
  }
  return json;
}
export function externalToken() {
  const token = getCookie(COOKIE);
  if (!token) throw new BackendAuthError("Connect your SkyMate backend account first.");
  return token;
}
const secure = () => new URL(getRequest().url).protocol === "https:";
export function storeExternalToken(token: string, seconds: number) {
  // Lax, not Strict: a Strict cookie is withheld when someone arrives from a link in another app, which reads as "signed out".
  setCookie(COOKIE, token, { httpOnly: true, secure: secure(), sameSite: "lax", path: "/", maxAge: Math.max(1, Math.min(seconds, 3600)) });
}
/** `remember` decides whether the refresh token outlives the browser session: unticked means a session cookie. */
export function storeSession(login: { accessToken: string; expiresInSeconds: number; refreshToken?: string | null }, remember = true) {
  storeExternalToken(login.accessToken, login.expiresInSeconds);
  if (login.refreshToken) setCookie(REFRESH, login.refreshToken, { httpOnly: true, secure: secure(), sameSite: "lax", path: "/", ...(remember ? { maxAge: 60 * 60 * 24 * 14 } : {}) });
}
export function refreshTokenCookie() { return getCookie(REFRESH); }
export function clearExternalToken() { deleteCookie(COOKIE, { path: "/" }); deleteCookie(REFRESH, { path: "/" }); }
/** Runs a call with the session token, refreshing once through the rotating refresh token when it expired. */
export async function withSession<T>(run: (token: string) => Promise<T>): Promise<T> {
  const token = getCookie(COOKIE);
  if (token) { try { return await run(token); } catch (error) { if (!(error instanceof BackendAuthError) || !getCookie(REFRESH)) throw error; } }
  const refreshToken = getCookie(REFRESH);
  if (!refreshToken) throw new BackendAuthError("Connect your SkyMate backend account first.");
  const login = await backendRequest("/auth/refresh", { method: "POST", body: { refreshToken } }) as { accessToken?: string; expiresInSeconds?: number; refreshToken?: string };
  if (!login?.accessToken) throw new BackendAuthError("Your SkyMate session ended. Sign in again.");
  storeSession({ accessToken: login.accessToken, expiresInSeconds: login.expiresInSeconds ?? 900, refreshToken: login.refreshToken ?? null });
  return run(login.accessToken);
}

/** Admin sessions live in their own cookie so an admin sign-in never replaces the traveller's chat session. */
const ADMIN_COOKIE = "skymate_admin_session";
export class AdminForbiddenError extends Error {}
export class AdminAuthError extends Error {}

export function adminToken() {
  const token = getCookie(ADMIN_COOKIE);
  if (!token) throw new AdminAuthError("Sign in with an admin account first.");
  return token;
}

export function storeAdminToken(token: string, seconds: number) {
  setCookie(ADMIN_COOKIE, token, { httpOnly: true, secure: secure(), sameSite: "lax", path: "/", maxAge: Math.max(1, Math.min(seconds, 3600)) });
}

export function clearAdminToken() { deleteCookie(ADMIN_COOKIE, { path: "/" }); }

/** Admin calls answer 401 for a missing session and 403 for a session without the Admin role, and those two read very differently. */
export async function adminRequest(path: string, options: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown; token?: string } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? "GET", redirect: "manual", signal: AbortSignal.timeout(60000),
    headers: { "Content-Type": "application/json", Accept: "application/json", ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}) },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  const text = await response.text();
  let json: unknown = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = text ? { raw: text.slice(0, 2000) } : null; }
  if (response.status === 401) throw new AdminAuthError("The admin session is not valid. Sign in again.");
  if (response.status === 403) throw new AdminForbiddenError("This account is signed in but does not have the Admin role.");
  if (!response.ok) {
    const said = problemMessage(json);
    throw new BackendError(said ?? `The admin API answered ${response.status}.`);
  }
  return json;
}

/** An admin session of its own, or the traveller session already open in this browser: both are SkyMate API tokens. */
export function adminOrAppToken() {
  const admin = getCookie(ADMIN_COOKIE);
  if (admin) return admin;
  const app = getCookie(COOKIE);
  if (app) return app;
  throw new AdminAuthError("Sign in with an admin account first.");
}
