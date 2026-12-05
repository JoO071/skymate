import { d as countryOf, f as destinationById, h as placesFor } from "./data-BMezslX1.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-ENITLdCW.mjs";
import { d as enumType, h as stringType, l as coerce, m as objectType, p as numberType, s as arrayType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-planner.functions-Bf024P9n.js
var Input = objectType({
	destinationId: stringType().min(1).max(60),
	days: numberType().int().min(1).max(10),
	interests: arrayType(stringType().max(30)).max(10),
	pace: enumType([
		"relaxed",
		"balanced",
		"busy"
	]),
	budgetPerPerson: numberType().min(0).max(1e8),
	travelers: numberType().int().min(1).max(50).default(1),
	requests: stringType().max(500)
});
var Num = coerce.number().min(0).catch(0);
var Out = objectType({
	days: arrayType(objectType({
		items: arrayType(objectType({
			placeId: stringType(),
			time: stringType(),
			note: stringType().catch(""),
			costPerPerson: Num
		})),
		stay: Num,
		food: Num,
		transport: Num
	})),
	summary: stringType().catch(""),
	sources: arrayType(objectType({
		title: stringType(),
		url: stringType()
	})).catch([])
});
var planTripWithAI_createServerFn_handler = createServerRpc({
	id: "35257148d48bde440baf6dc68c7899ee9812659abf0767620013eaf1bdae59eb",
	name: "planTripWithAI",
	filename: "src/lib/ai-planner.functions.ts"
}, (opts) => planTripWithAI.__executeServer(opts));
var planTripWithAI = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => Input.parse(d)).handler(planTripWithAI_createServerFn_handler, async ({ data }) => {
	const d = destinationById(data.destinationId);
	if (!d) throw new Error("Unknown destination");
	const currency = countryOf(d.id).currency;
	const places = placesFor(d.id);
	const { runAiText } = await import("./ai.server-C-uSAqje.mjs");
	const catalog = places.map((p) => `${p.id} | ${p.name} | ${p.category} | ~${p.hours}h`).join("\n");
	const { text } = await runAiText("You are a careful travel planner who checks current prices online. Output only JSON.", [{
		role: "user",
		content: `Plan ${data.days} day(s) in ${d.name}, ${d.region} for ${data.travelers} traveller(s). Pace: ${data.pace} (relaxed 2, balanced 3, busy 4 stops/day max). Interests: ${data.interests.join(", ") || "any"}. Total budget per person: ${data.budgetPerPerson} ${currency}. Requests: ${data.requests || "none"}.
Use ONLY these places (id | name | category | duration):
${catalog}
Search the web for CURRENT entry ticket prices (foreign tourist rate if different) and typical mid-range hotel, meal and local transport prices in ${d.name}. All money values are numbers per person in ${currency}.
Return ONLY raw JSON, no markdown, no citations inside strings:
{"days":[{"items":[{"placeId","time":"HH:MM","note":"one short sentence incl. price info","costPerPerson":0}],"stay":0,"food":0,"transport":0}],"summary":"2 sentences","sources":[{"title","url"}]}
Exactly ${data.days} days. Never repeat a place.`
	}], true);
	let json;
	try {
		json = Out.parse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
	} catch {
		throw new Error("AI returned an unreadable plan. Please try again.");
	}
	const seen = /* @__PURE__ */ new Set();
	const days = Array.from({ length: data.days }, (_, i) => ({
		id: `${d.id}-ai-${i}`,
		items: (json.days[i]?.items ?? []).flatMap((it, j) => {
			const p = places.find((x) => x.id === it.placeId);
			if (!p || seen.has(p.id)) return [];
			seen.add(p.id);
			return [{
				id: `${d.id}-ai-${i}-${j}`,
				title: p.name,
				time: /^\d{2}:\d{2}$/.test(it.time) ? it.time : "10:00",
				cost: Math.round(it.costPerPerson),
				note: it.note.slice(0, 200),
				placeId: p.id,
				kind: p.category === "food" ? "food" : "attraction"
			}];
		})
	}));
	const living = days.map((_, i) => ({
		stay: Math.round(json.days[i]?.stay ?? 0),
		food: Math.round(json.days[i]?.food ?? 0),
		transport: Math.round(json.days[i]?.transport ?? 0)
	}));
	const sources = json.sources.filter((s) => /^https?:\/\//.test(s.url)).slice(0, 8);
	return {
		days,
		living,
		summary: json.summary.slice(0, 400),
		sources,
		currency
	};
});
//#endregion
export { planTripWithAI_createServerFn_handler };
