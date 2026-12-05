import { n as streamResponse, t as GatewayError } from "../_libs/lovable.dev__ai-gateway.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai.server-C-uSAqje.js
/** Streams a Responses call to the end on the server, optionally with live web search. */
async function runAiText(instructions, input, webSearch) {
	try {
		const stream = await streamResponse({
			model: "openai/gpt-6-astra",
			reasoning: { effort: "low" },
			instructions,
			...webSearch ? { tools: [{ type: "web_search" }] } : {},
			input: input.map((m) => ({
				role: m.role,
				content: m.content
			}))
		});
		let text = "";
		for await (const e of stream) if (e.type === "response.output_text.delta") text += e.delta;
		const sources = /* @__PURE__ */ new Map();
		for (const m of text.matchAll(/\[([^\]]{1,120})\]\((https?:\/\/[^)\s]+)\)/g)) if (m[2] && !sources.has(m[2])) sources.set(m[2], m[1] ?? m[2]);
		return {
			text,
			sources: [...sources].slice(0, 8).map(([url, title]) => ({
				url,
				title
			}))
		};
	} catch (e) {
		if (e instanceof GatewayError) {
			console.error("AI gateway error", e.code, e.httpStatus, e.ids);
			if (e.httpStatus === 402) throw new Error("AI credits are used up. Add credits to keep using AI.");
			if (e.httpStatus === 429) throw new Error("AI is busy right now. Please try again in a minute.");
		}
		throw new Error("AI service failed. Please try again.");
	}
}
//#endregion
export { runAiText };
