import { describe, expect, it } from "vitest";
import { estimateGroupTotal, estimatePerPerson, suggestItinerary } from "./trip";

describe("trip budgets", () => {
  const trip = { travelers: 3, days: [{ id: "a", items: [{ id: "1", title: "x", time: "09:00", cost: 300 }, { id: "2", title: "y", time: "13:00", cost: 200 }] }, { id: "b", items: [] }] };
  it("per-person cost = activities + daily budget per day", () => {
    expect(estimatePerPerson(trip, 1000)).toBe(2500);
  });
  it("group total multiplies per-person cost by travelers", () => {
    expect(estimateGroupTotal(trip, 1000)).toBe(7500);
  });
  it("suggests the requested number of days with at most 3 stops each", () => {
    const days = suggestItinerary("udaipur", 2);
    expect(days).toHaveLength(2);
    days.forEach((d) => expect(d.items.length).toBeLessThanOrEqual(3));
  });
});
