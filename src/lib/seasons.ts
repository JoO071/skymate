import { GEN_BEST, GEN_EXTRA, GEN_HISTORY } from "./catalog.generated";
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BEST: Record<string, number[]> = { udaipur: [10,11,12,1,2,3], jaipur:[11,12,1,2], munnar:[9,10,11,12,1,2,3,4,5], cairo:[10,11,12,1,2,3,4], giza:[11,12,1,2], luxor:[10,11,12,1,2,3], aswan:[10,11,12,1,2,3,4], alexandria:[10,11,12,1,2,3,4], "sharm-el-sheikh":[10,11,12,1,2,3,4] };
export const hasSeasonGuide = (id: string) => Boolean(BEST[id]?.length || GEN_BEST[id]?.length);
export const favorableMonth = (id: string, month: number) => (BEST[id] ?? GEN_BEST[id] ?? []).includes(month);
/** The guidance as separate English sentences, so the interface can translate each one. */
export function climateParts(id: string, month: number): string[] {
  if (!hasSeasonGuide(id)) return ["Seasonal information is not listed in this guide. Check current local weather and travel advice."];
  const gx = GEN_EXTRA[id];
  if (gx && !BEST[id]) return [favorableMonth(id, month) ? "Recommended month." : "Outside the usual best window.", gx.summary, gx.climate].filter(Boolean);
  if (id === "munnar") return [month >= 6 && month <= 8 ? "Monsoon: lush hills, frequent rain and slippery trails. Check closures and road conditions." : "Mild hill climate with cool evenings; mist and showers remain possible. Eravikulam often closes during Feb–Mar calving season."];
  if (["udaipur","jaipur"].includes(id)) return [month >= 4 && month <= 6 ? "Hot, dry days. Start early, carry water and avoid midday walking." : month >= 7 && month <= 9 ? "Monsoon showers and greener hills; allow flexible travel time." : "Generally cooler, drier touring weather; pack a layer for evenings."];
  return [month >= 5 && month <= 9 ? "Very hot, dry conditions, especially in Upper Egypt. Plan outdoor visits at dawn and rest at midday." : "Typically milder, dry sightseeing weather. Desert evenings can be cool; wind is possible."];
}

export function climateGuidance(id: string, month: number) {
  return climateParts(id, month).join(" ").trim();
}

export const HISTORY: Record<string,string> = {
  udaipur:"Founded by Maharana Udai Singh II in 1559, Udaipur became the capital of Mewar. Its lakes and palace complex reflect centuries of Rajput patronage.",
  jaipur:"Founded in 1727 by Sawai Jai Singh II, Jaipur is known for its planned streets, astronomical observatory and Rajput architecture.",
  munnar:"Munnar's tea-growing landscape developed through plantation agriculture in the late nineteenth century. The Western Ghats are a biodiversity hotspot.",
  cairo:"Fatimid Cairo was founded in 969 CE near older settlements along the Nile. Its historic quarters preserve mosques, churches, gates and trading streets.",
  giza:"The Giza pyramid complex dates to the Old Kingdom's Fourth Dynasty. Khufu, Khafre and Menkaure built monuments that still shape the plateau.",
  luxor:"Ancient Thebes was a major capital and religious center of Egypt. Temples on the east bank and royal tombs on the west tell its long history.",
};
export const historyFor = (id: string) => HISTORY[id] ?? GEN_HISTORY[id] ?? "";
export const extraFor = (id: string) => GEN_EXTRA[id];
