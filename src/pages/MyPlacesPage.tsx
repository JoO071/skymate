import { useState } from "react";
import { MapPinPlus, Pencil, Search, Trash2, X } from "lucide-react";
import { destinations, getDestination } from "../data";
import { actions, useAppState, type CustomPlace } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Input, Select, Textarea } from "../components/ui/fields";
import { EmptyState, PageTitle } from "../components/ui/Section";

const newId = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

export function MyPlacesPage() {
  const { m, fill } = useI18n();
  const places = useAppState((s) => s.customPlaces);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CustomPlace | null>(null);
  const [deleting, setDeleting] = useState<CustomPlace | null>(null);

  const shown = places.filter((p) => `${p.name} ${p.tip ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader eyebrow={m.myPlaces.eyebrow} title={m.myPlaces.title} />
        <Button onClick={() => setEditing({ id: newId(), name: "", destinationId: destinations[0]?.id ?? "", date: today(), tip: "" })}>
          <MapPinPlus className="h-4 w-4" /> {m.myPlaces.add}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">{m.myPlaces.private}</p>
      <Input aria-label={m.myPlaces.search} placeholder={m.myPlaces.search} value={query} onChange={(e) => setQuery(e.target.value)} />

      {shown.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((place) => (
            <div key={place.id} className="rounded-3xl bg-card p-5 shadow-soft">
              <p className="text-xs font-semibold text-teal">{getDestination(place.destinationId)?.name}</p>
              <h2 className="mt-1 break-words text-xl font-semibold">{place.name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{fill(m.myPlaces.added, { date: place.date })}</p>
              {place.tip && <p className="mt-2 text-sm text-muted-foreground">{place.tip}</p>}
              <div className="mt-3 flex gap-1">
                <Button size="icon" variant="ghost" aria-label={`${m.myPlaces.edit} ${place.name}`} onClick={() => setEditing({ ...place })}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`${m.myPlaces.delete} ${place.name}`} onClick={() => setDeleting(place)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState>
          <span className="mb-2 flex justify-center">{query ? <Search className="h-6 w-6" /> : <MapPinPlus className="h-6 w-6" />}</span>
          <strong className="block text-base text-foreground">{query ? m.myPlaces.noMatch : m.myPlaces.empty}</strong>
          {m.myPlaces.emptyBody}
        </EmptyState>
      )}

      {editing && (
        <div role="dialog" aria-modal="true" aria-label={places.some((p) => p.id === editing.id) ? m.myPlaces.edit : m.myPlaces.add} className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-lg rounded-3xl bg-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{places.some((p) => p.id === editing.id) ? m.myPlaces.edit : m.myPlaces.add}</h2>
              <Button size="icon" variant="ghost" aria-label={m.common.cancel} onClick={() => setEditing(null)}><X className="h-4 w-4" /></Button>
            </div>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editing.name.trim()) return;
                const clean = { ...editing, name: editing.name.trim(), tip: (editing.tip ?? "").trim() };
                if (places.some((p) => p.id === clean.id)) actions.updateCustomPlace(clean);
                else actions.addCustomPlace({ name: clean.name, destinationId: clean.destinationId, date: clean.date, tip: clean.tip });
                setEditing(null);
              }}
            >
              <label className="block text-sm font-semibold">
                {m.myPlaces.name}
                <Input className="mt-2" required placeholder={m.myPlaces.namePlaceholder} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  {m.myPlaces.where}
                  <Select className="mt-2 w-full" value={editing.destinationId} onChange={(e) => setEditing({ ...editing, destinationId: e.target.value })}>
                    {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </Select>
                </label>
                <label className="text-sm font-semibold">
                  {m.myPlaces.when}
                  <Input className="mt-2" type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                {m.myPlaces.note}
                <Textarea className="mt-2" placeholder={m.myPlaces.notePlaceholder} value={editing.tip ?? ""} onChange={(e) => setEditing({ ...editing, tip: e.target.value })} />
              </label>
              <Button type="submit" disabled={!editing.name.trim()}>{m.myPlaces.save}</Button>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div role="dialog" aria-modal="true" aria-label={m.myPlaces.deleteQ} className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setDeleting(null)}>
          <div className="w-full max-w-sm rounded-3xl bg-card p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold">{m.myPlaces.deleteQ}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{fill(m.myPlaces.deleteBody, { name: deleting.name })}</p>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>{m.common.cancel}</Button>
              <Button variant="destructive" onClick={() => { actions.deleteCustomPlace(deleting.id); setDeleting(null); }}>{m.myPlaces.delete}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
