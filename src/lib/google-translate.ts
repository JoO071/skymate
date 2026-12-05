import type { TranslateRequest, TranslateResult } from "./translator";

/** Same public endpoint the Flutter app's online mode uses. Google blocks it from servers, so it runs from the traveller's browser; no key is involved. */
export function parseGoogleResponse(json: unknown): string {
  if (!Array.isArray(json) || !Array.isArray(json[0])) throw new Error("Unexpected translation response");
  const text = (json[0] as unknown[]).map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : "")).join("");
  if (!text.trim()) throw new Error("Empty translation");
  return text;
}
export async function googleTranslate(input: TranslateRequest): Promise<TranslateResult> {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.search = new URLSearchParams({ client: "gtx", sl: input.from || "auto", tl: input.to, dt: "t", q: input.text }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: "omit" });
  if (!response.ok) throw new Error("Online translation unavailable");
  return { text: parseGoogleResponse(await response.json()), mode: "live" } as TranslateResult;
}
