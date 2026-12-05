import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-ENITLdCW.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { n as translationRequestSchema, t as translationInstructions } from "./translation-rules-bJZM4qw7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/translation.functions-DWm6eHRI.js
var translateOnline_createServerFn_handler = createServerRpc({
	id: "5b01f327797b05f71fadea0df3c918e792cb02cdc51d49da93c091514c4c5cc5",
	name: "translateOnline",
	filename: "src/lib/translation.functions.ts"
}, (opts) => translateOnline.__executeServer(opts));
var translateOnline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => translationRequestSchema.parse(input)).handler(translateOnline_createServerFn_handler, async ({ data }) => {
	if (data.from === data.to) return {
		text: data.text,
		mode: "live"
	};
	const { runAiText } = await import("./ai.server-C-uSAqje.mjs");
	const result = await runAiText(translationInstructions(data.from, data.to), [{
		role: "user",
		content: data.text
	}], false);
	if (!result.text.trim()) throw new Error("Translation returned no text. Please try again.");
	return {
		text: result.text.trim(),
		mode: "live"
	};
});
//#endregion
export { translateOnline_createServerFn_handler };
