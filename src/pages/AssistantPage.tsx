import { useState } from "react";
import { Compass, Send } from "lucide-react";
import { bestMonths, destinations, dishes, getCountry, places, placeCost } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/fields";
import { PageTitle } from "../components/ui/Section";

interface Message {
  id: string;
  from: "you" | "guide";
  text: string;
}

const newId = () => Math.random().toString(36).slice(2, 10);

export function AssistantPage() {
  const { m, fill, lang } = useI18n();
  const home = useAppState((s) => s.country);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");

  const homeDestination = destinations.find((d) => d.country === home) ?? destinations[0];

  const findDestination = (text: string) => {
    const haystack = text.toLowerCase();
    return (
      destinations.find((d) => haystack.includes(d.name.toLowerCase())) ??
      destinations.find((d) => haystack.includes(d.region.toLowerCase())) ??
      destinations.find((d) => haystack.includes((getCountry(d.country)?.name ?? "").toLowerCase())) ??
      null
    );
  };

  const answer = (question: string) => {
    const destination = findDestination(question) ?? homeDestination;
    if (!destination) return m.assistant.unknown;
    const lower = question.toLowerCase();
    const food = /eat|food|dish|restaurant|أكل|اكل|مطعم/.test(lower);
    const when = /best time|when|season|month|أفضل وقت|امتى|موسم/.test(lower);
    const cost = /cost|budget|price|expensive|بكام|تكلفة|ميزانية/.test(lower);
    const see = /see|visit|do|places|attractions|أشوف|أزور|أماكن|اعمل/.test(lower);

    if (food) {
      const list = dishes.filter((d) => d.destinationId === destination.id).slice(0, 4);
      return list.length ? fill(m.assistant.food, { city: destination.name }) + " " + list.map((d) => d.name).join(", ") + "." : m.assistant.unknown;
    }
    if (when) {
      const months = bestMonths[destination.id];
      const best = destination.bestTime || (months ? months.join(", ") : "");
      return fill(m.assistant.bestTime, { city: destination.name, best });
    }
    if (cost) {
      return fill(m.assistant.budget, { city: destination.name, budget: "$" + destination.dailyBudget });
    }
    if (see) {
      const list = places.filter((p) => p.destinationId === destination.id).sort((a, b) => b.rating - a.rating).slice(0, 4);
      return list.length
        ? fill(m.assistant.topPlaces, { city: destination.name }) + " " + list.map((p) => p.name + " (" + placeCost(p) + ")").join(", ") + "."
        : m.assistant.unknown;
    }
    const top = places.filter((p) => p.destinationId === destination.id).sort((a, b) => b.rating - a.rating).slice(0, 3);
    return top.length ? fill(m.assistant.topPlaces, { city: destination.name }) + " " + top.map((p) => p.name).join(", ") + "." : m.assistant.unknown;
  };

  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    setMessages((list) => [...list, { id: newId(), from: "you", text }, { id: newId(), from: "guide", text: answer(text) }]);
    setDraft("");
  };

  const city = homeDestination?.name ?? "";
  const suggestions = [
    fill(m.assistant.s1, { city }),
    fill(m.assistant.s2, { city }),
    fill(m.assistant.s3, { city }),
    fill(m.assistant.s4, { city }),
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle title={m.assistant.title} subtitle={m.assistant.eyebrow} />
      <p className="rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{m.assistant.note}</p>

      <div className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <Compass className="mx-auto h-10 w-10 text-teal" />
            <p className="mt-3 font-display text-2xl">{m.assistant.intro}</p>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className={message.from === "you" ? "text-end" : ""}>
            <p className="text-xs font-semibold text-muted-foreground">{message.from === "you" ? m.assistant.you : m.assistant.guide}</p>
            <p
              className={"mt-1 inline-block max-w-full rounded-2xl px-4 py-3 text-sm " + (message.from === "you" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}
              dir={lang === "ar" ? "rtl" : "ltr"}
            >
              {message.text}
            </p>
          </div>
        ))}

        <div className="border-t pt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal">{m.assistant.suggestions}</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <Button key={suggestion} size="sm" variant="outline" onClick={() => ask(suggestion)}>{suggestion}</Button>
            ))}
          </div>
        </div>

        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
          <Input aria-label={m.assistant.placeholder} placeholder={m.assistant.placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" disabled={!draft.trim()}>
            <Send className="h-4 w-4" /> {m.assistant.send}
          </Button>
        </form>
      </div>
    </div>
  );
}
