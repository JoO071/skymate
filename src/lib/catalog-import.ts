import type { Category, Country, CountryCode, Destination, Place } from "./data";

export interface OpenEntry {
  id: string; countryId: string; kind: string; name: string; nameAr?: string | null;
  description: string; lat: number; lng: number;
  wikidataUrl: string; wikivoyageUrl?: string; wikivoyageIntro?: string;
}
export interface CatalogImage { image: string; author?: string; license?: string; sourceUrl?: string }
export const COUNTRY_CODES = ["IN", "EG", "JP", "ID", "LK", "NP", "TH", "VN", "AE", "MV", "SG", "FR", "IT", "CH", "ES", "GB", "US", "AU", "NZ"] as const;
export function isCountryCode(code: string): code is CountryCode {
  return COUNTRY_CODES.some((value) => value === code);
}
export function normalizeCatalogName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}
export function catalogCategory(text: string): Category {
  if (/temple|mosque|church|monastery|shrine/i.test(text)) return "spiritual";
  if (/beach|island|reef|mountain|hill|peak|forest|wildlife|park|cave|lake|waterfall/i.test(text)) return "nature";
  if (/historic|archaeolog|tomb|pyramid|museum|monument|palace|castle|fort/i.test(text)) return "heritage";
  return "experience";
}
export function catalogDistance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const x = Math.sin((a.lat - b.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lng - b.lng) * rad / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, x)));
}
export function importOpenCatalog(baseDestinations: Destination[], basePlaces: Place[], entries: OpenEntry[], countries: Country[], images: Record<string, CatalogImage>) {
  // Only reviewed subject-specific images render; never fall back to broad stock imagery.
  const destinations = baseDestinations.map((d) => ({ ...d, image: images[d.id]?.image ?? "" }));
  const places = basePlaces.map((p) => ({ ...p, image: images[p.id]?.image ?? "" }));
  const ids: Record<string, string> = {};
  for (const kind of ["destination", "place"]) {
    for (const entry of entries.filter((row) => row.kind === kind)) {
      const country = entry.countryId.toUpperCase();
      if (!isCountryCode(country) || !Number.isFinite(entry.lat) || !Number.isFinite(entry.lng)) continue;
      const name = normalizeCatalogName(entry.name);
      const description = entry.wikivoyageIntro || entry.description;
      const source = { sourceId: entry.id, sourceUrl: entry.wikivoyageUrl || entry.wikidataUrl, sourceLicense: entry.wikivoyageIntro ? "CC BY-SA 4.0" : "CC0 1.0", nameAr: entry.nameAr ?? "" };
      const id = `wikidata-${entry.id.toLowerCase()}`;
      if (kind === "destination") {
        const existing = destinations.find((d) => d.country === country && normalizeCatalogName(d.name) === name);
        if (existing) {
          Object.assign(existing, source, { description });
          ids[entry.id] = existing.id;
          continue;
        }
        if (destinations.some((d) => d.id === id)) continue;
        const imageKey = entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const d: Destination = { ...source, id, name: entry.name, country, region: countries.find((c) => c.code === country)?.name ?? country, tagline: entry.description, description, lat: entry.lat, lng: entry.lng, image: images[imageKey]?.image ?? "", gradient: "", bestTime: "Check locally", dailyBudget: 0, tags: [], guideOnly: true };
        destinations.push(d);
        ids[entry.id] = d.id;
      } else {
        // A city listed as both a destination and a sight has one stable saved identity.
        if (ids[entry.id]) continue;
        const existing = places.find((p) => destinations.find((d) => d.id === p.destinationId)?.country === country && normalizeCatalogName(p.name) === name);
        if (existing) { Object.assign(existing, source); continue; }
        if (places.some((p) => p.id === id)) continue;
        const nearest = destinations.filter((d) => d.country === country).sort((a, b) => catalogDistance(a, entry) - catalogDistance(b, entry))[0];
        if (!nearest) continue;
        places.push({ ...source, id, destinationId: nearest.id, name: entry.name, description, category: catalogCategory(`${entry.name} ${entry.description}`), lat: entry.lat, lng: entry.lng, image: images[id]?.image ?? "", rating: 0, hours: 0, cost: 0, tip: "Confirm current access, opening hours and prices locally.", guideOnly: true });
      }
    }
  }
  return { destinations, places };
}