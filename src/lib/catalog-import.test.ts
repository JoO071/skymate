import { describe, expect, it } from "vitest";
import entries from "./catalog-source/entries.json";
import { COUNTRIES, DESTINATIONS, PLACES, DISHES, destinationById, placeById } from "./data";
import { catalogDistance } from "./catalog-import";
import { matchesFilter, searchPlace } from "./discovery";
import { climateGuidance, hasSeasonGuide } from "./seasons";
import { suggestItinerary } from "./trip";

describe("uploaded SkyMate public snapshot", () => {
  it("covers all 19 source countries and every unique source entity", () => {
    expect(COUNTRIES).toHaveLength(19);
    // The snapshot grows with each import, so its size is not a fixed number, and the uploaded file
    // repeats a few ids; what must hold is that every unique source entity reached the site's data.
    const sourceIds = new Set(entries.map((entry) => entry.id));
    expect(sourceIds.size).toBeGreaterThan(0);
    const siteIds = new Set([...DESTINATIONS, ...PLACES].map((item) => item.sourceId));
    // data.ts deliberately drops one bare Wikidata stub for Hampi, which the Hampi guide already
    // covers. It is the only source entity allowed to be absent, so a new gap still fails here.
    expect([...sourceIds].filter((id) => !siteIds.has(id))).toEqual(["Q26732"]);
  });
  it("preserves existing saved identities and unique place/destination IDs", () => {
    expect(destinationById("giza")?.name).toBe("Giza");
    expect(placeById("great-pyramid")?.destinationId).toBe("giza");
    expect(new Set(DESTINATIONS.map((d) => d.id)).size).toBe(DESTINATIONS.length);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    expect(PLACES.every((p) => destinationById(p.destinationId))).toBe(true);
  });
  it("keeps imported sights in the nearest guide within their own country", () => {
    const p = PLACES.find((item) => item.id === "wikidata-q1050483");
    expect(p?.name).toBe("Loire Valley");
    if (!p) throw new Error("Missing Loire Valley");
    const d = destinationById(p.destinationId);
    expect(d?.country).toBe("FR");
    if (!d) throw new Error("Missing guide");
    expect(catalogDistance(p, d)).toBe(Math.min(...DESTINATIONS.filter((guide) => guide.country === "FR").map((guide) => catalogDistance(p, guide))));
  });
  it("does not call missing prices free or missing ratings hidden gems", () => {
    const p = PLACES.find((item) => item.id === "wikidata-q1050483");
    if (!p) throw new Error("Missing Loire Valley");
    expect(p.guideOnly).toBe(true);
    expect(matchesFilter(p, "free", false)).toBe(false);
    expect(matchesFilter(p, "hidden gems", false)).toBe(false);
    expect(matchesFilter(p, "family", false)).toBe(false);
    expect(suggestItinerary(p.destinationId, 6).flatMap((d) => d.items).find((item) => item.placeId === p.id)?.note).toContain("Price not listed");
  });
  it("does not apply Egyptian climate guidance to a new French guide", () => {
    const paris = DESTINATIONS.find((d) => d.name === "Paris");
    if (!paris) throw new Error("Missing Paris");
    expect(hasSeasonGuide(paris.id)).toBe(false);
    expect(climateGuidance(paris.id, 7)).not.toContain("Upper Egypt");
    expect(climateGuidance(paris.id, 7)).toContain("not listed");
  });
  it("includes Arabic names in search and serves its own copies of the catalog photos", () => {
    const p = PLACES.find((item) => item.id === "wikidata-q1050483");
    if (!p) throw new Error("Missing Loire Valley");
    expect(searchPlace(p, "وادي اللوار")).toBe(true);
    expect(destinationById("giza")?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
    expect(placeById("great-pyramid")?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
  });
  it("imports the three additional Egyptian dishes without fabricated prices", () => {
    for (const id of ["egypt-taameya", "egypt-fattah", "egypt-sayadeya"]) {
      const dish = DISHES.find((item) => item.id === id);
      expect(dish?.guideOnly).toBe(true);
      expect(dish?.price).toBe(0);
      expect(dish?.spice).toBe(0);
      expect(dish?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
    }
  });
  it("never displays unrelated stock images beneath specific landmark or dish descriptions", () => {
    // A desert camel ride now carries a real photo of camels at the Giza pyramids (Wikidata/Commons),
    // so the guard checks it is a catalogue photo rather than an unrelated stock image.
    expect(placeById("camel-ride")?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
    expect(placeById("karnak")?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
    expect(placeById("karnak")?.image).not.toBe(destinationById("giza")?.image);
    expect(destinationById("luxor")?.image).not.toBe(destinationById("giza")?.image);
    expect(DISHES.find((dish) => dish.id === "koshari")?.image).toMatch(/^\/catalog\/[0-9a-f]+\.webp$/);
    // The Tahrir Square museum is in Cairo; the Grand Egyptian Museum is the one that sits in Giza.
    expect(placeById("cairo.egyptian-museum")?.destinationId).toBe("cairo");
    expect(placeById("giza.grand-egyptian-museum")?.destinationId).toBe("giza");
  });
});