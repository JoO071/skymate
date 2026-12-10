import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Copy, Mic, MicOff, Star, Trash2, Volume2, Loader2, AlertCircle, BookOpen, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LANGUAGES, PHRASE_SUGGESTIONS, RTL, languageName } from "@/lib/translator";
import { useTranslation } from "@/hooks/useTranslation";
import { actions, uid, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/translator")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Translator — SkyMate") },
    { name: "description", content: t("Translate travel phrases between 100+ languages, with history and favorites.") },
    { property: "og:title", content: t("Translator — SkyMate") },
    { property: "og:description", content: t("Travel phrase translator with voice, history and favorites.") },
  ] }),
  component: Translator,
});

function LangPicker({ value, onChange, label, allowAuto = false }: { value: string; onChange: (c: string) => void; label: string; allowAuto?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = useMemo(() => (allowAuto ? [{ code: "auto", name: t("Detect language") }, ...LANGUAGES] : LANGUAGES).filter((l) => l.name.toLowerCase().includes(q.toLowerCase())), [q, label]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><Button variant="outline" aria-label={`${label}: ${languageName(value)}`} className="min-w-36 justify-between">{languageName(value)}</Button></PopoverTrigger>
      <PopoverContent className="w-72 rounded-2xl p-2">
        <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${LANGUAGES.length} languages`} aria-label={t("Search languages")} className="mb-2 h-10 rounded-full" />
        <ul className="max-h-64 overflow-y-auto" role="listbox" aria-label={label}>
          {list.map((l) => (
            <li key={l.code}><button role="option" aria-selected={l.code === value} onClick={() => { onChange(l.code); setOpen(false); setQ(""); }} className={cn("flex h-10 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-muted", l.code === value && "bg-secondary font-semibold")}>{t(l.name)}</button></li>
          ))}
          {list.length === 0 && <li className="p-3 text-sm text-muted-foreground">{t("No language found")}</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function Translator() {
  const service = useTranslation();
  const history = useApp((s) => s.translations);
  const [from, setFrom] = useState("ar");
  const [to, setTo] = useState("en");
  const [text, setText] = useState("مرحبا");
  const [result, setResult] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");
  const [tab, setTab] = useState<"history" | "favorites">("history");

  async function run() {
    if (!text.trim()) return;
    setStatus("loading"); setError("");
    try {
      const r = await service.translate({ text, from, to });
      setResult(r.text); setStatus("idle");
      actions.addTranslation({ id: uid(), from, to, source: text.trim(), result: r.text, favorite: false, at: Date.now() });
    } catch (e) { setResult(""); setError(e instanceof Error ? e.message : t("Translation unavailable. Please try again.")); setStatus("error"); }
  }
  function speak(utterance: string, lang: string) {
    if (!("speechSynthesis" in window)) { toast.error(t("Speech isn't supported in this browser.")); return; }
    const u = new SpeechSynthesisUtterance(utterance); u.lang = lang; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  }
  const recognition = useRef<{ start: () => void; stop: () => void } | null>(null);
  function voiceHintFor(code: string) {
    if (code === "not-allowed" || code === "service-not-allowed") return t("The microphone is blocked for this site. On iPhone open Settings > Safari > Microphone and allow it, also check Settings > Privacy & Security > Microphone, then reload this page and tap the mic again.");
    if (code === "audio-capture") return t("No microphone was found. Close any other app using the mic and try again.");
    if (code === "network") return t("Voice input needs a working internet connection because the speech is recognised by the device service. Check your connection, or type your text instead.");
    if (code === "language-not-supported") return t("This device cannot listen in the chosen language. Pick another language, or type your text instead.");
    if (code === "no-speech") return t("I did not hear anything. Tap the mic, wait a moment, then speak clearly.");
    if (code === "aborted") return "";
    return t("Voice input did not start. Tap the mic once more, or type your text instead.");
  }
  function listen() {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    setVoiceHint("");
    if (!window.isSecureContext) { setVoiceHint(t("Voice input needs a secure (https) page. Open the site over https, or type your text instead.")); return; }
    if (!Ctor) { setVoiceHint(t("This browser cannot listen to speech. On iPhone use Safari and allow the microphone in Settings > Safari > Microphone, or type your text instead.")); return; }
    try { recognition.current?.stop(); } catch { /* ignore */ }
    const r = new Ctor();
    r.lang = from === "auto" ? navigator.language || "en-US" : from;
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    recognition.current = r;
    let heard = "";
    setListening(true);
    r.onresult = (e) => {
      let said = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) said += e.results[i]?.[0]?.transcript ?? "";
      heard = said || heard;
      setText(heard);
    };
    r.onerror = (e) => {
      const code = (e as unknown as { error?: string }).error ?? "";
      const message = voiceHintFor(code);
      setListening(false);
      if (message) setVoiceHint(message);
    };
    r.onend = () => {
      setListening(false);
      if (!heard) setVoiceHint((prev) => prev || t("I did not hear anything. Tap the mic, wait a moment, then speak clearly."));
    };
    try { r.start(); } catch { setListening(false); setVoiceHint(t("Voice input could not start. Tap the mic once more, or type your text instead.")); }
  }
  const shown = history.filter((h) => (tab !== "favorites" || h.favorite) && `${h.source} ${h.result} ${languageName(h.from)} ${languageName(h.to)}`.toLowerCase().includes(historyQuery.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t("Speak local")} title={t("Translator")} />
      <nav aria-label={t("Translation tools")} className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/phrasebook"><BookOpen />{t("My phrasebook")}</Link></Button><Button asChild variant="outline"><Link to="/conversation"><MessageCircle />{t("Conversation")}</Link></Button></nav>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Translation mode")}><Button variant={!service.offline ? "default" : "outline"} aria-pressed={!service.offline} disabled={status === "loading"} onClick={() => { service.setOffline(false); setResult(""); }}>{t("Online")}</Button><Button variant={service.offline ? "default" : "outline"} aria-pressed={service.offline} disabled={status === "loading"} onClick={() => { service.setOffline(true); setResult(""); }}>{t("Offline phrases")}</Button></div>
      <p className="text-sm text-muted-foreground">{service.offline ? t("Built-in travel phrases only. Text stays on this device.") : t("Text is sent to the online translation service (Google Translate) when you select Translate. Saved translations stay on this device.")}</p>

      <div className="rounded-3xl bg-card p-4 shadow-soft sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <LangPicker allowAuto label={t("From")} value={from} onChange={(lang) => { setFrom(lang); setResult(""); setStatus("idle"); }} />
          <motion.div whileTap={{ rotate: 180 }}><Button size="icon" variant="ghost" aria-label={t("Swap languages")} disabled={status === "loading" || from === "auto"} onClick={() => { setFrom(to); setTo(from); if (result) { setText(result); setResult(text); } }}><ArrowLeftRight /></Button></motion.div>
          <LangPicker label={t("To")} value={to} onChange={(lang) => { setTo(lang); setResult(""); setStatus("idle"); }} />
        </div>
        {voiceHint && <p role="status" className="mb-3 flex items-start gap-2 rounded-xl bg-muted p-3 text-sm text-muted-foreground"><MicOff className="mt-0.5 h-4 w-4 shrink-0" />{voiceHint}</p>}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Textarea dir={RTL.has(from) ? "rtl" : "ltr"} value={text} onChange={(e) => setText(e.target.value)} aria-label={t("Text to translate")} maxLength={500} className="min-h-36 rounded-2xl text-lg" onKeyDown={(e) => { if (e.key === t("Enter") && (e.metaKey || e.ctrlKey)) void run(); }} />
            <div className="mt-2 flex items-center gap-1">
              <Button size="icon" variant={listening ? "sun" : "ghost"} aria-label={listening ? t("Listening") : t("Voice input")} aria-pressed={listening} onClick={listen}><Mic /></Button>
              <Button size="icon" variant="ghost" aria-label={t("Listen to source")} onClick={() => speak(text, from)}><Volume2 /></Button>
              <span className="ml-auto text-xs text-muted-foreground">{text.length}/500</span>
              <Button onClick={() => void run()} disabled={!text.trim() || status === "loading"}>{status === "loading" && <Loader2 className="animate-spin" />}{t("Translate")}</Button>
            </div>
          </div>
          <div className="flex min-h-36 flex-col rounded-2xl bg-secondary p-4" aria-live="polite">
            {status === "error" ? <p role="alert" className="flex items-center gap-2 text-destructive"><AlertCircle className="h-4 w-4" />{error}</p>
              : <p dir={RTL.has(to) ? "rtl" : "ltr"} className={cn("flex-1 text-lg text-secondary-foreground", !result && "opacity-60")}>{status === "loading" ? t("Translating…") : result || t("Translation appears here")}</p>}
            {result && status === "idle" && (
              <div className="mt-2 flex gap-1">
                <span className="mr-auto self-center text-xs text-muted-foreground">{service.mode === "live" ? t("Online") : t("Offline phrase")}</span>
                <Button size="icon" variant="ghost" aria-label={t("Copy translation")} onClick={() => { if (!navigator.clipboard) { toast.error(t("Copy is unavailable in this browser.")); return; } void navigator.clipboard.writeText(result).then(() => toast.success(t("Copied"))).catch(() => toast.error(t("Copy permission was denied."))); }}><Copy /></Button>
                <Button size="icon" variant="ghost" aria-label={t("Listen to translation")} onClick={() => speak(result, to)}><Volume2 /></Button>
                <Button size="icon" variant="ghost" aria-label={t("Save to phrasebook")} title={t("Save to phrasebook")} onClick={() => { actions.savePhrase({ id: uid(), original: text.trim(), translated: result, category: "Travel", language: to }); toast.success(t("Saved to phrasebook")); }}><BookOpen /></Button>
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PHRASE_SUGGESTIONS.map((s) => <button key={s} onClick={() => { setFrom("en"); setText(s); }} className="h-9 rounded-full bg-muted px-3 text-xs font-medium hover:bg-secondary">{s}</button>)}
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          {(["history", "favorites"] as const).map((name) => <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)} className={cn("h-10 rounded-full px-4 text-sm font-medium capitalize", tab === name ? "bg-primary text-primary-foreground" : "bg-card shadow-soft")}>{t(name)}</button>)}
          {history.length > 0 && <Button size="sm" variant="ghost" className="ml-auto" onClick={() => actions.clearTranslations()}><Trash2 />{t("Clear history")}</Button>}
        </div>
        <Input aria-label={t("Search translation history")} value={historyQuery} onChange={(e) => setHistoryQuery(e.target.value)} placeholder={t("Search translations…")} className="mb-3" />
        {shown.length === 0 ? <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground">{tab === "favorites" ? t("Star a translation to keep it here.") : t("Your translations will appear here.")}</p> : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {shown.map((h) => (
                <motion.li key={h.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft">
                  <button className="min-w-0 flex-1 text-left" onClick={() => { setFrom(h.from); setTo(h.to); setText(h.source); setResult(h.result); }}>
                    <p className="text-xs text-muted-foreground">{languageName(h.from)} → {languageName(h.to)}</p>
                    <p className="truncate">{h.source}</p><p className="truncate font-semibold text-primary">{h.result}</p>
                  </button>
                  <Button size="icon" variant="ghost" aria-label={h.favorite ? t("Remove favorite") : t("Add favorite")} aria-pressed={h.favorite} onClick={() => actions.toggleFavTranslation(h.id)}><Star className={cn(h.favorite && "fill-sun text-sun")} /></Button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </div>
  );
}

interface SR { lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: (e: { error?: string }) => void }
