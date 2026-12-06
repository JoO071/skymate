import { skyMateCall } from "./skymate-backend.functions";

export interface SessionUser {
  id?: number;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  emailConfirmed?: boolean;
  createdAt?: string;
}
export interface SessionState { user: SessionUser | null; roles: string[]; ready: boolean }

export const EMPTY_SESSION: SessionState = { user: null, roles: [], ready: false };

let state: SessionState = EMPTY_SESSION;
const listeners = new Set<() => void>();
let probe: Promise<void> | null = null;

function emit() { listeners.forEach((listener) => listener()); }
export function subscribeSession(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function sessionState() { return state; }
export function setSession(next: { user: SessionUser | null; roles?: string[] }) {
  state = { user: next.user, roles: next.roles ?? [], ready: true };
  emit();
}
/** Asks the server who is signed in; the access token stays in an HttpOnly cookie. */
export async function refreshSession(): Promise<SessionUser | null> {
  try {
    const result = await skyMateCall({ data: { op: "session" } });
    if (result.ok && result.data && result.data !== "null") {
      const parsed = JSON.parse(result.data) as { user?: SessionUser | null; roles?: string[] };
      setSession({ user: parsed.user ?? null, roles: parsed.roles ?? [] });
    } else setSession({ user: null });
  } catch { setSession({ user: null }); }
  return state.user;
}
/** One probe per page load, shared by every component that calls useAuth. */
export function ensureSession() {
  if (state.ready || probe) return;
  probe = refreshSession().then(() => { probe = null; }, () => { probe = null; setSession({ user: null }); });
}
export async function endSession() {
  try { await skyMateCall({ data: { op: "logout" } }); } catch { /* the cookie is cleared server-side on the next call */ }
  setSession({ user: null });
}

/** The name the account itself holds, as the API returns it. Null when the account has none. */
export function accountDisplayName(user: SessionUser | null | undefined): string | null {
  if (!user) return null;
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || null;
}
