import { countryName, countryNameAr, destinationById, type Place } from "./data";
export const DISCOVERY_FILTERS = ["popular", "hidden gems", "nature", "adventure", "historical", "religious", "family", "free", "paid", "visited", "unvisited"] as const;
export type DiscoveryFilter = typeof DISCOVERY_FILTERS[number];
export function matchesFilter(p: Place, filter: DiscoveryFilter, visited: boolean) {
  switch (filter) {
    case "popular": return p.rating >= 4.7;
    case "hidden gems": return p.rating > 0 && p.rating < 4.5;
    case "nature": return p.category === "nature";
    case "adventure": return p.category === "experience" || p.id === "attukal";
    case "historical": return p.category === "heritage";
    case "religious": return p.category === "spiritual";
    case "family": return p.hours > 0 && p.hours <= 2 && p.id !== "camel-ride";
    case "free": return !p.guideOnly && p.cost === 0;
    case "paid": return p.cost > 0;
    case "visited": return visited;
    case "unvisited": return !visited;
  }
}
export function searchPlace(p: Place, q: string) {
  const d = destinationById(p.destinationId);
  return `${p.name} ${p.nameAr ?? ""} ${p.description} ${p.tip} ${d?.name} ${d?.nameAr ?? ""} ${d?.region} ${countryName(d?.country ?? "")} ${countryNameAr(d?.country ?? "")}`.toLowerCase().includes(q.trim().toLowerCase());
}