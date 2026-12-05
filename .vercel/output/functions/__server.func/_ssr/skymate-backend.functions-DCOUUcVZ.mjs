import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { t as skyMateAction } from "./skymate-actions-nrb8OK4q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skymate-backend.functions-DCOUUcVZ.js
var skyMateCall_createServerFn_handler = createServerRpc({
	id: "3aca1ea66100a438db7ec47307501634e52641f2aee3f82566d247ce4c8467cc",
	name: "skyMateCall",
	filename: "src/lib/skymate-backend.functions.ts"
}, (opts) => skyMateCall.__executeServer(opts));
var skyMateCall = createServerFn({ method: "POST" }).inputValidator((input) => skyMateAction.parse(input)).handler(skyMateCall_createServerFn_handler, async ({ data }) => {
	const api = await import("./skymate-backend.server-yAm0IiOa.mjs");
	const { routeFor } = await import("./skymate-actions-nrb8OK4q.mjs").then((n) => n.n).then((n) => n.n);
	try {
		api.verifyBackendRequest();
		const route = routeFor(data);
		if (data.op === "login") {
			const login = await api.backendRequest(route.path, {
				method: "POST",
				body: route.body
			});
			if (!login?.accessToken) throw new api.BackendError("SkyMate did not return a session.");
			api.storeSession({
				accessToken: login.accessToken,
				expiresInSeconds: login.expiresInSeconds ?? 900,
				refreshToken: login.refreshToken ?? null
			});
			return {
				ok: true,
				data: JSON.stringify(login.user ?? null),
				connected: true
			};
		}
		if (!route.auth) return {
			ok: true,
			data: JSON.stringify(await api.backendRequest(route.path, {
				method: route.method,
				body: route.body
			}) ?? null),
			connected: false
		};
		if (data.op === "logout") {
			const refreshToken = api.refreshTokenCookie();
			try {
				await api.withSession((token) => api.backendRequest(route.path, {
					method: "POST",
					token,
					body: { refreshToken: refreshToken ?? "" }
				}));
			} catch {}
			api.clearExternalToken();
			return {
				ok: true,
				data: "null",
				connected: false
			};
		}
		if (data.op === "load") {
			const [user, me, trips, chats, preferences] = await api.withSession((token) => Promise.all([
				api.backendRequest("/users/me", { token }),
				api.backendRequest("/auth/me", { token }),
				api.backendRequest("/trips", { token }),
				api.backendRequest("/conversations", { token }),
				api.backendRequest("/users/me/preferences", { token })
			]));
			return {
				ok: true,
				data: JSON.stringify({
					user,
					roles: me?.roles ?? [],
					trips: trips ?? [],
					chats: chats ?? [],
					preferences: preferences ?? []
				}),
				connected: true
			};
		}
		const result = await api.withSession((token) => api.backendRequest(route.path, {
			method: route.method,
			body: route.body,
			token
		}));
		if (data.op === "logoutAll" || data.op === "deleteAccount") api.clearExternalToken();
		return {
			ok: true,
			data: JSON.stringify(result ?? null),
			connected: !(data.op === "logoutAll" || data.op === "deleteAccount")
		};
	} catch (error) {
		const auth = error instanceof api.BackendAuthError;
		if (auth && data.op !== "login") api.clearExternalToken();
		return {
			ok: false,
			error: error instanceof api.BackendError ? error.message : "SkyMate is unavailable right now. Please try again.",
			connected: !auth
		};
	}
});
//#endregion
export { skyMateCall_createServerFn_handler };
