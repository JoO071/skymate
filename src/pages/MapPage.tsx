import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MapPinOff, Navigation, Star } from "lucide-react";
import { destinations, getDestination, getPlace } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { PlacesMap } from "../components/PlacesMap";
import { BottomSheet } from "../components/ui/BottomSheet";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Photo } from "../components/ui/Photo";
import { cn } from "../lib/cn";

type Filter = "all" | "visited" | "bucket" | "memories";

/** Interactive map with a marker filter, destination shortcuts and a sheet for the picked place. */
export function MapPage() {
  const { m } = useI18n();
  const [params, setParams] = useSearchParams();
  const visits = useAppState((s) => s.visits);
  const precise = useAppState((s) => s.privacy.preciseLocation);
  const destinationParam = params.get("destination") ?? "";
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [locationError, setLocationError] = useState("");

  const place = selected ? getPlace(selected) : undefined;
  /** The curated destinations (they carry a real daily budget); the catalog also holds auto-imported ones. */
  const chipDestinations = destinations.filter((d) => d.dailyBudget > 0);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: m.common.all },
    { id: "visited", label: m.map.legendVisited },
    { id: "bucket", label: m.map.legendBucket },
    { id: "memories", label: m.map.legendMemory },
  ];

  const locate = () => {
    if (!navigator.geolocation) {
      setLocationError(m.map.locationUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationError("");
        setParams({ destination: nearestDestination(position.coords.latitude, position.coords.longitude) }, { replace: true });
      },
      () => setLocationError(m.map.locationDenied),
    );
  };

  return (
    <div>
      <PageHeader eyebrow={m.map.eyebrow} title={m.map.title}>
        <div className="flex rounded-full bg-muted p-1" role="group" aria-label={m.map.filterLabel}>
          {filters.map((f) => (
            <button
              key={f.id}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn("h-9 rounded-full px-4 text-sm font-medium", filter === f.id ? "bg-card shadow-soft" : "text-muted-foreground")}
            >
              {f.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="mb-3 flex flex-wrap gap-2">
        {chipDestinations.map((d) => (
          <Button key={d.id} size="sm" variant="outline" onClick={() => setParams({ destination: d.id })}>{d.name}</Button>
        ))}
      </div>

      {precise && (
        <Button variant="outline" className="mb-3" onClick={locate}><Navigation />{m.map.myLocation}</Button>
      )}
      {locationError && <p role="status" className="mb-3 text-sm text-destructive">{locationError}</p>}

      <div className="relative h-[60vh] min-h-[420px] overflow-hidden rounded-[2rem] bg-muted shadow-soft">
        <PlacesMap
          destinationId={destinationParam || undefined}
          filter={filter}
          showFilters={false}
          showLegend={false}
          selectedId={selected}
          onSelect={setSelected}
        />
        <div className="absolute bottom-3 start-3 z-[400] flex gap-3 rounded-full bg-card/90 px-3 py-1.5 text-xs shadow-soft backdrop-blur">
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-emerald-600" />{m.map.legendVisited}</span>
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-amber-600" />{m.map.legendBucket}</span>
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-blue-600" />{m.map.legendOther}</span>
        </div>
        {filter === "visited" && Object.keys(visits).length === 0 && (
          <div className="absolute inset-x-0 top-1/3 z-[400] mx-auto w-fit rounded-2xl bg-card p-4 text-center shadow-soft">
            <MapPinOff className="mx-auto mb-1 text-muted-foreground" />{m.map.emptyFilter}
          </div>
        )}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">{m.map.credit}</p>

      <BottomSheet open={Boolean(place)} onClose={() => setSelected(null)} title={place?.name ?? m.map.title}>
        {place && (
          <div className="flex gap-4">
            <Photo src={place.image} alt={place.name} className="h-24 w-24 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {getDestination(place.destinationId)?.name} · <Star className="inline h-3 w-3 fill-sun text-sun" /> {place.rating}
                {visits[place.id] ? ` · ${m.map.legendVisited}` : ""}
              </p>
              <h2 className="text-lg font-semibold">{place.name}</h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">{place.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <Button asChild size="sm"><Link to={`/place/${place.id}`}>{m.map.viewPlace}</Link></Button>
                <Button asChild size="icon" variant="outline">
                  <a aria-label={m.map.directions} href={`https://www.openstreetmap.org/directions?to=${place.lat}%2C${place.lng}`} target="_blank" rel="noreferrer"><Navigation /></a>
                </Button>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

/** Picks the destination whose centre is closest to a coordinate, so "my location" lands somewhere useful. */
function nearestDestination(lat: number, lng: number) {
  let best = destinations[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const destination of destinations) {
    const distance = (destination.lat - lat) ** 2 + (destination.lng - lng) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = destination;
    }
  }
  return best.id;
}
