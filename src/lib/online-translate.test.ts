import { afterEach, describe, expect, it, vi } from "vitest";
import {
  chunkForMyMemory,
  onlineTranslate,
  parseClients5Response,
  parseGoogleResponse,
  parseMyMemoryResponse,
  translationFailureMessage,
  TranslationUnavailableError,
} from "./online-translate";

function response(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function stubFetch(handler: (url: string) => Response | Promise<Response>) {
  const calls: string[] = [];
  const mock = vi.fn(async (input: unknown) => {
    const url = String(input);
    calls.push(url);
    return handler(url);
  });
  vi.stubGlobal("fetch", mock);
  return calls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("google translate parser", () => {
  it("joins every translated sentence", () => {
    expect(
      parseGoogleResponse([
        [
          ["Hello. ", "مرحبا. "],
          ["How are you?", "كيف حالك؟"],
        ],
      ]),
    ).toBe("Hello. How are you?");
  });
  it("rejects unexpected or empty responses", () => {
    expect(() => parseGoogleResponse("<html>")).toThrow();
    expect(() => parseGoogleResponse([[["", "x"]]])).toThrow();
  });
});

describe("second Google host parser", () => {
  it("reads a plain sentence list", () => {
    expect(parseClients5Response(["Welcome"])).toBe("Welcome");
  });
  it("reads the detected-language shape", () => {
    expect(parseClients5Response([["Hello, how are you", "ar"]])).toBe("Hello, how are you");
  });
  it("rejects anything else", () => {
    expect(() => parseClients5Response({ error: "nope" })).toThrow();
    expect(() => parseClients5Response([""])).toThrow();
  });
});

describe("mymemory parser", () => {
  it("reads the translated text and decodes entities", () => {
    expect(
      parseMyMemoryResponse({
        responseData: { translatedText: "Don&#39;t &quot;worry&quot;" },
        responseStatus: 200,
      }),
    ).toBe('Don\'t "worry"');
  });
  it("treats the quota warning as a rate limit, not a translation", () => {
    expect(() =>
      parseMyMemoryResponse({
        responseData: {
          translatedText: "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY",
        },
        responseStatus: 200,
      }),
    ).toThrow(TranslationUnavailableError);
    try {
      parseMyMemoryResponse({
        responseData: { translatedText: "MYMEMORY WARNING: QUOTA" },
        responseStatus: 200,
      });
    } catch (error) {
      expect((error as TranslationUnavailableError).reason).toBe("limited");
    }
  });
  it("rejects an error status", () => {
    expect(() =>
      parseMyMemoryResponse({ responseData: { translatedText: "" }, responseStatus: 403 }),
    ).toThrow();
  });
});

describe("mymemory chunking", () => {
  const bytes = (text: string) => new TextEncoder().encode(text).length;
  it("leaves short text alone", () => {
    expect(chunkForMyMemory("hello there")).toEqual(["hello there"]);
  });
  it("splits long Arabic text under the byte limit without losing words", () => {
    const text =
      "أهلا وسهلا بكم في مصر. أريد أن أحجز غرفة لليلتين من فضلك، وهل الإفطار مشمول في السعر؟ وأين أقرب محطة مترو من هنا؟ شكرا جزيلا على مساعدتك.".repeat(
        3,
      );
    const chunks = chunkForMyMemory(text, 200);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) expect(bytes(chunk)).toBeLessThanOrEqual(200);
    expect(chunks.join(" ").split(/\s+/)).toEqual(text.split(/\s+/));
  });
});

describe("online translation fallbacks", () => {
  it("uses the first provider when it answers", async () => {
    const calls = stubFetch(() => response([[["Welcome", "مرحبا", null, null, 10]]]));
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).resolves.toEqual({
      text: "Welcome",
      mode: "live",
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain("translate.googleapis.com");
    expect(calls[0]).toContain("sl=ar");
    expect(calls[0]).toContain("tl=en");
  });

  it("moves to the second Google host when the first one is rate limited", async () => {
    const calls = stubFetch((url) =>
      url.includes("translate.googleapis.com") ? response("Sorry...", 429) : response(["Welcome"]),
    );
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).resolves.toEqual({
      text: "Welcome",
      mode: "live",
    });
    expect(calls[1]).toContain("clients5.google.com");
  });

  it("falls back to MyMemory when both Google hosts refuse", async () => {
    const calls = stubFetch((url) =>
      url.includes("mymemory")
        ? response({ responseData: { translatedText: "Welcome" }, responseStatus: 200 })
        : response("nope", 429),
    );
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).resolves.toEqual({
      text: "Welcome",
      mode: "live",
    });
    expect(calls).toHaveLength(3);
    expect(calls[2]).toContain("langpair=ar%7Cen");
  });

  it("sends long text to MyMemory in pieces", async () => {
    const calls = stubFetch(() =>
      response({ responseData: { translatedText: "part" }, responseStatus: 200 }),
    );
    const result = await onlineTranslate({ text: "مرحبا ".repeat(80), from: "ar", to: "en" });
    expect(calls.filter((url) => url.includes("mymemory")).length).toBeGreaterThan(1);
    expect(result.text).toBe(
      Array.from({ length: result.text.split(" ").length }, () => "part").join(" "),
    );
  });

  it("reports a rate limit when every provider answers 429", async () => {
    stubFetch(() => response("slow down", 429));
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).rejects.toMatchObject({
      reason: "limited",
    });
  });

  it("reports the network when nothing answers at all", async () => {
    stubFetch(() => {
      throw new TypeError("Failed to fetch");
    });
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).rejects.toMatchObject({
      reason: "network",
    });
  });

  it("reports an unreadable answer as unavailable", async () => {
    stubFetch(() => response({ unexpected: true }));
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).rejects.toMatchObject({
      reason: "unavailable",
    });
  });

  it("skips the network entirely when the device is offline", async () => {
    const calls = stubFetch(() => response([["Welcome", "مرحبا"]]));
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    await expect(onlineTranslate({ text: "مرحبا", from: "ar", to: "en" })).rejects.toMatchObject({
      reason: "offline",
    });
    expect(calls).toHaveLength(0);
  });
});

describe("failure messages", () => {
  it("says something different for each reason", () => {
    const messages = (["offline", "network", "limited", "unavailable"] as const).map((reason) =>
      translationFailureMessage(new TranslationUnavailableError(reason)),
    );
    expect(new Set(messages).size).toBe(4);
    expect(translationFailureMessage(new Error("boom"))).toBe(
      "Translation unavailable. Please try again.",
    );
  });
});
