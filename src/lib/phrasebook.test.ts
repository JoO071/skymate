import { describe, expect, it } from "vitest";
import { savePhrase, validPhrase, type SavedPhrase } from "./phrasebook";
import { actions, DEFAULT_STATE, useApp } from "./store";
import { act, renderHook } from "@testing-library/react";
import { PLACES } from "./data";

const phrase: SavedPhrase = { id: "p1", original: "  Hello ", translated: " مرحبا ", category: "Travel", language: "ar" };
describe("Flutter phrasebook parity", () => {
  it("requires both the original and translated text", () => {
    expect(validPhrase({ ...phrase, original: " " })).toBe(false);
    expect(validPhrase({ ...phrase, translated: " " })).toBe(false);
    expect(savePhrase([], { ...phrase, original: " " })).toEqual([]);
  });
  it("trims phrases and edits in place without duplicating ids", () => {
    const saved = savePhrase([], phrase);
    expect(saved[0]?.original).toBe("Hello");
    expect(saved[0]?.translated).toBe("مرحبا");
    expect(savePhrase(saved, { ...phrase, category: "Study" })).toEqual([{ ...phrase, category: "Study", original: "Hello", translated: "مرحبا" }]);
  });
  it("stores and deletes phrases without affecting favorites", () => {
    act(() => actions.update({ ...DEFAULT_STATE, saved: ["amber-fort"], phrases: [] }));
    const { result, unmount } = renderHook(() => useApp((s) => s));
    act(() => actions.savePhrase(phrase));
    expect(result.current.phrases?.[0]?.id).toBe("p1");
    act(() => actions.deletePhrase("p1"));
    expect(result.current.phrases).toEqual([]);
    expect(result.current.saved).toEqual(["amber-fort"]);
    unmount();
  });
  it("updates personal places without duplicating them or removing visits", () => {
    const base = PLACES.find((p) => p.id === "udaipur.city-palace");
    if (!base) throw new Error("Missing place fixture");
    const personal = { ...base, id: "personal-test" };
    act(() => actions.update({ customPlaces: [personal], visits: { "personal-test": { date: "2026-12-05", rating: 4 } } }));
    const { result, unmount } = renderHook(() => useApp((s) => s));
    act(() => actions.savePlace({ ...personal, name: "Updated discovery" }));
    expect(result.current.customPlaces).toHaveLength(1);
    expect(result.current.customPlaces[0]?.name).toBe("Updated discovery");
    expect(result.current.visits["personal-test"]?.rating).toBe(4);
    unmount();
  });
  it("deletes only a personal place and its related records", () => {
    const base = PLACES.find((p) => p.id === "udaipur.city-palace");
    if (!base) throw new Error("Missing place fixture");
    act(() => actions.update({ ...DEFAULT_STATE, customPlaces: [{ ...base, id: "personal-test" }], saved: ["personal-test", "amber-fort"], notes: { "personal-test": "private", "amber-fort": "keep" }, visits: { "personal-test": { date: "2026-12-05", rating: 4 } }, journal: [{ id: "personal-memory", placeId: "personal-test", caption: "garden", date: "2026-12-05" }, { id: "other-memory", caption: "keep", date: "2026-12-05" }] }));
    const { result, unmount } = renderHook(() => useApp((s) => s));
    act(() => actions.deletePlace("personal-test"));
    expect(result.current.customPlaces).toEqual([]);
    expect(result.current.saved).toEqual(["amber-fort"]);
    expect(result.current.visits["personal-test"]).toBeUndefined();
    expect(result.current.notes).toEqual({ "amber-fort": "keep" });
    expect(result.current.journal.map((j) => j.id)).toEqual(["other-memory"]);
    unmount();
  });
});