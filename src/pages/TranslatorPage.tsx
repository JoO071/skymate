import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeftRight, BookOpen, Copy, FlaskConical, Loader2, MessageCircle, Mic, Star, Trash2, Volume2 } from "lucide-react";
import { phraseLanguages } from "../data/phrases";
import { translate } from "../api/client";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Input, Select, Textarea } from "../components/ui/fields";
import { cn } from "../lib/cn";

const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
const SUGGESTIONS = [
  { en: "Hello", ar: "مرحبا" },
  { en: "Thank you", ar: "شكرا" },
  { en: "How much is this?", ar: "بكام ده؟" },
];
const newId = () => Math.random().toString(36).slice(2, 10);

/** English plus every language the offline phrasebook covers. */
const LANGUAGES = [{ code: "en", name: "English" }, ...phraseLanguages.map((l) => ({ code: l.code, name: l.name }))];

interface SR {
  lang: string;
  start(): void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
}

export function TranslatorPage() {
  const { m, lang } = useI18n();
  const history = useAppState((s) => s.translatorHistory);
  const favorites = useAppState((s) => s.translatorFavorites);
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("ar");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");
  const [tab, setTab] = useState<"history" | "favorites">("history");

  const nameOf = (code: string) => {
    const known = LANGUAGES.find((l) => l.code === code);
    if (lang === "ar") return new Intl.DisplayNames(["ar"], { type: "language" }).of(code) ?? known?.name ?? code;
    return known?.name ?? code;
  };

  async function run() {
    if (!text.trim()) return;
    setStatus("loading");
    setNotice("");
    const phrase = phraseLanguages.find((l) => l.code === to)?.phrases.find((p) => p.en.toLowerCase() === text.trim().toLowerCase());
    if (phrase) {
      setResult(phrase.text);
      setStatus("idle");
      actions.recordTranslation({ lang: to, text: text.trim(), result: phrase.text });
      return;
    }
    try {
      const translated = await translate(text.trim(), to);
      setResult(translated);
      setStatus("idle");
      actions.recordTranslation({ lang: to, text: text.trim(), result: translated });
    } catch {
      setResult("");
      setStatus("error");
    }
  }

  function speak(value: string, code: string) {
    if (!("speechSynthesis" in window)) {
      setNotice(m.translator.speechUnsupported);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = code;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function listen() {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) {
      setNotice(m.translator.voiceUnavailable);
      return;
    }
    const recognition = new Ctor();
    recognition.lang = from;
    setListening(true);
    recognition.onresult = (event) => setText(event.results[0]?.[0]?.transcript ?? "");
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setNotice(m.translator.voiceFailed);
    };
    try {
      recognition.start();
    } catch {
      setListening(false);
      setNotice(m.translator.voiceFailed);
    }
  }

  const favoritePhrases = phraseLanguages.flatMap((l) =>
    l.phrases.filter((p) => favorites.includes(`${l.code}:${p.en}`)).map((p) => ({ code: l.code, phrase: p })),
  );
  const query = historyQuery.trim().toLowerCase();
  const shownHistory = history.filter((h) => `${h.text} ${h.result} ${nameOf(h.lang)}`.toLowerCase().includes(query));
  const shownFavorites = favoritePhrases.filter((f) => `${f.phrase.en} ${f.phrase.text} ${nameOf(f.code)}`.toLowerCase().includes(query));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={m.translator.eyebrow} title={m.translator.title} />

      <nav aria-label={m.translator.tools} className="flex flex-wrap gap-2">
        <Button asChild variant="outline"><Link to="/phrasebook"><BookOpen />{m.translator.phrasebook}</Link></Button>
        <Button asChild variant="outline"><Link to="/conversation"><MessageCircle />{m.translator.conversation}</Link></Button>
      </nav>

      <p className="flex items-start gap-2 rounded-2xl bg-accent p-3 text-sm text-accent-foreground">
        <FlaskConical className="h-4 w-4 shrink-0" />
        <span><b>{m.translator.demoTitle}</b> {m.translator.demoText}</span>
      </p>

      <details className="border-y py-3">
        <summary className="cursor-pointer font-semibold">{m.translator.liveTitle}</summary>
        <p className="mt-2 text-sm text-muted-foreground">{m.translator.liveText}</p>
      </details>

      <div className="rounded-3xl bg-card p-4 shadow-soft sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Select aria-label={m.translator.from} value={from} onChange={(e) => { setFrom(e.target.value); setResult(""); setStatus("idle"); }}>
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{nameOf(l.code)}</option>)}
          </Select>
          <Button size="icon" variant="ghost" aria-label={m.translator.swap} onClick={() => { setFrom(to); setTo(from); if (result) { setText(result); setResult(text); } }}>
            <ArrowLeftRight />
          </Button>
          <Select aria-label={m.translator.to} value={to} onChange={(e) => { setTo(e.target.value); setResult(""); setStatus("idle"); }}>
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{nameOf(l.code)}</option>)}
          </Select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Textarea
              dir={RTL_LANGS.has(from) ? "rtl" : "ltr"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label={m.translator.sourceLabel}
              maxLength={500}
              className="min-h-36 rounded-2xl text-lg"
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void run(); }}
            />
            <div className="mt-2 flex items-center gap-1">
              <Button size="icon" variant={listening ? "default" : "ghost"} aria-label={listening ? m.translator.listening : m.translator.voice} aria-pressed={listening} onClick={listen}><Mic /></Button>
              <Button size="icon" variant="ghost" aria-label={m.translator.listenSource} onClick={() => speak(text, from)}><Volume2 /></Button>
              <span className="ms-auto text-xs text-muted-foreground">{text.length}/500</span>
              <Button onClick={() => void run()} disabled={!text.trim() || status === "loading"}>
                {status === "loading" && <Loader2 className="animate-spin" />}{m.translator.translate}
              </Button>
            </div>
          </div>
          <div className="flex min-h-36 flex-col rounded-2xl bg-secondary p-4" aria-live="polite">
            {status === "error" ? (
              <p className="flex items-center gap-2 text-destructive"><AlertCircle className="h-4 w-4" />{m.translator.notInPhrasebook}</p>
            ) : (
              <p dir={RTL_LANGS.has(to) ? "rtl" : "ltr"} className={cn("flex-1 text-lg text-secondary-foreground", !result && "opacity-60")}>
                {status === "loading" ? m.translator.translating : result || m.translator.resultPlaceholder}
              </p>
            )}
            {result && status === "idle" && (
              <div className="mt-2 flex gap-1">
                <Button size="icon" variant="ghost" aria-label={m.translator.copy} onClick={() => { if (!navigator.clipboard) { setNotice(m.translator.copyDenied); return; } void navigator.clipboard.writeText(result).then(() => setNotice(m.translator.copied)).catch(() => setNotice(m.translator.copyDenied)); }}><Copy /></Button>
                <Button size="icon" variant="ghost" aria-label={m.translator.listenResult} onClick={() => speak(result, to)}><Volume2 /></Button>
                <Button size="icon" variant="ghost" aria-label={m.translator.savePhrase} onClick={() => { actions.savePhrase({ id: newId(), original: text.trim(), translated: result, category: "Travel", language: to }); setNotice(m.translator.saved); }}><BookOpen /></Button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s.en} onClick={() => { setFrom("en"); setText(s.en); setResult(""); setStatus("idle"); }} className="h-9 rounded-full bg-muted px-3 text-xs font-medium hover:bg-secondary">
              {lang === "ar" ? s.ar : s.en}
            </button>
          ))}
        </div>
        {notice && <p className="mt-3 text-xs text-muted-foreground" role="status">{notice}</p>}
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          {(["history", "favorites"] as const).map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={cn("h-10 rounded-full px-4 text-sm font-medium", tab === t ? "bg-primary text-primary-foreground" : "bg-card shadow-soft")}>
              {t === "history" ? m.translator.history : m.translator.favorites}
            </button>
          ))}
          {history.length > 0 && (
            <Button size="sm" variant="ghost" className="ms-auto" onClick={() => actions.clearTranslatorHistory()}><Trash2 />{m.translator.clearHistory}</Button>
          )}
        </div>
        <Input aria-label={m.translator.searchHistory} value={historyQuery} onChange={(e) => setHistoryQuery(e.target.value)} placeholder={m.translator.searchHistory} className="mb-3" />

        {tab === "history" ? (
          shownHistory.length === 0 ? (
            <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground">{m.translator.emptyHistory}</p>
          ) : (
            <ul className="space-y-2">
              {shownHistory.map((h) => (
                <li key={h.id} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft">
                  <button className="min-w-0 flex-1 text-start" onClick={() => { setFrom("en"); setTo(h.lang); setText(h.text); setResult(h.result); setStatus("idle"); }}>
                    <p className="text-xs text-muted-foreground">{nameOf(h.lang)} · {h.date}</p>
                    <p className="truncate">{h.text}</p>
                    <p className="truncate font-semibold text-primary">{h.result}</p>
                  </button>
                  <Button size="icon" variant="ghost" aria-label={m.translator.favorite} onClick={() => actions.savePhrase({ id: newId(), original: h.text, translated: h.result, category: "Travel", language: h.lang })}><Star /></Button>
                </li>
              ))}
            </ul>
          )
        ) : shownFavorites.length === 0 ? (
          <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground">{m.translator.emptyFavorites}</p>
        ) : (
          <ul className="space-y-2">
            {shownFavorites.map(({ code, phrase }) => (
              <li key={`${code}:${phrase.en}`} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{nameOf(code)}</p>
                  <p className="truncate">{phrase.en}</p>
                  <p className="truncate font-semibold text-primary">{phrase.text}</p>
                </div>
                <Button size="icon" variant="ghost" aria-label={m.common.delete} onClick={() => actions.toggleFavoritePhrase(`${code}:${phrase.en}`)}><Trash2 /></Button>
                <Button size="icon" variant="ghost" aria-label={m.translator.listenResult} onClick={() => speak(phrase.text, code)}><Volume2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
