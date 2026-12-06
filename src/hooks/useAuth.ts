import { useEffect, useSyncExternalStore } from "react";
import { EMPTY_SESSION, ensureSession, refreshSession, sessionState, subscribeSession, type SessionUser } from "@/lib/session";

/** Current SkyMate account (the team's API session) plus an admin flag from its roles. */
export function useAuth() {
  const state = useSyncExternalStore(subscribeSession, sessionState, () => EMPTY_SESSION);
  useEffect(() => { ensureSession(); }, []);
  return {
    user: state.user as SessionUser | null,
    isAdmin: state.roles.some((role) => /admin/i.test(role)),
    ready: state.ready,
    refresh: refreshSession,
  };
}
