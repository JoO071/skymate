// Online translation, run from the traveller's browser so no key ships with the site.
//
// Google's public endpoint is unauthenticated and rate-limits by IP: a whole
// mobile carrier's customers share a few addresses, so the first request can
// come back 429 (or a consent page) with no warning. One provider and one
// attempt therefore turns into "Google Translate is not reachable" for real
// users. Each provider below is tried in order until one answers; only when all
// of them fail does the page report a failure, and it reports which kind.
import type { TranslateRequest, TranslateResult } from "./translator";

export type TranslationFailure = "offline" | "network" | "limited" | "unavailable";

export class TranslationUnavailableError extends Error {
  readonly reason: TranslationFailure;
  constructor(reason: TranslationFailure, message = "Online translation failed") {
    super(message);
    this.name = "TranslationUnavailableError";
    this.reason = reason;
  }
}

/** Per-attempt ceiling. Three attempts in a row must still end faster than a user gives up on. */
const ATTEMPT_TIMEOUT_MS = 6000;
/** MyMemory rejects a `q` longer than 500 bytes, so long text is sent in pieces. */
const MYMEMORY_CHUNK_BYTES = 420;
const MYMEMORY_MAX_CHUNKS = 6;

function attemptTimeout() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  return { signal: controller.signal, done: () => clearTimeout(timer) };
}

function utf8Length(text: string): number {
  let bytes = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/** The `translate_a/single` shape: one entry per sentence, `[translated, original, ...]`. */
export function parseGoogleResponse(json: unknown): string {
  if (!Array.isArray(json) || !Array.isArray(json[0]))
    throw new Error("Unexpected translation response");
  const text = (json[0] as unknown[])
    .map((part) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
    .join("");
  if (!text.trim()) throw new Error("Empty translation");
  return text;
}

/** The `dict-chrome-ex` shape: `["text"]`, or `[["text", "detected"]]` when the source language is auto. */
export function parseClients5Response(json: unknown): string {
  if (!Array.isArray(json)) throw new Error("Unexpected translation response");
  const parts = json
    .map((item) =>
      typeof item === "string"
        ? item
        : Array.isArray(item) && typeof item[0] === "string"
          ? item[0]
          : "",
    )
    .filter((part) => part.length > 0);
  const text = (parts.length === 1 ? parts[0]! : parts.join(" ")).trim();
  if (!text) throw new Error("Empty translation");
  return text;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** The MyMemory shape: `{responseData: {translatedText}}`, with the quota warning delivered as the translation itself. */
export function parseMyMemoryResponse(json: unknown): string {
  const body = json as {
    responseData?: { translatedText?: unknown };
    responseStatus?: unknown;
  } | null;
  const raw =
    typeof body?.responseData?.translatedText === "string" ? body.responseData.translatedText : "";
  const status = typeof body?.responseStatus === "number" ? body.responseStatus : 200;
  if (status === 429 || /MYMEMORY WARNING|QUOTA/i.test(raw))
    throw new TranslationUnavailableError("limited");
  const text = decodeEntities(raw).trim();
  if (status !== 200 || !text) throw new TranslationUnavailableError("unavailable");
  return text;
}

/** Split text into pieces MyMemory accepts, preferring sentence ends and never breaking a word. */
export function chunkForMyMemory(text: string, limit = MYMEMORY_CHUNK_BYTES): string[] {
  if (utf8Length(text) <= limit) return [text];
  const chunks: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (utf8Length(candidate) <= limit) {
      current = candidate;
      continue;
    }
    if (current) chunks.push(current);
    if (utf8Length(word) <= limit) {
      current = word;
      continue;
    }
    let piece = "";
    for (const character of word) {
      if (utf8Length(piece + character) > limit) {
        chunks.push(piece);
        piece = "";
      }
      piece += character;
    }
    current = piece;
  }
  if (current) chunks.push(current);
  return chunks;
}

/** One request, with the failure classified: no answer at all is "network", an answer we cannot use is "unavailable". */
async function requestJson(url: URL): Promise<unknown> {
  const timeout = attemptTimeout();
  try {
    const response = await fetch(url, { signal: timeout.signal, credentials: "omit" });
    if (response.status === 429 || response.status === 403)
      throw new TranslationUnavailableError("limited");
    if (!response.ok) throw new TranslationUnavailableError("unavailable");
    try {
      return await response.json();
    } catch {
      throw new TranslationUnavailableError("unavailable");
    }
  } catch (error) {
    if (error instanceof TranslationUnavailableError) throw error;
    throw new TranslationUnavailableError("network");
  } finally {
    timeout.done();
  }
}

function parseOrFail(parse: (json: unknown) => string, json: unknown): string {
  try {
    return parse(json);
  } catch (error) {
    if (error instanceof TranslationUnavailableError) throw error;
    throw new TranslationUnavailableError("unavailable");
  }
}

async function googleGtx(input: TranslateRequest): Promise<string> {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.search = new URLSearchParams({
    client: "gtx",
    sl: input.from || "auto",
    tl: input.to,
    dt: "t",
    q: input.text,
  }).toString();
  return parseOrFail(parseGoogleResponse, await requestJson(url));
}

async function googleClients5(input: TranslateRequest): Promise<string> {
  const url = new URL("https://clients5.google.com/translate_a/t");
  url.search = new URLSearchParams({
    client: "dict-chrome-ex",
    sl: input.from || "auto",
    tl: input.to,
    q: input.text,
  }).toString();
  return parseOrFail(parseClients5Response, await requestJson(url));
}

async function myMemory(input: TranslateRequest): Promise<string> {
  const source = !input.from || input.from === "auto" ? "Autodetect" : input.from;
  const chunks = chunkForMyMemory(input.text);
  if (chunks.length > MYMEMORY_MAX_CHUNKS) throw new TranslationUnavailableError("unavailable");
  const translated: string[] = [];
  for (const chunk of chunks) {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.search = new URLSearchParams({ q: chunk, langpair: `${source}|${input.to}` }).toString();
    translated.push(parseOrFail(parseMyMemoryResponse, await requestJson(url)));
  }
  return translated.join(" ");
}

type Provider = { id: string; translate: (input: TranslateRequest) => Promise<string> };

/** Order matters: Google's own endpoint gives the best segmentation, the second Google host is free of the same
 *  per-host limits, and MyMemory is a different company on different addresses when both Google hosts refuse. */
const PROVIDERS: Provider[] = [
  { id: "google", translate: googleGtx },
  { id: "google-clients5", translate: googleClients5 },
  { id: "mymemory", translate: myMemory },
];

function reasonFrom(error: unknown): TranslationFailure {
  return error instanceof TranslationUnavailableError ? error.reason : "network";
}

function strongest(failures: TranslationFailure[]): TranslationFailure {
  if (failures.length > 0 && failures.every((failure) => failure === "network")) return "network";
  if (failures.includes("limited")) return "limited";
  return "unavailable";
}

/** Try every provider in turn and return the first answer. Throws TranslationUnavailableError naming why they all failed. */
export async function onlineTranslate(input: TranslateRequest): Promise<TranslateResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    throw new TranslationUnavailableError("offline");
  const failures: TranslationFailure[] = [];
  for (const provider of PROVIDERS) {
    try {
      const text = await provider.translate(input);
      if (text.trim()) return { text, mode: "live" };
      failures.push("unavailable");
    } catch (error) {
      failures.push(reasonFrom(error));
    }
  }
  throw new TranslationUnavailableError(strongest(failures));
}

/** The English sentence for a failure, written as a translation key so the page can show it in Arabic too. */
export function translationFailureMessage(error: unknown): string {
  const reason = error instanceof TranslationUnavailableError ? error.reason : "unavailable";
  switch (reason) {
    case "offline":
      return "You are offline. Turn on Wi-Fi or mobile data, or use the offline phrases.";
    case "network":
      return "The translation service could not be reached from this connection. Check your internet and try again, or use the offline phrases.";
    case "limited":
      return "The translation service is limiting how many requests come from this network. Wait a minute and try again, or use the offline phrases.";
    default:
      return "Translation unavailable. Please try again.";
  }
}
