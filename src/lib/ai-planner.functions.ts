import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { countryOf, destinationById, placesFor } from "./data";
import type { TripDay } from "./trip";

const Input = z.object({
  destinationId: z.string().min(1).max(60),
  days: z.number().int().min(1).max(10),
  interests: z.array(z.string().max(30)).max(10),
  pace: z.enum(["relaxed", "balanced", "busy"]),
  budgetPerPerson: z.number().min(0).max(100000000),
  travelers: z.number().int().min(1).max(50).default(1),
  requests: z.string().max(500),
});
const Num = z.coerce.number().min(0).catch(0);
const Out = z.object({
  days: z.array(z.object({
    items: z.array(z.object({ placeId: z.string(), time: z.string(), note: z.string().catch(""), costPerPerson: Num })),
    stay: Num, food: Num, transport: Num,
  })),
  summary: z.string().catch(""),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).catch([]),
});

export interface AiDayCosts { stay: number; food: number; transport: number }
export interface AiPlan { days: TripDay[]; living: AiDayCosts[]; summary: string; sources: { title: string; url: string }[]; currency: string }

/** AI itinerary with live web-searched prices, grounded on catalog place ids. */
export const planTripWithAI = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<AiPlan> => {
    const d = destinationById(data.destinationId);
    if (!d) throw new Error("Unknown destination");
    const currency = countryOf(d.id).currency;
    const places = placesFor(d.id);
    const { runAiText } = await import("./ai.server");
    const catalog = places.map((p) => `${p.id} | ${p.name} | ${p.category} | ~${p.hours}h`).join("\n");
    const prompt = `Plan ${data.days} day(s) in ${d.name}, ${d.region} for ${data.travelers} traveller(s). Pace: ${data.pace} (relaxed 2, balanced 3, busy 4 stops/day max). Interests: ${data.interests.join(", ") || "any"}. Total budget per person: ${data.budgetPerPerson} ${currency}. Requests: ${data.requests || "none"}.
Use ONLY these places (id | name | category | duration):
${catalog}
Search the web for CURRENT entry ticket prices (foreign tourist rate if different) and typical mid-range hotel, meal and local transport prices in ${d.name}. All money values are numbers per person in ${currency}.
Return ONLY raw JSON, no markdown, no citations inside strings:
{"days":[{"items":[{"placeId","time":"HH:MM","note":"one short sentence incl. price info","costPerPerson":0}],"stay":0,"food":0,"transport":0}],"summary":"2 sentences","sources":[{"title","url"}]}
Exactly ${data.days} days. Never repeat a place.`;
    const { text } = await runAiText("You are a careful travel planner who checks current prices online. Output only JSON.", [{ role: "user", content: prompt }], true);
    let json: z.infer<typeof Out>;
    try { json = Out.parse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1))); }
    catch { throw new Error("AI returned an unreadable plan. Please try again."); }
    const seen = new Set<string>();
    const days: TripDay[] = Array.from({ length: data.days }, (_, i) => ({
      id: `${d.id}-ai-${i}`,
      items: (json.days[i]?.items ?? []).flatMap((it, j) => {
        const p = places.find((x) => x.id === it.placeId);
        if (!p || seen.has(p.id)) return [];
        seen.add(p.id);
        return [{ id: `${d.id}-ai-${i}-${j}`, title: p.name, time: /^\d{2}:\d{2}$/.test(it.time) ? it.time : "10:00", cost: Math.round(it.costPerPerson), note: it.note.slice(0, 200), placeId: p.id, kind: p.category === "food" ? "food" as const : "attraction" as const }];
      }),
    }));
    const living = days.map((_, i) => ({ stay: Math.round(json.days[i]?.stay ?? 0), food: Math.round(json.days[i]?.food ?? 0), transport: Math.round(json.days[i]?.transport ?? 0) }));
    const sources = json.sources.filter((s) => /^https?:\/\//.test(s.url)).slice(0, 8);
    return { days, living, summary: json.summary.slice(0, 400), sources, currency };
  });
