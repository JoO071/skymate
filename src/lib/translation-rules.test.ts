import { describe, expect, it } from "vitest";
import { translationRequestSchema } from "./translation-rules";
import { demoTranslator } from "./translator";

describe("text translation", () => {
  it("accepts automatic source detection but never an automatic target", () => {
    expect(translationRequestSchema.parse({ text: "مرحبا", from: "auto", to: "en" }).from).toBe("auto");
    expect(translationRequestSchema.safeParse({ text: "مرحبا", from: "en", to: "auto" }).success).toBe(false);
  });
  it("accepts text only and rejects empty, oversized and unsupported requests", () => {
    for (const text of ["", " ", "a".repeat(501)]) expect(translationRequestSchema.safeParse({ text, from: "ar", to: "en" }).success).toBe(false);
    expect(translationRequestSchema.safeParse({ text: "hello", from: "invalid", to: "en" }).success).toBe(false);
    expect(translationRequestSchema.parse({ text: "a".repeat(500), from: "ar", to: "en" }).text).toHaveLength(500);
  });
  it("retains offline phrase translation without claiming arbitrary offline coverage", async () => {
    expect(await demoTranslator.translate({ text: "Thank you", from: "en", to: "ar" })).toEqual({ text: "شكرا", mode: "demo" });
    await expect(demoTranslator.translate({ text: "Book two rooms tomorrow", from: "en", to: "ar" })).rejects.toThrow();
  });
});