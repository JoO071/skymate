import { useMemo, useRef, useState } from "react";
import { Check, Compass, Send, Sparkles, X } from "lucide-react";
import { destinations, getDestination, places } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { answerGuide, type GuideContext } from "../lib/guide";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/fields";
import { PageTitle } from "../components/ui/Section";
import { cn } from "../lib/cn";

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
  const listRef = useRef<HTMLDivElement>(null);

  const homeDestination = destinations.find((destination) => destination.country === home) ?? destinations[0];
  const context: GuideContext = useMemo(
    () => ({ home, lastDestinationId, stats: { saved: saved.length, visited: Object.keys(visits).length, trips: trips.length, phrases: phrases.length } }),
    [home, lastDestinationId, saved.length, visits, trips.length, phrases.length],
  );

  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    const reply = answerGuide(text, context, m.assistant);
    if (reply.destinationId) setLastDestinationId(reply.destinationId);
    setMessages((list) => [...list, { id: newId(), from: "you", text }, { id: newId(), from: "guide", text: reply.text }]);
    setDraft("");
    // Scroll the transcript itself, so the page header and the composer stay put.
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    });
  };

  const city = homeDestination?.name ?? destinations[0]?.name ?? "";
  const suggestions = [m.assistant.s1, m.assistant.s2, m.assistant.s3, m.assistant.s4, m.assistant.s5, m.assistant.s6].map((template) => fill(template, { city }));
  const focus = lastDestinationId ? getDestination(lastDestinationId) : undefined;
  const focusPlaces = focus ? places.filter((place) => place.destinationId === focus.id).length : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageTitle title={m.assistant.title} subtitle={m.assistant.eyebrow} />
      <p className="rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{m.assistant.note}</p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-3 rounded-3xl bg-card p-5 shadow-soft">
          <div ref={listRef} className="max-h-[34vh] space-y-4 overflow-y-auto pe-1 sm:max-h-[26rem] lg:max-h-[32rem]">
            {messages.length === 0 && (
              <div className="py-6 text-center sm:py-10">
                <Compass className="mx-auto h-10 w-10 text-teal" />
                <p className="mt-3 font-display text-2xl">{m.assistant.intro}</p>
              </div>
            )}
            {messages.map((message) => (
              <div key={message.id} className={cn("flex flex-col", message.from === "you" ? "items-end" : "items-start")}>
                <p className="text-xs font-semibold text-muted-foreground">{message.from === "you" ? m.assistant.you : m.assistant.guide}</p>
                <p
                  className={cn(
                    "mt-1 inline-block max-w-[95%] whitespace-pre-line break-words rounded-2xl px-4 py-3 text-sm",
                    message.from === "you" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                  )}
                  dir={lang === "ar" ? "rtl" : "ltr"}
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
            <Input aria-label={m.assistant.placeholder} placeholder={m.assistant.placeholder} value={draft} onChange={(event) => setDraft(event.target.value)} />
            <Button type="submit" disabled={!draft.trim()}>
              <Send className="h-4 w-4" /> {m.assistant.send}
            </Button>
          </form>
        </div>

        <aside className="min-w-0 space-y-3">
          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-teal" /> {m.assistant.canTitle}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {m.assistant.can.map((line) => (
                <li key={line} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> <span>{line}</span></li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><X className="h-4 w-4 text-destructive" /> {m.assistant.cantTitle}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              {m.assistant.cant.map((line) => (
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
