import { describe, expect, it } from "vitest";
import { DESTINATIONS, PLACES, destinationById, placesFor } from "./data";
import { buildNotifications } from "./notifications";
import { DEFAULT_STATE } from "./store";

describe("imported Flutter catalog", () => {
  it("includes all 24 Flutter guides plus Egypt", () => {
    for (const id of ["munnar", "goa", "hampi", "ladakh", "kyoto", "ubud", "cairo", "luxor"]) expect(destinationById(id)).toBeDefined();
    expect(DESTINATIONS.length).toBeGreaterThanOrEqual(27);
  });
  it("keeps place ids unique and attached to a guide", () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    expect(PLACES.every((p) => destinationById(p.destinationId))).toBe(true);
    expect(placesFor("goa").length).toBeGreaterThan(3);
  });
});
describe("notifications", () => {
  it("reminds about a trip starting within 30 days, not later", () => {
    const today = new Date("2026-06-01");
    const trip = (id: string, startDate: string) => ({ id, title: id, destinationId: "goa", startDate, travelers: 1, budgetPerPerson: 0, days: [] });
    const n = buildNotifications({ ...DEFAULT_STATE, visits: {}, trips: [trip("soon", "2026-06-10"), trip("later", "2026-08-01")] }, today);
    expect(n.map((x) => x.id)).toEqual(["trip-soon-2026-06-10"]);
  });
});
