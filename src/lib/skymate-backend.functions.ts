import { createServerFn } from "@tanstack/react-start";
import { adminAction, adminRouteFor, skyMateAction } from "./skymate-actions";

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
          // A browser shared between accounts must not keep the previous account's AI chats in its cookie.
          const chat = await import("./assistant-chat.server");
          chat.reconcileOwnership(Number((user as { id?: number } | null)?.id ?? 0));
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
        (await import("./assistant-chat.server")).clearOwned();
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
      if (data.op === "logoutAll" || data.op === "deleteAccount") { api.clearExternalToken(); (await import("./assistant-chat.server")).clearOwned(); }
      return { ok: true, data: JSON.stringify(result ?? null), connected: !(data.op === "logoutAll" || data.op === "deleteAccount") };
    } catch (error) {
      const auth = error instanceof api.BackendAuthError;
      if (auth && data.op !== "login") api.clearExternalToken();
      return { ok: false, error: error instanceof api.BackendError ? error.message : "SkyMate is unavailable right now. Please try again.", connected: !auth };
    }
  });

export type AdminResult = { ok: true; data: string } | { ok: false; error: string; status: "auth" | "forbidden" | "error" };

/** Single entry point for the admin API; the admin session also stays in an HttpOnly cookie. */
export const adminCall = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => adminAction.parse(input))
  .handler(async ({ data }): Promise<AdminResult> => {
    const api = await import("./skymate-backend.server");
    const route = adminRouteFor(data);
    try {
      if (data.op === "adminLogin") {
        try {
          const login = await api.adminRequest(route.path, { method: "POST", body: route.body }) as { accessToken?: string; expiresInSeconds?: number };
          if (!login?.accessToken) throw new api.BackendError("The API did not return a session.");
          api.storeAdminToken(login.accessToken, login.expiresInSeconds ?? 900);
          return { ok: true, data: "null" };
        } catch (error) {
          // A 401 here is the API refusing the email and password, not an expired session.
          if (error instanceof api.AdminAuthError) return { ok: false, error: "The API refused that email and password.", status: "error" };
          throw error;
        }
      }
      const token = api.adminOrAppToken();
      const result = await api.adminRequest(route.path, { method: route.method, body: route.body, token });
      return { ok: true, data: JSON.stringify(result ?? null) };
    } catch (error) {
      if (error instanceof api.AdminAuthError) { api.clearAdminToken(); return { ok: false, error: error.message, status: "auth" }; }
      if (error instanceof api.AdminForbiddenError) return { ok: false, error: error.message, status: "forbidden" };
      return { ok: false, error: error instanceof Error ? error.message : "The admin request failed.", status: "error" };
    }
  });
