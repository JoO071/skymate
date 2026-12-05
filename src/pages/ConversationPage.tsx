import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Loader2, Mic, Volume2 } from "lucide-react";
import { phraseLanguages } from "../data/phrases";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Select, Textarea } from "../components/ui/fields";
import { PageHeader } from "../components/ui/PageHeader";

const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
const languages = [
  { code: "en", name: "English" },
  ...phraseLanguages.map((l) => ({ code: l.code, name: l.name })),
];

function lookup(from: string, to: string, text: string): string | null {
  const needle = text.trim().toLowerCase();
  if (!needle) return null;
  if (from === to) return text;
  if (from === "en") {
    const target = phraseLanguages.find((l) => l.code === to);
    const hit = target?.phrases.find((p) => p.en.toLowerCase() === needle);
    return hit ? hit.text : null;
  }
  if (to === "en") {
    const source = phraseLanguages.find((l) => l.code === from);
    const hit = source?.phrases.find((p) => p.text.toLowerCase() === needle);
    return hit ? hit.en : null;
  }
  const viaEnglish = lookup(from, "en", text);
  return viaEnglish ? lookup("en", to, viaEnglish) : null;
}

interface RecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface Recognition {
  lang: string;
  start(): void;
  abort(): void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

export function ConversationPage() {
  const { m } = useI18n();
  const [codes, setCodes] = useState(["en", "ar"]);
  const [texts, setTexts] = useState(["Hello", ""]);
  const [busy, setBusy] = useState<number | null>(null);
  const [listening, setListening] = useState<number | null>(null);
  const [error, setError] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      recognition.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = (text: string, code: string) => {
    if (!window.speechSynthesis) {
      setError(m.conversation.voiceUnavailable);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = code;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const translate = (side: number, input = texts[side] ?? "") => {
    if (!input.trim()) return;
    const from = codes[side] ?? "en";
    const to = codes[1 - side] ?? "ar";
    setBusy(side);
    setError("");
    const result = lookup(from, to, input);
    window.setTimeout(() => {
      if (!active.current) return;
      if (result === null) {
        setError(m.conversation.notFound);
      } else {
        setTexts((values) => values.map((value, index) => (index === 1 - side ? result : index === side ? input : value)));
        actions.recordTranslation({ lang: `${from}-${to}`, text: input, result });
      }
      setBusy(null);
    }, 250);
  };

  const listen = (side: number) => {
    if (listening === side) {
      recognition.current?.abort();
      setListening(null);
      return;
    }
    recognition.current?.abort();
    const scope = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
    if (!Ctor) {
      setError(m.conversation.voiceUnavailable);
      return;
    }
    const instance = new Ctor();
    recognition.current = instance;
    instance.lang = codes[side] ?? "en";
    instance.onresult = (event) => {
      const input = event.results[0]?.[0]?.transcript;
      if (input && active.current) translate(side, input);
    };
    instance.onend = () => {
      if (active.current && recognition.current === instance) setListening(null);
    };
    instance.onerror = () => {
      if (active.current) {
        setListening(null);
        setError(m.conversation.micDenied);
      }
    };
    try {
      setListening(side);
      instance.start();
    } catch {
      setListening(null);
      setError(m.conversation.micStart);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow={m.conversation.eyebrow} title={m.conversation.title} />
        <Button
          size="icon"
          variant="outline"
          title={m.conversation.swap}
          aria-label={m.conversation.swap}
          disabled={busy !== null || listening !== null}
          onClick={() => {
            setCodes([...codes].reverse());
            setTexts([...texts].reverse());
          }}
        >
          <ArrowLeftRight className="h-4 w-4" />
        </Button>
      </div>

      <p className="rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{m.conversation.demo}</p>

      <div className="grid gap-6 md:grid-cols-2">
        {[0, 1].map((side) => (
          <section key={side} className="space-y-4 border-t pt-5">
            <label className="block text-sm font-semibold">
              {side === 0 ? m.conversation.yourLanguage : m.conversation.theirLanguage}
              <Select
                className="mt-2 w-full"
                aria-label={side === 0 ? m.conversation.yourLanguage : m.conversation.theirLanguage}
                value={codes[side]}
                onChange={(e) => {
                  setCodes((values) => values.map((code, index) => (index === side ? e.target.value : code)));
                  setTexts(["", ""]);
                  setError("");
                }}
              >
                {languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
              </Select>
            </label>
            <Textarea
              aria-label={side === 0 ? m.conversation.yourWords : m.conversation.theirWords}
              dir={RTL_LANGS.has(codes[side] ?? "") ? "rtl" : "ltr"}
              value={texts[side] ?? ""}
              maxLength={500}
              className="min-h-48 text-lg"
              onChange={(e) => setTexts((values) => values.map((text, index) => (index === side ? e.target.value : text)))}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="icon"
                variant={listening === side ? "sun" : "outline"}
                aria-label={side === 0 ? m.conversation.yourMic : m.conversation.theirMic}
                aria-pressed={listening === side}
                disabled={busy !== null}
                onClick={() => listen(side)}
              >
                <Mic className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label={side === 0 ? m.conversation.speakYour : m.conversation.speakTheir}
                disabled={!texts[side]}
                onClick={() => speak(texts[side] ?? "", codes[side] ?? "en")}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button disabled={busy !== null || listening !== null || !texts[side]?.trim()} onClick={() => translate(side)}>
                {busy === side && <Loader2 className="h-4 w-4 animate-spin" />}
                {side === 0 ? m.conversation.translateRight : m.conversation.translateLeft}
              </Button>
            </div>
          </section>
        ))}
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
