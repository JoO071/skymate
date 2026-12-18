import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { localeFor, requestMicrophone, startVoiceInput, voiceMessage } from "./voice";

type Handler = ((event: never) => void) | null;

class FakeRecognition {
  static instances: FakeRecognition[] = [];
  static availableState = "unavailable";
  static throwOnStart = false;
  lang = "";
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  processLocally = false;
  onresult: Handler = null;
  onerror: Handler = null;
  onend: Handler = null;
  onstart: Handler = null;
  constructor() { FakeRecognition.instances.push(this); }
  static async available() { return FakeRecognition.availableState; }
  start() {
    if (FakeRecognition.throwOnStart) throw new Error("nope");
    this.emit("onstart", {});
  }
  stop() { this.emit("onend", {}); }
  abort() { /* nothing to release in the fake */ }
  emit(name: "onstart" | "onend", payload: unknown) {
    const handler = this[name] as unknown as ((event: unknown) => void) | null;
    handler?.(payload);
  }
  error(code: string) {
    (this.onerror as unknown as (event: { error: string }) => void)?.({ error: code });
    this.emit("onend", {});
  }
  result(transcript: string, isFinal = true) {
    const results = Object.assign([[{ transcript }]], { length: 1 });
    (this.onresult as unknown as (event: { resultIndex: number; results: unknown }) => void)?.({ resultIndex: 0, results });
    if (isFinal) this.emit("onend", {});
  }
}

function installRecognition() {
  FakeRecognition.instances = [];
  FakeRecognition.availableState = "unavailable";
  FakeRecognition.throwOnStart = false;
  (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = FakeRecognition;
}

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
  installRecognition();
});

afterEach(() => {
  vi.useRealTimers();
  delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  delete (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
  vi.restoreAllMocks();
});

describe("voice input", () => {
  it("asks every engine for a full locale, never a bare language code", () => {
    expect(localeFor("ar")).toBe("ar-EG");
    expect(localeFor("en")).toBe("en-US");
    expect(localeFor("zh-TW")).toBe("zh-TW");
    expect(localeFor("auto", "fr-FR")).toBe("fr-FR");
    expect(localeFor("xx")).toBe("xx");
  });

  it("gives every failure a sentence the page can show, and silence for a cancel", () => {
    for (const failure of ["unsupported", "insecure", "blocked", "no-device", "busy", "no-speech", "network", "language", "silent"] as const) {
      expect(voiceMessage(failure).length).toBeGreaterThan(10);
    }
    expect(voiceMessage("aborted")).toBe("");
  });

  it("turns a blocked microphone into one plain reason", async () => {
    const getUserMedia = vi.fn().mockRejectedValue(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    await expect(requestMicrophone()).resolves.toBe("blocked");
  });

  it("reports a missing microphone separately from a blocked one", async () => {
    const getUserMedia = vi.fn().mockRejectedValue(Object.assign(new Error("none"), { name: "NotFoundError" }));
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    await expect(requestMicrophone()).resolves.toBe("no-device");
  });

  it("releases the microphone it opened for the permission check", async () => {
    const stop = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    await expect(requestMicrophone()).resolves.toBeNull();
    expect(stop).toHaveBeenCalled();
  });

  it("says so when the browser has no speech recognition at all", () => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    const done = vi.fn();
    startVoiceInput({ lang: "ar", onDone: done });
    expect(done).toHaveBeenCalledWith({ failure: "unsupported" });
  });

  it("hands back what was heard", () => {
    const done = vi.fn();
    startVoiceInput({ lang: "ar", onDone: done });
    FakeRecognition.instances[0]?.result("مرحبا");
    expect(done).toHaveBeenCalledWith({ text: "مرحبا" });
  });

  it("never leaves the button waiting when the recogniser stays silent", () => {
    vi.spyOn(FakeRecognition.prototype, "start").mockImplementation(() => { /* no events at all */ });
    const done = vi.fn();
    const states: string[] = [];
    startVoiceInput({ lang: "en", onDone: done, onState: (state) => states.push(state), startTimeoutMs: 2000 });
    vi.advanceTimersByTime(2001);
    expect(done).toHaveBeenCalledWith({ failure: "silent" });
    expect(states.at(-1)).toBe("idle");
  });

  it("maps the browser's own error codes", () => {
    const done = vi.fn();
    startVoiceInput({ lang: "ar", onDone: done });
    FakeRecognition.instances[0]?.error("not-allowed");
    expect(done).toHaveBeenCalledWith({ failure: "blocked" });
  });

  it("tries the on-device engine when the cloud service fails, and uses it when it can", async () => {
    FakeRecognition.availableState = "available";
    const done = vi.fn();
    startVoiceInput({ lang: "ar", onDone: done });
    FakeRecognition.instances[0]?.error("network");
    await vi.advanceTimersByTimeAsync(0);
    const retry = FakeRecognition.instances[1];
    expect(retry?.processLocally).toBe(true);
    expect(retry?.lang).toBe("ar-EG");
    retry?.result("أهلا");
    expect(done).toHaveBeenCalledWith({ text: "أهلا" });
  });

  it("reports the cloud failure when the device cannot listen either", async () => {
    FakeRecognition.availableState = "unavailable";
    const done = vi.fn();
    startVoiceInput({ lang: "ar", onDone: done });
    FakeRecognition.instances[0]?.error("network");
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toHaveBeenCalledWith({ failure: "network" });
  });

  it("keeps the words already heard when the user stops it", () => {
    const done = vi.fn();
    const handle = startVoiceInput({ lang: "en", onDone: done });
    FakeRecognition.instances[0]?.result("hello there", false);
    handle.stop();
    expect(done).toHaveBeenCalledWith({ text: "hello there" });
  });
});
