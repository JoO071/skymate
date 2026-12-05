import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-rGeMAp8f.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-ENITLdCW.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { i as demoTranslator } from "./translator-ZAUFAae4.mjs";
import { n as translationRequestSchema } from "./translation-rules-bJZM4qw7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useTranslation-Mt7F_4Ye.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var translateOnline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => translationRequestSchema.parse(input)).handler(createSsrRpc("5b01f327797b05f71fadea0df3c918e792cb02cdc51d49da93c091514c4c5cc5"));
/** Same public endpoint the Flutter app's online mode uses. Google blocks it from servers, so it runs from the traveller's browser; no key is involved. */
function parseGoogleResponse(json) {
	if (!Array.isArray(json) || !Array.isArray(json[0])) throw new Error("Unexpected translation response");
	const text = json[0].map((part) => Array.isArray(part) && typeof part[0] === "string" ? part[0] : "").join("");
	if (!text.trim()) throw new Error("Empty translation");
	return text;
}
async function googleTranslate(input) {
	const url = new URL("https://translate.googleapis.com/translate_a/single");
	url.search = new URLSearchParams({
		client: "gtx",
		sl: input.from || "auto",
		tl: input.to,
		dt: "t",
		q: input.text
	}).toString();
	const response = await fetch(url, {
		signal: AbortSignal.timeout(15e3),
		credentials: "omit"
	});
	if (!response.ok) throw new Error("Online translation unavailable");
	return {
		text: parseGoogleResponse(await response.json()),
		mode: "live"
	};
}
function useTranslation() {
	const { user, ready } = useAuth();
	const online = useServerFn(translateOnline);
	const [offline, setOffline] = (0, import_react.useState)(false);
	const [mode, setMode] = (0, import_react.useState)(null);
	async function translate(input) {
		setMode(null);
		let result;
		if (offline || !navigator.onLine) result = await demoTranslator.translate(input);
		else try {
			result = await googleTranslate(input);
		} catch (error) {
			try {
				if (!user) throw error;
				result = await online({ data: input });
			} catch {
				try {
					result = await demoTranslator.translate(input);
				} catch {
					throw new Error(user ? "Online translation is unavailable right now. Please try again." : "Google Translate is not reachable right now. Sign in to use the backup AI translation, or try Offline phrases.");
				}
			}
		}
		setMode(result.mode);
		return result;
	}
	return {
		translate,
		offline,
		setOffline,
		mode,
		user,
		ready
	};
}
//#endregion
export { useTranslation as t };
