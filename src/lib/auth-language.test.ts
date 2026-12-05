import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { normalizeAuthLanguage, useAuthLanguage } from "./auth-language";
import { actions } from "./store";

describe("Account language preference", () => {
  it("keeps existing records without a language on the English default", () => {
    expect(normalizeAuthLanguage(undefined)).toBe("en");
    expect(normalizeAuthLanguage("unsupported")).toBe("en");
    expect(normalizeAuthLanguage("ar")).toBe("ar");
  });
  it("persists the chosen language without deleting existing personal data", () => {
    act(() => actions.update({ name: "Existing traveller", saved: ["amber-fort"], authLanguage: "en" }));
    const { result, unmount } = renderHook(() => useAuthLanguage());
    act(() => result.current.setLanguage("ar"));
    const persisted = JSON.parse(localStorage.getItem("travel-explorer:v1") ?? "{}");
    expect(persisted.authLanguage).toBe("ar");
    expect(persisted.name).toBe("Existing traveller");
    expect(persisted.saved).toEqual(["amber-fort"]);
    unmount();
    const second = renderHook(() => useAuthLanguage());
    expect(second.result.current.language).toBe("ar");
    second.unmount();
  });
});