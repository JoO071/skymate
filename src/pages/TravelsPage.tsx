import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MapPin, Plus, Star, Trash2 } from "lucide-react";
import { destinations, getDestination, getPlace, places } from "../data";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { BottomSheet } from "../components/ui/BottomSheet";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Input, Select, Textarea } from "../components/ui/fields";
import { Photo } from "../components/ui/Photo";
import { EmptyState } from "../components/ui/Section";
import { cn } from "../lib/cn";

export function TravelsPage() {
  const { m } = useI18n();
  const [params] = useSearchParams();
  const journal = useAppState((s) => s.journal);
  const visits = useAppState((s) => s.visits);
  const saved = useAppState((s) => s.saved);
  const customPlaces = useAppState((s) => s.customPlaces);
  const [sheet, setSheet] = useState<"memory" | "place" | null>(null);
  const [placeId, setPlaceId] = useState(params.get("place") ?? places[0].id);
  const [caption, setCaption] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [customName, setCustomName] = useState("");
  const [customDestination, setCustomDestination] = useState(destinations[0].id);
  const [customDate, setCustomDate] = useState(new Date().toISOString().slice(0, 10));
  const [scope, setScope] = useState("all");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!caption.trim()) return;
    actions.addJournal({ placeId, caption: caption.trim(), date });
    setCaption("");
    setSheet(null);
  };

  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    if (!customName.trim()) return;
    actions.addCustomPlace({ name: customName.trim(), destinationId: customDestination, date: customDate });
    setCustomName("");
    setSheet(null);
  };

  const visitedPlaces = Object.keys(visits).map((id) => getPlace(id)).filter((p) => p != null);
  const visitedDestinations = [...new Set(visitedPlaces.map((p) => p.destinationId))];
  const cityCount = visitedDestinations.length;
  const regionCount = new Set(visitedDestinations.map((id) => getDestination(id)?.region)).size;
  const countryCount = new Set(visitedDestinations.map((id) => getDestination(id)?.country)).size;

  const stats = [
    { label: m.travels.stats.places, value: visitedPlaces.length + customPlaces.length },
    { label: m.travels.stats.cities, value: cityCount },
    { label: m.travels.stats.regions, value: regionCount },
    { label: m.travels.stats.countries, value: countryCount },
  ];

  const timeline = Object.entries(visits)
    .map(([id, visit]) => ({ place: getPlace(id), visit }))
    .filter((entry) => entry.place != null)
    .sort((a, b) => b.visit.date.localeCompare(a.visit.date));

  const memories = journal
    .filter((entry) => scope === "all" || entry.placeId === scope)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

  const miniList = (ids: string[], empty: string) =>
    ids.length ? (
      <ul className="space-y-2">
        {ids.map((id) => {
          const place = getPlace(id);
          return place ? (
            <li key={id}>
              <Link to={`/place/${id}`} className="flex items-center gap-3 rounded-lg bg-muted p-2">
                <Photo src={place.image} alt={place.name} className="h-12 w-12 rounded-lg" />
                <span className="text-sm font-semibold">{place.name}</span>
              </Link>
            </li>
          ) : null;
        })}
      </ul>
    ) : (
      <p className="text-sm text-muted-foreground">{empty}</p>
    );

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={m.travels.subtitle} title={m.travels.title}>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSheet("place")}><MapPin />{m.travels.addPlaceShort}</Button>
          <Button onClick={() => setSheet("memory")}><Plus />{m.travels.newMemory}</Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-card p-5 shadow-soft">
            <p className="font-display text-4xl text-primary">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{m.travels.history}</h2>
        {visitedDestinations.length === 0 && customPlaces.length === 0 ? (
          <p className="text-sm text-muted-foreground">{m.travels.emptyHistory}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {visitedDestinations.map((id) => {
              const destination = getDestination(id);
              return destination ? (
                <Button key={id} asChild variant="outline">
                  <Link to={`/destination/${id}`}>{destination.name} · {destination.region} · {getDestination(id)?.country}</Link>
                </Button>
              ) : null;
            })}
            {customPlaces.map((place) => (
              <span key={place.id} className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-foreground">
                {place.name}
                <span className="text-xs text-muted-foreground">{getDestination(place.destinationId)?.name} · {place.date}</span>
                <button type="button" aria-label={m.common.delete} onClick={() => actions.deleteCustomPlace(place.id)} className="text-muted-foreground hover:text-foreground">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">{m.travels.journal}</h2>
          <Select aria-label={m.travels.journalFilter} className="max-w-full" value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="all">{m.travels.allPlaces}</option>
            {places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
          </Select>
        </div>
        {memories.length === 0 ? (
          <EmptyState>{m.travels.empty}</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {memories.map((entry) => {
              const place = getPlace(entry.placeId);
              return (
                <figure key={entry.id} className="relative overflow-hidden rounded-lg bg-card shadow-soft">
                  <Photo src={place?.image} alt={place?.name ?? ""} className="aspect-square w-full" />
                  <figcaption className="space-y-1 p-3">
                    <p className="text-xs text-muted-foreground">{entry.date} · {place?.name}</p>
                    <h3 className="font-semibold">{m.travels.memory}</h3>
                    <p className="line-clamp-2 text-sm">{entry.caption}</p>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" aria-label={m.common.delete} onClick={() => actions.deleteJournal(entry.id)}><Trash2 /></Button>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{m.travels.timeline}</h2>
        {timeline.length === 0 ? (
          <EmptyState>{m.travels.emptyTimeline}</EmptyState>
        ) : (
          <ol className="space-y-3 border-s-2 border-secondary ps-4">
            {timeline.map(({ place, visit }) => (
              <li key={place!.id}>
                <Link to={`/place/${place!.id}`} className="flex items-center gap-3 py-2">
                  <Photo src={place!.image} alt={place!.name} className="h-16 w-16 shrink-0 rounded-lg" />
                  <div>
                    <p className="text-xs text-muted-foreground">{visit.date} · {getDestination(place!.destinationId)?.name}</p>
                    <p className="font-semibold">{place!.name}</p>
                    {typeof visit.rating === "number" && (
                      <span className="flex items-center gap-1 text-sm"><Star className="h-3 w-3 fill-sun text-sun" />{visit.rating}/5</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-semibold">{m.travels.visited}</h2>
          {miniList(Object.keys(visits), m.travels.empty)}
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">{m.travels.bucket}</h2>
          {miniList(saved, m.travels.emptyBucket)}
        </section>
      </div>

      <BottomSheet open={sheet === "memory"} onClose={() => setSheet(null)} title={m.travels.newMemory}>
        <form onSubmit={submit} className="grid gap-3">
          <Select aria-label={m.travels.place} value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
            {places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
          </Select>
          <Input type="date" aria-label={m.travels.date} value={date} onChange={(e) => setDate(e.target.value)} />
          <Textarea aria-label={m.travels.caption} placeholder={m.travels.caption} value={caption} onChange={(e) => setCaption(e.target.value)} />
          <Button type="submit">{m.common.add}</Button>
        </form>
      </BottomSheet>

      <BottomSheet open={sheet === "place"} onClose={() => setSheet(null)} title={m.travels.addPlace}>
        <form onSubmit={submitCustom} className="grid gap-3">
          <Input aria-label={m.travels.placeName} placeholder={m.travels.placeNamePlaceholder} value={customName} onChange={(e) => setCustomName(e.target.value)} />
          <Select aria-label={m.travels.where} value={customDestination} onChange={(e) => setCustomDestination(e.target.value)}>
            {destinations.map((destination) => <option key={destination.id} value={destination.id}>{destination.name}</option>)}
          </Select>
          <Input type="date" aria-label={m.travels.when} value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
          <Button type="submit">{m.travels.addPlaceButton}</Button>
        </form>
      </BottomSheet>
    </div>
  );
}
