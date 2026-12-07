import { createServerFn } from "@tanstack/react-start";
import { skyMateAction } from "./skymate-actions";

export type SkyMateResult = { ok: true; data: string; connected: boolean } | { ok: false; error: string; connected: boolean };
/** Single entry point for the SkyMate backend; the session lives in HttpOnly cookies and never reaches the browser. */
export const skyMateCall = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => skyMateAction.parse(input))
  .handler(async ({ data }): Promise<SkyMateResult> => {
    const api = await import("./skymate-backend.server");
    const { routeFor } = await import("./skymate-actions");
    try {
      api.verifyBackendRequest();
      const route = routeFor(data);
      if (data.op === "login" || data.op === "googleLogin") {
        const login = await api.backendRequest(route.path, { method: "POST", body: route.body }) as { accessToken?: string; expiresInSeconds?: number; refreshToken?: string; user?: unknown };
        if (!login?.accessToken) throw new api.BackendError("SkyMate did not return a session.");
        api.storeSession({ accessToken: login.accessToken, expiresInSeconds: login.expiresInSeconds ?? 900, refreshToken: login.refreshToken ?? null }, data.remember !== false);
        return { ok: true, data: JSON.stringify(login.user ?? null), connected: true };
      }
      if (data.op === "session") {
        try {
          const [user, me] = await api.withSession((token) => Promise.all([
            api.backendRequest("/users/me", { token }), api.backendRequest("/auth/me", { token }),
          ]));
          return { ok: true, data: JSON.stringify({ user, roles: (me as { roles?: unknown })?.roles ?? [] }), connected: true };
        } catch (error) {
          if (!(error instanceof api.BackendAuthError)) throw error;
          api.clearExternalToken();
          return { ok: true, data: "null", connected: false };
        }
      }
      if (!route.auth) return { ok: true, data: JSON.stringify(await api.backendRequest(route.path, { method: route.method, body: route.body }) ?? null), connected: false };
      if (data.op === "logout") {
        const refreshToken = api.refreshTokenCookie();
        try { await api.withSession((token) => api.backendRequest(route.path, { method: "POST", token, body: { refreshToken: refreshToken ?? "" } })); } catch { /* still disconnect locally */ }
        api.clearExternalToken();
        return { ok: true, data: "null", connected: false };
      }
      if (data.op === "load") {
        const [user, me, trips, preferences] = await api.withSession((token) => Promise.all([
          api.backendRequest("/users/me", { token }), api.backendRequest("/auth/me", { token }), api.backendRequest("/trips", { token }),
          api.backendRequest("/users/me/preferences", { token }),
        ]));
        return { ok: true, data: JSON.stringify({ user, roles: (me as { roles?: unknown })?.roles ?? [], trips: trips ?? [], preferences: preferences ?? [] }), connected: true };
      }
      const result = await api.withSession((token) => api.backendRequest(route.path, { method: route.method, body: route.body, token }));
      if (data.op === "logoutAll" || data.op === "deleteAccount") api.clearExternalToken();
      return { ok: true, data: JSON.stringify(result ?? null), connected: !(data.op === "logoutAll" || data.op === "deleteAccount") };
    } catch (error) {
      const auth = error instanceof api.BackendAuthError;
      if (auth && data.op !== "login") api.clearExternalToken();
      return { ok: false, error: error instanceof api.BackendError ? error.message : "SkyMate is unavailable right now. Please try again.", connected: !auth };
    }
  });
