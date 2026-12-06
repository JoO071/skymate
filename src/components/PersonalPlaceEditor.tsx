import { lazy, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { CATEGORIES, DESTINATIONS, destinationById, type Category, type Place } from "@/lib/data";
import { actions, uid } from "@/lib/store";
import { savePhoto, deletePhoto } from "@/lib/photos";
import { t } from "@/lib/i18n";

const MapCanvas = lazy(() => import("./MapCanvas"));
export function PersonalPlaceEditor({ onClose, place }: { onClose: () => void; place?: Place }) {
  const [name, setName] = useState(place?.name ?? ""); const [dest, setDest] = useState(place?.destinationId ?? "udaipur");
  const [category, setCategory] = useState<Category>(place?.category ?? "experience"); const [tips, setTips] = useState(place?.tip ?? "");
  const [lat, setLat] = useState(place?.lat ?? 24.5854); const [lng, setLng] = useState(place?.lng ?? 73.7125);
  const [files, setFiles] = useState<File[]>([]); const [busy, setBusy] = useState(false);
  const d = destinationById(dest);
  if (!d) return null;
  async function save() {
    if (!d) return;
    setBusy(true); const photos: string[] = [];
    try {
      for (const file of files) { const key = uid(); await savePhoto(key, file); photos.push(key); }
      const id = place?.id ?? `personal-${uid()}`;
      actions.savePlace({ description: t("Your personal discovery"), image: d.image, rating: 0, hours: 1, cost: 0, ...place, id, name: name.trim(), destinationId: dest, category, lat, lng, tip: tips });
      if (photos.length) actions.addJournal({ id: uid(), placeId: id, title: name.trim(), caption: tips, date: new Date().toISOString().slice(0,10), photoKeys: photos, rating: 5 });
      if (!place) actions.toggleSaved(id); toast.success(t("Personal place saved")); onClose();
    } catch { await Promise.all(photos.map(deletePhoto)); toast.error(t("Couldn't save this place's photos.")); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={(v) => { if (!v && !busy) onClose(); }}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogTitle>{place ? t("Edit personal place") : t("Add a personal place")}</DialogTitle><DialogDescription>{t("Keep your own discoveries and tips.")}</DialogDescription><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
    <Input aria-label={t("Place name")} placeholder={t("Place name")} required value={name} onChange={(e) => setName(e.target.value)} />
    <div className="grid grid-cols-2 gap-2"><select aria-label={t("Place city")} value={dest} onChange={(e) => { setDest(e.target.value); const city = destinationById(e.target.value); if (city) { setLat(city.lat); setLng(city.lng); } }} className="h-11 rounded-md border bg-card px-2">{DESTINATIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><select aria-label={t("Place category")} value={category} onChange={(e) => setCategory(e.target.value as Category)} className="h-11 rounded-md border bg-card px-2">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
    <div className="h-48 overflow-hidden rounded-md"><ClientOnly><Suspense fallback={<p>{t("Loading map…")}</p>}><MapCanvas places={[{ id: "draft", name: name || t("New place"), destinationId: dest, category, description: "", image: "", lat, lng, rating: 0, hours: 1, cost: 0, tip: tips }]} kindOf={() => "saved"} selected="draft" onSelect={() => {}} onTilesFailed={() => {}} focus={{ lat, lng, zoom: 12 }} onPin={(point) => { setLat(point.lat); setLng(point.lng); }} /></Suspense></ClientOnly></div>
    <div className="grid grid-cols-2 gap-2"><label className="text-sm">{t("Latitude")}<Input aria-label={t("Latitude")} type="number" step="any" min={-90} max={90} required value={lat} onChange={(e) => setLat(Number(e.target.value))} /></label><label className="text-sm">{t("Longitude")}<Input aria-label={t("Longitude")} type="number" step="any" min={-180} max={180} required value={lng} onChange={(e) => setLng(Number(e.target.value))} /></label></div>
    <Textarea aria-label={t("Place tips")} placeholder={t("Tips and notes")} value={tips} onChange={(e) => setTips(e.target.value)} /><Input aria-label={t("Place photos")} type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} /><Button type="submit" disabled={busy || !name.trim()}>{busy ? t("Saving…") : t("Save personal place")}</Button>
  </form></DialogContent></Dialog>;
}