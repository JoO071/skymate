import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Compass, Mic, Send, Sparkles, Volume2, X } from "lucide-react";
import { destinations, getDestination, places } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { answerGuide, type GuideContext } from "../lib/guide";
import { authMode } from "../api/client";
import { createConversation, listConversations, listMessages, sendMessage } from "../lib/api/assistant";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/fields";
import { PageHeader } from "../components/ui/PageHeader";
import { cn } from "../lib/cn";
import { canDictate, canSpeak, dictate, speak } from "../lib/speech";

interface Message {
  id: string;
  from: "you" | "guide";
  text: string;
}

const newId = () => Math.random().toString(36).slice(2, 10);

export function AssistantPage() {
  const { m, fill, lang } = useI18n();
  const home = useAppState((s) => s.country);
  const saved = useAppState((s) => s.saved);
  const visits = useAppState((s) => s.visits);
  const trips = useAppState((s) => s.trips);
  const phrases = useAppState((s) => s.phrases);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [lastDestinationId, setLastDestinationId] = useState<string | undefined>(undefined);
  const [serverOn, setServerOn] = useState(false);
  const [serverError, setServerError] = useState(false);
  const [pending, setPending] = useState(false);
  const conversationId = useRef<number | null>(null);
  const [listening, setListening] = useState(false);
  const stopDictation = useRef<(() => void) | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);

  const homeDestination = destinations.find((destination) => destination.country === home) ?? destinations[0];
  const context: GuideContext = useMemo(
    () => ({ home, lastDestinationId, stats: { saved: saved.length, visited: Object.keys(visits).length, trips: trips.length, phrases: phrases.length } }),
    [home, lastDestinationId, saved.length, visits, trips.length, phrases.length],
  );

  // On a signed-in server session, reopen the newest saved conversation and its messages.
  useEffect(() => {
    let alive = true;
    void (async () => {
      if ((await authMode()) !== "server") return;
      if (!alive) return;
      setServerOn(true);
      try {
        const saved = await listConversations();
        const newest = saved[0];
        if (!newest || !alive) return;
        conversationId.current = newest.id;
        const history = await listMessages(newest.id);
        if (!alive) return;
        setMessages(
          history.map((message) => ({
            id: String(message.id),
            from: message.role === "User" ? ("you" as const) : ("guide" as const),
            text: message.content,
          })),
        );
      } catch {
        /* the offline guide still answers */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const scrollToEnd = () =>
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    });

  /** The guide on this device. Used when the API is unreachable or does not answer. */
  const askGuide = (text: string) => {
    const reply = answerGuide(text, context, m.assistant);
    if (reply.destinationId) setLastDestinationId(reply.destinationId);
    setMessages((list) => [...list, { id: newId(), from: "guide", text: reply.text }]);
    scrollToEnd();
  };

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || pending) return;
    setMessages((list) => [...list, { id: newId(), from: "you", text }]);
    setDraft("");
    scrollToEnd();
    if (!serverOn) {
      askGuide(text);
      return;
    }
    setPending(true);
    void (async () => {
      try {
        if (conversationId.current === null) {
          const created = await createConversation(text.slice(0, 60));
          conversationId.current = created.id;
        }
        const turn = await sendMessage(conversationId.current, text);
        setMessages((list) => [...list, { id: String(turn.assistantMessage.id), from: "guide", text: turn.assistantMessage.content }]);
        setServerError(false);
      } catch {
        setServerOn(false);
        setServerError(true);
        askGuide(text);
      } finally {
        setPending(false);
        scrollToEnd();
      }
    })();
  };

  const city = homeDestination?.name ?? destinations[0]?.name ?? "";
  const suggestions = [m.assistant.s1, m.assistant.s2, m.assistant.s3, m.assistant.s4, m.assistant.s5, m.assistant.s6].map((template) => fill(template, { city }));
  const focus = lastDestinationId ? getDestination(lastDestinationId) : undefined;
  const focusPlaces = focus ? places.filter((place) => place.destinationId === focus.id).length : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader eyebrow={m.assistant.eyebrow} title={m.assistant.title} />
      <p className="rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{serverOn ? m.assistant.noteServer : m.assistant.note}</p>
      {serverError && <p role="status" className="text-sm font-medium text-destructive">{m.assistant.serverError}</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-3 rounded-3xl bg-card p-5 shadow-soft">
          <div ref={listRef} className="max-h-[34vh] space-y-4 overflow-y-auto pe-1 sm:max-h-[26rem] lg:max-h-[32rem]">
            {messages.length === 0 && (
              <div className="py-6 text-center sm:py-10">
                <Compass className="mx-auto h-10 w-10 text-teal" />
                <p className="mt-3 font-display text-2xl">{m.assistant.intro}</p>
              </div>
            )}
            {pending && (
              <div className="flex flex-col items-start">
                <p className="text-xs font-semibold text-muted-foreground">{m.assistant.guide}</p>
                <p className="mt-1 inline-block rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">{m.assistant.thinking}</p>
              </div>
            )}
            {messages.map((message) => (
              <div key={message.id} className={cn("flex flex-col", message.from === "you" ? "items-end" : "items-start")}>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-muted-foreground">{message.from === "you" ? m.assistant.you : m.assistant.guide}</p>
                  {message.from === "guide" && canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speak(message.text, lang)}
                      title={m.assistant.readAloud}
                      aria-label={m.assistant.readAloud}
                      className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  )}
                </div>
                <p
                  className={cn(
                    "mt-1 inline-block max-w-[95%] whitespace-pre-line break-words rounded-2xl px-4 py-3 text-sm",
                    message.from === "you" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                  )}
                  dir="auto" // follow the answer's own script, so English replies stay readable in the Arabic UI
                >
                  {message.text}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal">{m.assistant.suggestions}</p>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
              {suggestions.map((suggestion) => (
                <Button key={suggestion} size="sm" variant="outline" className="shrink-0" onClick={() => ask(suggestion)}>{suggestion}</Button>
              ))}
            </div>
          </div>

          <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); ask(draft); }}>
            <Button
              type="button"
              variant={listening ? "default" : "outline"}
              size="icon"
              aria-pressed={listening}
              aria-label={listening ? m.assistant.stopDictation : m.assistant.dictate}
              title={canDictate() ? (listening ? m.assistant.stopDictation : m.assistant.dictate) : m.assistant.voiceUnsupported}
              disabled={!canDictate()}
              onClick={() => {
                if (listening) { stopDictation.current?.(); setListening(false); return; }
                const stop = dictate(lang, (text) => setDraft(text), () => setListening(false));
                if (!stop) return;
                stopDictation.current = stop;
                setListening(true);
              }}
            >
              <Mic className={cn("h-4 w-4", listening && "animate-pulse")} />
            </Button>
            <Input aria-label={m.assistant.placeholder} placeholder={m.assistant.placeholder} value={draft} onChange={(event) => setDraft(event.target.value)} />
            <Button type="submit" disabled={!draft.trim() || pending}>
              <Send className="h-4 w-4" /> {m.assistant.send}
            </Button>
          </form>
        </div>

        <aside className="min-w-0 space-y-3">
          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-teal" /> {serverOn ? m.assistant.canTitleServer : m.assistant.canTitle}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {(serverOn ? m.assistant.canServer : m.assistant.can).map((line) => (
                <li key={line} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> <span>{line}</span></li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><X className="h-4 w-4 text-destructive" /> {serverOn ? m.assistant.cantTitleServer : m.assistant.cantTitle}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {(serverOn ? m.assistant.cantServer : m.assistant.cant).map((line) => (
                <li key={line} className="flex gap-2"><X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden /> <span>{line}</span></li>
              ))}
            </ul>
          </section>
          {focus && (
            <section className="rounded-3xl bg-card p-4 text-sm shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal">{m.assistant.contextLabel}</p>
              <p className="mt-1 font-display text-lg">{focus.name}</p>
              <p className="text-muted-foreground">{fill(m.assistant.contextDetail, { places: String(focusPlaces) })}</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
