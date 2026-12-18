/**
 * Voice input for the translator pages.
 *
 * Browsers expose speech very differently. Chrome sends the audio to Google's speech service and
 * needs a working connection; Firefox only recognises on the device and needs a downloaded
 * language pack; some builds expose the constructor and then never fire a single event. The page
 * used to trust the browser alone, so on a computer it either showed an iPhone-only hint or sat on
 * "Listening" for ever. This module asks for the microphone first, watches the recogniser, and
 * turns every outcome into one plain reason the page can show.
 */

export type VoiceFailure = "unsupported" | "insecure" | "blocked" | "no-device" | "busy" | "no-speech" | "network" | "language" | "silent" | "aborted";
export type VoiceState = "idle" | "starting" | "listening" | "preparing";

interface RecognitionEventLike { resultIndex?: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type RecognitionCtor = (new () => RecognitionLike) & {
  available?: (options: { langs: string[] }) => Promise<string>;
  install?: (options: { langs: string[] }) => Promise<boolean>;
};

/** Language codes the speech engines know, as full locales. A bare code is rejected by some. */
const LOCALES: Record<string, string> = {
  ar: "ar-EG", en: "en-US", fr: "fr-FR", es: "es-ES", de: "de-DE", it: "it-IT", pt: "pt-PT", ru: "ru-RU",
  tr: "tr-TR", hi: "hi-IN", ur: "ur-PK", fa: "fa-IR", he: "he-IL", nl: "nl-NL", pl: "pl-PL", sv: "sv-SE",
  da: "da-DK", no: "nb-NO", fi: "fi-FI", el: "el-GR", cs: "cs-CZ", ro: "ro-RO", hu: "hu-HU", uk: "uk-UA",
  bg: "bg-BG", hr: "hr-HR", sr: "sr-RS", sk: "sk-SK", sl: "sl-SI", lt: "lt-LT", lv: "lv-LV", et: "et-EE",
  id: "id-ID", ms: "ms-MY", th: "th-TH", vi: "vi-VN", ja: "ja-JP", ko: "ko-KR", zh: "zh-CN", "zh-TW": "zh-TW",
  bn: "bn-BD", ta: "ta-IN", te: "te-IN", mr: "mr-IN", gu: "gu-IN", kn: "kn-IN", ml: "ml-IN", pa: "pa-IN",
  ne: "ne-NP", si: "si-LK", km: "km-KH", lo: "lo-LA", my: "my-MM", ka: "ka-GE", hy: "hy-AM", az: "az-AZ",
  kk: "kk-KZ", uz: "uz-UZ", mn: "mn-MN", am: "am-ET", so: "so-SO", ha: "ha-NG", yo: "yo-NG", ig: "ig-NG",
  zu: "zu-ZA", af: "af-ZA", sq: "sq-AL", mk: "mk-MK", bs: "bs-BA", ca: "ca-ES", gl: "gl-ES", eu: "eu-ES",
  is: "is-IS", ga: "ga-IE", cy: "cy-GB", mt: "mt-MT", lb: "lb-LU", sw: "sw-KE", tl: "fil-PH", fil: "fil-PH",
};

/** "ar" becomes "ar-EG" so every engine accepts it; a code that already names a region is kept. */
export function localeFor(code: string, fallback = "en-US"): string {
  const value = code.trim();
  if (!value || value === "auto") return fallback;
  if (value.includes("-")) return value;
  return LOCALES[value.toLowerCase()] ?? value;
}

/** The plain reason shown under the box, in the site's own words. */
export function voiceMessage(failure: VoiceFailure): string {
  switch (failure) {
    case "insecure": return "Voice input needs a secure (https) page. Open the site over https, or type your text instead.";
    case "unsupported": return "This browser cannot listen to speech. On a computer use Chrome, Edge or Firefox, on iPhone use Safari, or type your text instead.";
    case "blocked": return "The microphone is blocked for this site. Click the padlock (or the microphone icon) in the address bar, allow the microphone, then tap the mic again.";
    case "no-device": return "No microphone was found. Connect or enable a microphone, then tap the mic again.";
    case "busy": return "Another app is using the microphone. Close it and try again.";
    case "network": return "The browser's speech service did not answer. Chrome sends the audio to Google, so it needs a working connection; check it, or type your text instead.";
    case "language": return "This browser cannot listen in the chosen language. Pick another language, or type your text instead.";
    case "silent": return "Voice input did not start. Tap the mic once more, or type your text instead.";
    case "no-speech": return "I did not hear anything. Tap the mic, wait a moment, then speak clearly.";
    default: return "";
  }
}

export function recognitionConstructor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

/**
 * Asks the browser for the microphone before any recognition starts. This is what makes the
 * permission prompt appear once, and it separates "blocked" or "no device" from "the speech
 * service failed" - the browser's own error codes alone cannot tell them apart.
 */
export async function requestMicrophone(): Promise<VoiceFailure | null> {
  if (typeof window === "undefined") return "unsupported";
  if (!window.isSecureContext) return "insecure";
  if (!navigator.mediaDevices?.getUserMedia) return "unsupported";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) track.stop();
    return null;
  } catch (error) {
    const name = (error as { name?: string } | null)?.name ?? "";
    if (name === "NotAllowedError" || name === "SecurityError") return "blocked";
    if (name === "NotFoundError" || name === "OverconstrainedError") return "no-device";
    if (name === "NotReadableError" || name === "AbortError") return "busy";
    return "unsupported";
  }
}

/** Whether this browser can recognise on the device, which works without Google's service. */
export async function onDeviceSpeech(locale: string): Promise<"available" | "downloadable" | "downloading" | "unavailable" | "unknown"> {
  const Ctor = recognitionConstructor();
  if (!Ctor?.available) return "unknown";
  try { return (await Ctor.available({ langs: [locale] })) as "available" | "downloadable" | "downloading" | "unavailable" | "unknown"; }
  catch { return "unknown"; }
}

export interface VoiceOptions {
  /** Language code from the page, such as "ar" or "en". */
  lang: string;
  onState?: (state: VoiceState) => void;
  onPartial?: (text: string) => void;
  onDone: (outcome: { text: string } | { failure: VoiceFailure }) => void;
  /** How long to wait for the recogniser to actually start. */
  startTimeoutMs?: number;
  /** How long to wait for words once it has started. */
  silenceTimeoutMs?: number;
}

/**
 * Starts one dictation. It never leaves the page waiting: if the recogniser stays silent it is
 * stopped and reported, and if the cloud service refuses it tries the on-device engine once.
 */
export function startVoiceInput(options: VoiceOptions): { stop: () => void } {
  const startTimeoutMs = options.startTimeoutMs ?? 4000;
  const silenceTimeoutMs = options.silenceTimeoutMs ?? 15000;
  const locale = localeFor(options.lang);
  let finished = false;
  let retrying = false;
  let started = false;
  let heard = "";
  let current: RecognitionLike | null = null;
  let startTimer: ReturnType<typeof setTimeout> | null = null;
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;

  const clearTimers = () => {
    if (startTimer) { clearTimeout(startTimer); startTimer = null; }
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
  };
  const finish = (outcome: { text: string } | { failure: VoiceFailure }) => {
    if (finished) return;
    finished = true;
    clearTimers();
    try { current?.abort(); } catch { /* already gone */ }
    options.onState?.("idle");
    options.onDone(outcome);
  };
  const stop = () => finish(heard ? { text: heard } : { failure: "aborted" });

  const attempt = (local: boolean) => {
    const Ctor = recognitionConstructor();
    if (!Ctor) { finish({ failure: "unsupported" }); return; }
    let recognition: RecognitionLike;
    try { recognition = new Ctor(); } catch { finish({ failure: "unsupported" }); return; }
    current = recognition;
    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    if (local) recognition.processLocally = true;

    startTimer = setTimeout(() => { if (!started) finish({ failure: "silent" }); }, startTimeoutMs);
    silenceTimer = setTimeout(() => { if (started) finish(heard ? { text: heard } : { failure: "no-speech" }); }, silenceTimeoutMs + startTimeoutMs);

    recognition.onstart = () => {
      started = true;
      if (startTimer) { clearTimeout(startTimer); startTimer = null; }
      options.onState?.("listening");
    };
    recognition.onresult = (event) => {
      let said = "";
      for (let i = event.resultIndex ?? 0; i < event.results.length; i += 1) said += event.results[i]?.[0]?.transcript ?? "";
      if (said) { heard = said; options.onPartial?.(said); }
    };
    recognition.onerror = (event) => {
      const code = event.error ?? "";
      if (code === "aborted") { finish(heard ? { text: heard } : { failure: "aborted" }); return; }
      if (code === "no-speech") { finish({ failure: "no-speech" }); return; }
      const failure: VoiceFailure = code === "not-allowed" || code === "service-not-allowed" ? "blocked"
        : code === "audio-capture" ? "no-device"
        : code === "language-not-supported" ? "language"
        : code === "network" ? "network"
        : "silent";
      // The cloud service refused (or cannot speak this language): try the on-device engine once.
      if (!local && (failure === "network" || failure === "language")) {
        void retryOnDevice(failure);
        return;
      }
      finish({ failure });
    };
    recognition.onend = () => {
      if (retrying) return;
      if (!finished && !heard) finish({ failure: started ? "no-speech" : "silent" });
      else if (!finished) finish({ text: heard });
    };
    try { recognition.start(); options.onState?.("starting"); }
    catch { finish({ failure: "silent" }); }
  };

  const retryOnDevice = async (original: VoiceFailure) => {
    if (finished) return;
    retrying = true;
    clearTimers();
    try { current?.abort(); } catch { /* already gone */ }
    options.onState?.("preparing");
    const Ctor = recognitionConstructor();
    const state = await onDeviceSpeech(locale);
    if (state === "downloadable" && Ctor?.install) {
      try { await Ctor.install({ langs: [locale] }); } catch { /* fall through to the message */ }
    }
    const after = await onDeviceSpeech(locale);
    if (finished) return;
    if (after === "available" || state === "available") { retrying = false; started = false; heard = ""; attempt(true); return; }
    finish({ failure: original });
  };

  attempt(false);
  return { stop };
}
