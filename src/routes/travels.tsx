import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, MapPin, Star, Trash2, Pencil, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatedNumber, EmptyState, Img, PageHeader, rise, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { StoredPhoto } from "@/components/StoredPhoto";
import { JournalEditor } from "@/components/JournalEditor";
import { PersonalPlaceEditor } from "@/components/PersonalPlaceEditor";
import { PLACES, destinationById } from "@/lib/data";
import { actions, useApp, type JournalEntry } from "@/lib/store";
import { deletePhoto } from "@/lib/photos";
import { photoKeys, travelAnalytics } from "@/lib/analytics";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/travels")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("My Travels — SkyMate") },
    { name: "description", content: t("Your visited places, travel timeline and photo journal, saved on your device.") },
    { property: "og:title", content: t("My Travels — SkyMate") },
    { property: "og:description", content: t("Visited stats, timeline and a private photo journal.") },
  ] }),
  component: Travels,
});

function Travels() {
  const s = useApp((x) => x);
  const a = travelAnalytics(s);
  const [editing, setEditing] = useState<JournalEntry | "new" | null>(null);
  const [viewing, setViewing] = useState<JournalEntry | null>(null);
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);
  const [personal, setPersonal] = useState(false);
  const [shot, setShot] = useState(0);
  const [scope, setScope] = useState("all");
  const places = [...PLACES, ...s.customPlaces];
  const timeline = a.places.map((p) => ({ p, visit: s.visits[p.id] })).sort((x,y) => (y.visit?.date ?? "").localeCompare(x.visit?.date ?? ""));
  const memories = s.journal.filter((j) => scope === "all" || j.placeId === scope).sort((x,y) => y.date.localeCompare(x.date));
  const shownKeys = viewing ? photoKeys(viewing) : [];
  return <div className="space-y-8">
    <PageHeader eyebrow={t("Memories")} title={t("My Travels")}><div className="flex gap-2"><Button variant="outline" onClick={() => setPersonal(true)}><MapPin />{t("Add place")}</Button><Button variant="sun" onClick={() => setEditing("new")}><Plus />{t("New memory")}</Button></div></PageHeader>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[[t("Places"),a.places.length],[t("Cities"),a.cities.size],[t("Regions"),a.regions.size],[t("Countries"),a.countries.size]].map(([label,value]) => <div key={label} className="rounded-lg bg-card p-5 shadow-soft"><AnimatedNumber value={Number(value)} className="font-display text-4xl text-primary" /><p className="text-sm text-muted-foreground">{label}</p></div>)}</div>
    <section><h2 className="mb-4 text-2xl font-semibold">{t("Travel history")}</h2><div className="flex flex-wrap gap-2">{Array.from(a.cities).map((id) => { const d = destinationById(id); return d ? <Button key={id} asChild variant="outline"><Link to="/destination/$id" params={{id}}>{t(d.name)} · {t(d.region)} · {d.country}</Link></Button> : null; })}</div></section>
    <section><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{t("Photo journal")}</h2><select aria-label={t("Journal place filter")} className="h-11 max-w-full rounded-full border bg-card px-3" value={scope} onChange={(e) => setScope(e.target.value)}><option value="all">{t("All places")}</option>{places.map((p) => <option key={p.id} value={p.id}>{t(p.name)}</option>)}</select></div>
    {memories.length ? <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 md:grid-cols-3">{memories.map((j) => { const keys = photoKeys(j); const p = places.find((p) => p.id === j.placeId); return <motion.figure key={j.id} variants={rise} className="relative overflow-hidden rounded-lg bg-card shadow-soft">
      <Button variant="ghost" className="block h-auto w-full rounded-none p-0" aria-label={`View memory ${t(j.title ?? j.caption)}`} onClick={() => { setViewing(j); setShot(0); }}>{keys[0] ? <StoredPhoto photoKey={keys[0]} alt={t(j.title ?? j.caption)} className="aspect-square" /> : p ? <Img src={p.image} alt={t(p.name)} className="aspect-square w-full" /> : <div className="grid aspect-square place-items-center bg-secondary"><Camera /></div>}</Button>
      <figcaption className="space-y-1 p-3"><p className="text-xs text-muted-foreground">{j.date} {keys.length > 0 && `· ${keys.length} photos`}</p><h3 className="font-sans font-semibold">{t(j.title ?? "Travel memory")}</h3><p className="line-clamp-2 text-sm">{t(j.caption)}</p>{j.rating && <p className="text-sm text-teal">{j.rating}/5 ★</p>}<div className="flex gap-1"><Button size="icon" variant="ghost" aria-label={`Edit memory ${t(j.title ?? j.caption)}`} onClick={() => setEditing(j)}><Pencil /></Button><Button size="icon" variant="ghost" aria-label={`Delete memory ${t(j.title ?? j.caption)}`} onClick={() => setDeleting(j)}><Trash2 /></Button></div></figcaption>
    </motion.figure>; })}</motion.div> : <EmptyState icon={<Camera />} title={t("No memories here yet")} body={t("Your photos stay private on this device.")} />}</section>
    <section><h2 className="mb-4 text-2xl font-semibold">{t("Visit timeline")}</h2>{timeline.length ? <ol className="space-y-3 border-l-2 border-secondary pl-4">{timeline.map(({p,visit}) => <li key={p.id}><Link to="/place/$id" params={{id:p.id}} className="flex items-center gap-3 py-2"><Img src={p.image} alt={t(p.name)} className="h-16 w-16 shrink-0 rounded-lg" /><div><p className="text-xs text-muted-foreground">{visit?.date} · {destinationById(p.destinationId)?.name}</p><p className="font-semibold">{t(p.name)}</p><span className="flex items-center gap-1 text-sm"><Star className="h-3 w-3 fill-sun text-sun" />{visit?.rating}/5</span></div></Link></li>)}</ol> : <EmptyState icon={<MapPin />} title={t("No visits yet")} body={t("Your visited places will appear here.")} />}</section>
    {editing && <JournalEditor {...(editing === "new" ? {} : {entry:editing})} onClose={() => setEditing(null)} />}
    {personal && <PersonalPlaceEditor onClose={() => setPersonal(false)} />}
    <Dialog open={Boolean(viewing)} onOpenChange={(v) => { if (!v) setViewing(null); }}><DialogContent className="h-[94dvh] max-w-[96vw] overflow-y-auto"><DialogTitle>{viewing?.title ?? t("Travel memory")}</DialogTitle><DialogDescription>{viewing?.date} · {viewing?.rating ?? "—"}/5</DialogDescription><div className="min-h-0">{shownKeys[shot] ? <StoredPhoto photoKey={shownKeys[shot]} alt={viewing?.title ?? "Memory"} className="h-[65dvh] object-contain" /> : <p>{viewing?.caption}</p>}</div><div className="flex items-center justify-center gap-3"><Button size="icon" variant="outline" aria-label={t("Previous photo")} disabled={shot === 0} onClick={() => setShot(shot-1)}><ChevronLeft /></Button><span>{shownKeys.length ? `${shot+1} / ${shownKeys.length}` : t("Text memory")}</span><Button size="icon" variant="outline" aria-label={t("Next photo")} disabled={shot >= shownKeys.length-1} onClick={() => setShot(shot+1)}><ChevronRight /></Button></div><p>{viewing?.caption}</p></DialogContent></Dialog>
    <Dialog open={Boolean(deleting)} onOpenChange={(v) => { if (!v) setDeleting(null); }}><DialogContent><DialogTitle>{t("Delete this memory?")}</DialogTitle><DialogDescription>{t("Its photos will also be removed from this device.")}</DialogDescription><Button variant="destructive" onClick={() => { if (!deleting) return; void Promise.all(photoKeys(deleting).map(deletePhoto)); actions.removeJournal(deleting.id); setDeleting(null); }}>{t("Delete memory")}</Button></DialogContent></Dialog>
  </div>;
}
