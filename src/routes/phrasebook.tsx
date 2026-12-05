import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Copy, Pencil, Plus, Trash2, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageHeader, EmptyState } from "@/components/ui-bits";
import { LanguageSelect } from "@/components/LanguageSelect";
import { PHRASE_CATEGORIES, validPhrase, type SavedPhrase, type PhraseCategory } from "@/lib/phrasebook";
import { actions, uid, useApp } from "@/lib/store";
import { languageName, RTL } from "@/lib/translator";

export const Route = createFileRoute("/phrasebook")({
  head: () => ({ meta: [{ title: "My phrasebook — SkyMate" }, { name: "description", content: "Keep your own translated phrases for travel, work and study, privately on this device." }, { property: "og:title", content: "SkyMate phrasebook" }, { property: "og:description", content: "Your saved phrases, organized and ready for the journey." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Phrasebook,
});
function Phrasebook() {
  const phrases = useApp((s) => s.phrases);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<SavedPhrase | null>(null);
  const [deleting, setDeleting] = useState<SavedPhrase | null>(null);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const shown = (phrases ?? []).filter((p) => (category === "All" || category === p.category) && `${p.original} ${p.translated}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="space-y-6"><PageHeader title="My phrasebook" eyebrow="Words worth keeping"><Button onClick={() => setDraft({ id: uid(), original: "", translated: "", category: "Travel", language: "en" })}><Plus />Add phrase</Button></PageHeader>
    <div className="flex flex-wrap gap-2">{["All", ...PHRASE_CATEGORIES].map((c) => <Button key={c} variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</Button>)}</div>
    <Input aria-label="Search phrases" placeholder="Search phrases…" value={query} onChange={(e) => setQuery(e.target.value)} />
    {shown.length ? <ul className="grid gap-3 sm:grid-cols-2">{shown.map((p) => <li key={p.id} className="rounded-lg border bg-card p-4"><p className="text-xs text-teal">{p.category} · {languageName(p.language)}</p><h2 className="mt-2 break-words font-sans text-base font-semibold">{p.original}</h2><p dir={RTL.has(p.language) ? "rtl" : "ltr"} className="mt-2 break-words text-muted-foreground">{p.translated}</p><div className="mt-3 flex gap-1">
      <Button size="icon" variant="ghost" aria-label={`Copy ${p.original}`} title="Copy translation" onClick={() => { void navigator.clipboard?.writeText(p.translated).then(() => toast.success("Copied")).catch(() => toast.error("Copy unavailable")); }}><Copy /></Button>
      <Button size="icon" variant="ghost" aria-label={`Speak ${p.original}`} title="Speak translation" onClick={() => { if (!window.speechSynthesis) { toast.error("Speech unavailable in this browser"); return; } const u = new SpeechSynthesisUtterance(p.translated); u.lang = p.language; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); }}><Volume2 /></Button>
      <Button size="icon" variant="ghost" aria-label={`Edit ${p.original}`} title="Edit phrase" onClick={() => setDraft({ ...p })}><Pencil /></Button><Button size="icon" variant="ghost" aria-label={`Delete ${p.original}`} title="Delete phrase" onClick={() => setDeleting(p)}><Trash2 /></Button>
    </div></li>)}</ul> : <EmptyState icon={<BookOpen />} title="No phrases here yet" body="Your personal phrasebook is empty." />}
    <Dialog open={Boolean(draft)} onOpenChange={(v) => { if (!v) setDraft(null); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogTitle>{(phrases ?? []).some((p) => p.id === draft?.id) ? "Edit phrase" : "Add phrase"}</DialogTitle><DialogDescription>Your own phrase and translation.</DialogDescription>{draft && <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!validPhrase(draft)) return; actions.savePhrase(draft); setDraft(null); }}>
      <label className="block text-sm font-semibold">Original text<Textarea aria-label="Original text" required value={draft.original} onChange={(e) => setDraft({ ...draft, original: e.target.value })} className="mt-2" /></label>
      <label className="block text-sm font-semibold">Translated text<Textarea aria-label="Translated text" required dir={RTL.has(draft.language) ? "rtl" : "ltr"} value={draft.translated} onChange={(e) => setDraft({ ...draft, translated: e.target.value })} className="mt-2" /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Category<select aria-label="Phrase category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as PhraseCategory })} className="mt-2 h-11 w-full rounded-lg border bg-card px-2">{PHRASE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label><LanguageSelect label="Translation language" value={draft.language} onChange={(language) => setDraft({ ...draft, language })} /></div><Button type="submit" disabled={!validPhrase(draft)}>Save phrase</Button>
    </form>}</DialogContent></Dialog>
    <Dialog open={Boolean(deleting)} onOpenChange={(v) => { if (!v) setDeleting(null); }}><DialogContent><DialogTitle>Delete phrase?</DialogTitle><DialogDescription>{deleting?.original}</DialogDescription><div className="flex gap-2"><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" onClick={() => { if (deleting) actions.deletePhrase(deleting.id); setDeleting(null); }}>Delete phrase</Button></div></DialogContent></Dialog>
  </div>;
}