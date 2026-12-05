import { describe, expect, it } from "vitest";
import { parseGoogleResponse } from "./google-translate";
describe("google translate parser", () => {
  it("joins every translated sentence", () => { expect(parseGoogleResponse([[["Hello. ", "مرحبا. "], ["How are you?", "كيف حالك؟"]]])).toBe("Hello. How are you?"); });
  it("rejects unexpected or empty responses", () => { expect(() => parseGoogleResponse("<html>")).toThrow(); expect(() => parseGoogleResponse([[["", "x"]]])).toThrow(); });
});
