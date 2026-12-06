import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Mic, Volume2, ArrowLeftRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/ui-bits";
import { LanguageSelect } from "@/components/LanguageSelect";
import { RTL } from "@/lib/translator";
import { useTranslation } from "@/hooks/useTranslation";
import { actions, uid } from "@/lib/store";
import { t } from "@/lib/i18n";

interface Recognition { lang: string; start(): void; abort(): void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void }
export const Route = createFileRoute("/conversation")({ head: () => ({ meta: [{ title: t("Conversation translator — SkyMate") }, { name: "description", content: t("Two-way text translation with online translation, offline travel phrases, voice input and spoken output.") }, { property: "og:title", content: t("SkyMate conversation translator") }, { property: "og:description", content: t("Two-way translation with online and offline phrases.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Conversation });
function Conversation() {
  const service = useTranslation();
  const [languages, setLanguages] = useState(["en", "ar"]);
  const [texts, setTexts] = useState([t("Hello"), ""]);
  const [busy, setBusy] = useState<number | null>(null);
  const [listening, setListening] = useState<number | null>(null);
  const [error, setError] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; recognition.current?.abort(); window.speechSynthesis?.cancel(); }; }, []);
  function speak(text: string, language: string) {
    if (!window.speechSynthesis) { toast.error(t("Speech unavailable in this browser")); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = language; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  }
  async function translate(side: number, input = texts[side] ?? "") {
    if (!input.trim()) return;
    const from = languages[side] ?? "en", to = languages[1 - side] ?? "ar";
    setBusy(side); setError("");
    try { const result = await service.translate({ text: input, from, to }); if (!active.current) return; setTexts((values) => values.map((v, i) => i === 1 - side ? result.text : i === side ? input : v)); actions.addTranslation({ id: uid(), from, to, source: input, result: result.text, favorite: false, at: Date.now() }); }
    catch (e) { if (active.current) setError(e instanceof Error ? e.message : t("Translation unavailable. Please try again.")); }
    finally { if (active.current) setBusy(null); }
  }
  function listen(side: number) {
    if (listening === side) { recognition.current?.abort(); setListening(null); return; }
    recognition.current?.abort();
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) { toast.error(t("Voice input unavailable in this browser")); return; }
    const r = new Ctor(); recognition.current = r; r.lang = languages[side] ?? "en";
    r.onresult = (e) => { const input = e.results[0]?.[0]?.transcript; if (input && active.current) void translate(side, input); };
    r.onend = () => { if (active.current && recognition.current === r) setListening(null); };
    r.onerror = () => { if (active.current) { setListening(null); toast.error(t("Microphone permission denied or voice input failed")); } };
    try { setListening(side); r.start(); } catch { setListening(null); toast.error(t("Voice input could not start")); }
  }
  return <div className="space-y-6"><PageHeader eyebrow={t("Across the table")} title={t("Conversation")}><Button size="icon" variant="outline" title={t("Swap sides")} aria-label={t("Swap conversation sides")} disabled={busy !== null || listening !== null} onClick={() => { setLanguages([...languages].reverse()); setTexts([...texts].reverse()); }}><ArrowLeftRight /></Button></PageHeader><div className="flex flex-wrap gap-2"><Button aria-pressed={!service.offline} variant={!service.offline ? "default" : "outline"} disabled={busy !== null} onClick={() => service.setOffline(false)}>{t("Online")}</Button><Button aria-pressed={service.offline} variant={service.offline ? "default" : "outline"} disabled={busy !== null} onClick={() => service.setOffline(true)}>{t("Offline phrases")}</Button></div><p className="text-sm text-muted-foreground">{service.offline ? t("Built-in travel phrases only. Text stays on this device.") : t("Text is sent to the online translation service (Google Translate) when you translate. Voice input depends on your browser.")}{service.mode && ` Last result: ${service.mode === "live" ? t("Online") : t("Offline phrase")}.`}</p>
    <div className="grid gap-6 md:grid-cols-2">{[0,1].map((side) => <section key={side} className="space-y-4 border-t pt-5"><LanguageSelect label={side === 0 ? t("Your language") : t("Their language")} value={languages[side] ?? "en"} onChange={(language) => { setLanguages((v) => v.map((l, i) => i === side ? language : l)); setTexts(["", ""]); setError(""); }} /><Textarea aria-label={side === 0 ? t("Your words") : t("Their words")} dir={RTL.has(languages[side] ?? "") ? "rtl" : "ltr"} value={texts[side] ?? ""} maxLength={500} className="min-h-48 text-lg" onChange={(e) => setTexts((v) => v.map((t, i) => i === side ? e.target.value : t))} /><div className="flex gap-2"><Button size="icon" variant={listening === side ? "sun" : "outline"} aria-label={side === 0 ? t("Your microphone") : t("Their microphone")} aria-pressed={listening === side} disabled={busy !== null} onClick={() => listen(side)}><Mic /></Button><Button size="icon" variant="outline" aria-label={side === 0 ? t("Speak your words") : t("Speak their words")} disabled={!texts[side]} onClick={() => speak(texts[side] ?? "", languages[side] ?? "en")}><Volume2 /></Button><Button disabled={busy !== null || listening !== null || !texts[side]?.trim()} onClick={() => void translate(side)}>{busy === side && <Loader2 className="animate-spin" />}{t("Translate")} {side === 0 ? "→" : "←"}</Button></div></section>)}</div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}