import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PLACES } from "@/lib/data";
import { actions, uid, useApp, type JournalEntry } from "@/lib/store";
import { photoKeys } from "@/lib/analytics";
import { savePhoto, deletePhoto } from "@/lib/photos";
import { StoredPhoto } from "./StoredPhoto";
import { t } from "@/lib/i18n";

export function JournalEditor({ entry, initialPlace, onClose }: { entry?: JournalEntry; initialPlace?: string; onClose: () => void }) {
  const custom = useApp((s) => s.customPlaces);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [notes, setNotes] = useState(entry?.caption ?? "");
  const [date, setDate] = useState(entry?.date ?? new Date().toISOString().slice(0, 10));
  const [rating, setRating] = useState(entry?.rating ?? 5);
  const [place, setPlace] = useState(entry?.placeId ?? initialPlace ?? "");
  const [kept, setKept] = useState(entry ? photoKeys(entry) : []);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    const added: string[] = [];
    try {
      for (const file of files) { const key = uid(); await savePhoto(key, file); added.push(key); }
      actions.saveJournal({ id: entry?.id ?? uid(), title: title.trim() || t("Travel memory"), caption: notes.trim(), date, rating, photoKeys: [...kept, ...added], ...(place ? { placeId: place } : {}) });
      if (entry) await Promise.all(photoKeys(entry).filter((key) => !kept.includes(key)).map(deletePhoto));
      toast.success(t("Memory saved")); onClose();
    } catch { await Promise.all(added.map(deletePhoto)); toast.error(t("Couldn't save photos. Try smaller images or check browser storage.")); }
    finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogTitle>{entry ? t("Edit memory") : t("New memory")}</DialogTitle><DialogDescription>{t("Private on this device.")}</DialogDescription>
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <label className="block text-sm">{t("Title")}<Input aria-label={t("Memory title")} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm">{t("Date")}<Input aria-label={t("Memory date")} type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label><label className="text-sm">{t("Rating")}<select aria-label={t("Memory rating")} className="h-10 w-full rounded-md border bg-card px-3" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[1,2,3,4,5].map((r) => <option key={r} value={r}>{r}{t("stars")}</option>)}</select></label></div>
      <select aria-label={t("Memory place")} value={place} onChange={(e) => setPlace(e.target.value)} className="h-11 w-full rounded-md border bg-card px-3"><option value="">{t("No place")}</option>{[...PLACES, ...custom].map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <label className="block text-sm">{t("Notes")}<Textarea aria-label={t("Memory notes")} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      {kept.length > 0 && <div className="grid grid-cols-3 gap-2">{kept.map((key) => <div className="relative aspect-square" key={key}><StoredPhoto photoKey={key} alt={title} /><Button type="button" variant="glass" size="icon" className="absolute right-1 top-1" aria-label={t("Remove photo")} onClick={() => setKept(kept.filter((k) => k !== key))}><Trash2 /></Button></div>)}</div>}
      <label className="block text-sm">{t("Photos")}<Input aria-label={t("Memory photos")} type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} /></label>
      {files.length > 0 && <p className="text-sm text-muted-foreground">{files.length}{t("new photos selected")}</p>}
      <Button disabled={busy} type="submit">{busy ? t("Saving…") : t("Save memory")}</Button>
    </form></DialogContent></Dialog>;
}