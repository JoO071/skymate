/**
 * Browser speech, no server involved.
 * Dictation uses the Web Speech API where the browser ships it (Chrome, Edge, Safari);
 * read-aloud uses speechSynthesis, which every current browser has. Both degrade to
 * nothing rather than breaking the chat.
 */

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>>; resultIndex: number }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

const recognitionCtor = (): (new () => RecognitionLike) | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canDictate = () => Boolean(recognitionCtor());
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Language tag the speech engines understand, from the app language. */
export const speechLang = (lang: string) => (lang === "ar" ? "ar-EG" : lang === "fr" ? "fr-FR" : "en-US");

/** Starts dictation; returns a stop function, or undefined when the browser has no recogniser. */
export function dictate(lang: string, onText: (text: string, final: boolean) => void, onEnd: () => void) {
  const Ctor = recognitionCtor();
  if (!Ctor) return undefined;
  const recognition = new Ctor();
  recognition.lang = speechLang(lang);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.onresult = (event) => {
    let text = "";
    let final = false;
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const alternative = event.results[i]?.[0];
      if (alternative) text += alternative.transcript;
      if (i === event.results.length - 1) final = true;
    }
    if (text.trim()) onText(text.trim(), final);
  };
  recognition.onerror = () => onEnd();
  recognition.onend = () => onEnd();
  recognition.start();
  return () => recognition.stop();
}

/** Reads a reply out loud, replacing anything already being read. */
export function speak(text: string, lang: string) {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLang(lang);
  utterance.rate = 1;
  utterance.onend = () => {};
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
}
