import { n as getCookie, o as setCookie$1, r as getRequest, s as setResponseHeader, t as deleteCookie$1 } from "./request-response-yOK38lss.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skymate-backend.server-yAm0IiOa.js
var BASE = "https://skymate-api.runasp.net/api/v1";
var COOKIE = "skymate_external_session";
var REFRESH = "skymate_external_refresh";
var BackendError = class extends Error {};
var BackendAuthError = class extends BackendError {};
function verifyBackendRequest() {
	const request = getRequest();
	const origin = request.headers.get("origin");
	if (!origin || origin !== new URL(request.url).origin) throw new BackendError("Request not allowed.");
	setResponseHeader("Cache-Control", "no-store");
}
/** Validation messages (400/404/409) from the SkyMate API are shown so users can fix input; auth failures and other bodies never are. */
function problemMessage(body) {
	if (!body || typeof body !== "object") return null;
	const p = body;
	const fields = p.errors && typeof p.errors === "object" ? Object.values(p.errors).flat().filter((v) => typeof v === "string") : [];
	const text = [typeof p.detail === "string" ? p.detail : typeof p.title === "string" ? p.title : "", ...fields].filter(Boolean).join(" ");
	return text ? text.slice(0, 300) : null;
}
async function backendRequest(path, options = {}) {
	const response = await fetch(`${BASE}${path}`, {
		method: options.method ?? "GET",
		redirect: "manual",
		signal: AbortSignal.timeout(6e4),
		headers: {
			"Content-Type": "application/json",
			...options.token ? { Authorization: `Bearer ${options.token}` } : {}
		},
		...options.body === void 0 ? {} : { body: JSON.stringify(options.body) }
	});
	if (response.status === 401 || response.status === 403) throw new BackendAuthError("SkyMate rejected this login or the session has expired. Sign in with your SkyMate backend account.");
	const text = await response.text();
	let json = null;
	try {
		json = text ? JSON.parse(text) : null;
	} catch {
		json = null;
	}
	if (!response.ok) {
		const message = [
			400,
			404,
			409,
			422
		].includes(response.status) ? problemMessage(json) : null;
		if (!message) console.error("SkyMate backend error", response.status, path);
		throw new BackendError(message ?? "SkyMate backend could not complete this request. Please try again.");
	}
	return json;
}
var secure = () => new URL(getRequest().url).protocol === "https:";
function storeExternalToken(token, seconds) {
	setCookie$1(COOKIE, token, {
		httpOnly: true,
		secure: secure(),
		sameSite: "strict",
		path: "/",
		maxAge: Math.max(1, Math.min(seconds, 3600))
	});
}
function storeSession(login) {
	storeExternalToken(login.accessToken, login.expiresInSeconds);
	if (login.refreshToken) setCookie$1(REFRESH, login.refreshToken, {
		httpOnly: true,
		secure: secure(),
		sameSite: "strict",
		path: "/",
		maxAge: 1209600
	});
}
function refreshTokenCookie() {
	return getCookie(REFRESH);
}
function clearExternalToken() {
	deleteCookie$1(COOKIE, { path: "/" });
	deleteCookie$1(REFRESH, { path: "/" });
}
/** Runs a call with the session token, refreshing once through the rotating refresh token when it expired. */
async function withSession(run) {
	const token = getCookie(COOKIE);
	if (token) try {
		return await run(token);
	} catch (error) {
		if (!(error instanceof BackendAuthError) || !getCookie(REFRESH)) throw error;
	}
	const refreshToken = getCookie(REFRESH);
	if (!refreshToken) throw new BackendAuthError("Connect your SkyMate backend account first.");
	const login = await backendRequest("/auth/refresh", {
		method: "POST",
		body: { refreshToken }
	});
	if (!login?.accessToken) throw new BackendAuthError("Your SkyMate session ended. Sign in again.");
	storeSession({
		accessToken: login.accessToken,
		expiresInSeconds: login.expiresInSeconds ?? 900,
		refreshToken: login.refreshToken ?? null
	});
	return run(login.accessToken);
}
//#endregion
export { BackendAuthError, BackendError, backendRequest, clearExternalToken, refreshTokenCookie, storeSession, verifyBackendRequest, withSession };
