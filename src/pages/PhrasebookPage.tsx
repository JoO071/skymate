import { useEffect, useState } from "react";
import { BookOpen, Copy, Pencil, Plus, Trash2, Volume2, X } from "lucide-react";
import { actions, useAppState, type PhraseCategory, type SavedPhrase } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Input, Select, Textarea } from "../components/ui/fields";
import { EmptyState, PageTitle } from "../components/ui/Section";
import { PHRASE_CATEGORIES, validPhrase } from "../lib/phrasebook";

const newId = () => Math.random().toString(36).slice(2, 10);
const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
const LANGUAGES = [
  { code: "ar", name: "Arabic" }, { code: "en", name: "English" }, { code: "es", name: "Spanish" },
  { code: "fr", name: "French" }, { code: "de", name: "German" }, { code: "hi", name: "Hindi" },
  { code: "id", name: "Indonesian" }, { code: "ja", name: "Japanese" }, { code: "pt", name: "Portuguese" },
  { code: "tr", name: "Turkish" }, { code: "zh", name: "Chinese" },
];

export function PhrasebookPage() {
  const { m } = useI18n();
  const phrases = useAppState((s) => s.phrases);
  const [category, setCategory] = useState<"all" | PhraseCategory>("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<SavedPhrase | null>(null);
  const [deleting, setDeleting] = useState<SavedPhrase | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const categoryLabel = (c: PhraseCategory) =>
    c === "Travel" ? m.phrasebook.categoryTravel : c === "Work" ? m.phrasebook.categoryWork : c === "Study" ? m.phrasebook.categoryStudy : m.phrasebook.categoryOthers;

  const shown = phrases.filter(
    (p) => (category === "all" || p.category === category) && `${p.original} ${p.translated}`.toLowerCase().includes(query.toLowerCase()),
  );

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => setNotice(m.phrasebook.copied)).catch(() => setNotice(m.phrasebook.copyUnavailable));
    window.setTimeout(() => setNotice(""), 2000);
  };

  const speak = (text: string, language: string) => {
    if (!window.speechSynthesis) {
      setNotice(m.phrasebook.speechUnavailable);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const save = () => {
    if (!draft || !validPhrase(draft)) return;
    actions.savePhrase({ ...draft, original: draft.original.trim(), translated: draft.translated.trim() });
    setDraft(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow={m.phrasebook.eyebrow} title={m.phrasebook.title} />
        <Button onClick={() => setDraft({ id: newId(), original: "", translated: "", category: "Travel", language: "ar" })}>
          <Plus className="h-4 w-4" /> {m.phrasebook.add}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant={category === "all" ? "default" : "outline"} aria-pressed={category === "all"} onClick={() => setCategory("all")}>{m.phrasebook.all}</Button>
        {PHRASE_CATEGORIES.map((c) => (
          <Button key={c} variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>{categoryLabel(c)}</Button>
        ))}
      </div>

      <Input aria-label={m.phrasebook.search} placeholder={m.phrasebook.search} value={query} onChange={(e) => setQuery(e.target.value)} />
      {notice && <p role="status" className="text-sm text-teal">{notice}</p>}

      {shown.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {shown.map((p) => (
            <li key={p.id} className="rounded-3xl bg-card p-4 shadow-soft">
              <p className="text-xs font-semibold text-teal">{categoryLabel(p.category)} · {p.language}</p>
              <h2 className="mt-2 break-words font-semibold">{p.original}</h2>
              <p dir={RTL_LANGS.has(p.language) ? "rtl" : "ltr"} className="mt-2 break-words text-muted-foreground">{p.translated}</p>
              <div className="mt-3 flex gap-1">
                <Button size="icon" variant="ghost" aria-label={`${m.phrasebook.translated} ${p.original}`} title={m.phrasebook.copied} onClick={() => copy(p.translated)}><Copy className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`${m.phrasebook.translated} ${p.original}`} onClick={() => speak(p.translated, p.language)}><Volume2 className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`${m.phrasebook.edit} ${p.original}`} onClick={() => setDraft({ ...p })}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`${m.phrasebook.delete} ${p.original}`} onClick={() => setDeleting(p)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState>
          <span className="mb-2 flex justify-center"><BookOpen className="h-6 w-6" /></span>
          <strong className="block text-base text-foreground">{m.phrasebook.empty}</strong>
          {m.phrasebook.emptyBody}
        </EmptyState>
      )}

      {draft && (
        <div role="dialog" aria-modal="true" aria-label={phrases.some((p) => p.id === draft.id) ? m.phrasebook.edit : m.phrasebook.add} className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setDraft(null)}>
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{phrases.some((p) => p.id === draft.id) ? m.phrasebook.edit : m.phrasebook.add}</h2>
              <Button size="icon" variant="ghost" aria-label={m.common.cancel} onClick={() => setDraft(null)}><X className="h-4 w-4" /></Button>
            </div>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <label className="block text-sm font-semibold">
                {m.phrasebook.original}
                <Textarea className="mt-2" required value={draft.original} onChange={(e) => setDraft({ ...draft, original: e.target.value })} />
              </label>
              <label className="block text-sm font-semibold">
                {m.phrasebook.translated}
                <Textarea className="mt-2" required dir={RTL_LANGS.has(draft.language) ? "rtl" : "ltr"} value={draft.translated} onChange={(e) => setDraft({ ...draft, translated: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-semibold">
                  {m.phrasebook.category}
                  <Select className="mt-2 w-full" aria-label={m.phrasebook.category} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as PhraseCategory })}>
                    {PHRASE_CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
                  </Select>
                </label>
                <label className="text-sm font-semibold">
                  {m.phrasebook.language}
                  <Select className="mt-2 w-full" aria-label={m.phrasebook.language} value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })}>
                    {LANGUAGES.map((entry) => <option key={entry.code} value={entry.code}>{entry.name}</option>)}
                  </Select>
                </label>
              </div>
              <Button type="submit" disabled={!validPhrase(draft)}>{m.phrasebook.save}</Button>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div role="dialog" aria-modal="true" aria-label={m.phrasebook.deleteQ} className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setDeleting(null)}>
          <div className="w-full max-w-sm rounded-3xl bg-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold">{m.phrasebook.deleteQ}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{deleting.original}</p>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>{m.common.cancel}</Button>
              <Button variant="destructive" onClick={() => { actions.deletePhrase(deleting.id); setDeleting(null); }}>{m.phrasebook.delete}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
