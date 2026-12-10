import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPinPlus, Pencil, Search, Trash2 } from "lucide-react";
import { PageHeader, EmptyState, PlaceCard } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonalPlaceEditor } from "@/components/PersonalPlaceEditor";
import { actions, useApp } from "@/lib/store";
import { type Place } from "@/lib/data";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { photoKeys } from "@/lib/analytics";
import { deletePhoto } from "@/lib/photos";
import { toast } from "sonner";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/my-places")({ head: () => ({ meta: [{ title: t("Places I added — SkyMate") }, { name: "description", content: t("Browse and edit your personal travel discoveries, saved privately on this device.") }, { property: "og:title", content: t("SkyMate personal places") }, { property: "og:description", content: t("Your own hidden gems, tips and map pins.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: MyPlaces });
function MyPlaces() {
  const places = useApp((s) => s.customPlaces);
  const journal = useApp((s) => s.journal);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Place | "new" | null>(null);
  const [deleting, setDeleting] = useState<Place | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = places.filter((p) => `${t(p.name)} ${t(p.tip)}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="space-y-6"><PageHeader eyebrow={t("Your discoveries")} title={t("Places I added")}><Button onClick={() => setEditing("new")}><MapPinPlus />{t("Add place")}</Button></PageHeader><p className="text-sm text-muted-foreground">{t("Private to this device.")}</p><Input aria-label={t("Search personal places")} placeholder={t("Search your places…")} value={query} onChange={(e) => setQuery(e.target.value)} />
    {shown.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <div key={p.id}><PlaceCard p={p} /><div className="mt-2 flex gap-2"><Button size="icon" variant="ghost" aria-label={`Edit ${t(p.name)}`} title={t("Edit place")} onClick={() => setEditing(p)}><Pencil /></Button><Button size="icon" variant="ghost" aria-label={`Delete ${t(p.name)}`} title={t("Delete place")} onClick={() => setDeleting(p)}><Trash2 /></Button></div></div>)}</div> : <EmptyState icon={query ? <Search /> : <MapPinPlus />} title={query ? t("No matching places") : t("No personal places yet")} body={t("Your own discoveries appear here.")} />}
    {editing && <PersonalPlaceEditor {...(editing === "new" ? {} : { place: editing })} onClose={() => setEditing(null)} />}
    <Dialog open={Boolean(deleting)} onOpenChange={(v) => { if (!v && !busy) setDeleting(null); }}><DialogContent><DialogTitle>{t("Delete personal place?")}</DialogTitle><DialogDescription>{t("This removes")} {deleting?.name}{t(", its visit, notes and memories from this device. This cannot be undone.")}</DialogDescription><div className="flex gap-2"><Button disabled={busy} variant="outline" onClick={() => setDeleting(null)}>{t("Cancel")}</Button><Button disabled={busy} variant="destructive" onClick={async () => { if (!deleting) return; setBusy(true); try { const keys = journal.filter((j) => j.placeId === deleting.id).flatMap(photoKeys); await Promise.all(keys.map(deletePhoto)); actions.deletePlace(deleting.id); setDeleting(null); } catch { toast.error(t("Could not delete the place photos. Try again.")); } finally { setBusy(false); } }}>{t("Delete place")}</Button></div></DialogContent></Dialog>
  </div>;
}