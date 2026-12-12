import { createFileRoute, Link } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPinOff, Star, WifiOff, Navigation, LocateFixed } from "lucide-react";
import { BottomSheet, Img, PageHeader, SaveButton } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { COUNTRIES, DESTINATIONS, PLACES, destinationById, type CountryCode } from "@/lib/data";
import { photoKeys } from "@/lib/analytics";
import { StoredPhoto } from "@/components/StoredPhoto";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { MarkerKind } from "@/components/MapCanvas";
import { t } from "@/lib/i18n";

const MapCanvas = lazy(() => import("@/components/MapCanvas"));

export const Route = createFileRoute("/map")({
  validateSearch: (s: Record<string, unknown>): { place?: string } => (typeof s["place"] === "string" ? { place: s["place"] } : {}),
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Map — SkyMate") },
    { name: "description", content: t("An interactive map of your visited places and bucket list.") },
    { property: "og:title", content: t("Travel map — SkyMate") },
    { property: "og:description", content: t("See visited and bucket-list places on a map.") },
  ] }),
  component: MapPage,
});

type Filter = "all" | "visited" | "saved" | "memories";
const FILTER_LABELS: Record<Filter, string> = { all: "All", visited: "Visited", saved: "Bucket list", memories: "Memories" };

function MapPage() {
  const search = Route.useSearch();
  const custom = useApp((s) => s.customPlaces);
  const journal = useApp((s) => s.journal);
  const precise = useApp((s) => s.privacy.preciseLocation);
  const [locationError, setLocationError] = useState("");
  const memoryKeys = Object.fromEntries(journal.filter((j) => j.placeId && photoKeys(j)[0]).map((j) => [j.placeId,photoKeys(j)[0]]));
  const visits = useApp((s) => s.visits);
  const saved = useApp((s) => s.saved);
  const [filter, setFilter] = useState<Filter>("all");
  const home = useApp((s) => s.country);
  const [country, setCountry] = useState<CountryCode | "all">(home);
  // The stored home country arrives after hydration, so the map follows it once it is known.
  useEffect(() => { setCountry(home); }, [home]);
  const [selected, setSelected] = useState<string | null>(search.place ?? null);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [focus, setFocus] = useState<{ lat: number; lng: number; zoom: number }>();
  const kindOf = (id: string): MarkerKind => (visits[id] ? "visited" : saved.includes(id) ? "saved" : "other");
  const inCountry = useMemo(() => [...PLACES, ...custom].filter((p) => country === "all" || destinationById(p.destinationId)?.country === country), [country, custom]);
  // The cities themselves belong on the map: a country must never look empty just because its sights are not listed yet.
  const cityPins = useMemo(() => {
    const sights = new Map<string, number>();
    for (const p of [...PLACES, ...custom]) sights.set(p.destinationId, (sights.get(p.destinationId) ?? 0) + 1);
    return DESTINATIONS.filter((d) => country === "all" || d.country === country)
      .filter((d) => Number.isFinite(d.lat) && Number.isFinite(d.lng))
      .sort((a, b) => (sights.get(b.id) ?? 0) - (sights.get(a.id) ?? 0))
      .slice(0, country === "all" ? 40 : 15)
      .map((d) => ({ id: d.id, destinationId: d.id, name: d.name, description: d.description, category: "experience" as const, lat: d.lat, lng: d.lng, image: d.image, rating: 0, hours: 0, cost: 0, tip: "" }));
  }, [country, custom]);
  const places = useMemo(() => inCountry.filter((p) => filter === "all" || (filter === "visited" ? visits[p.id] : filter === "saved" ? saved.includes(p.id) : journal.some((j) => j.placeId === p.id))), [inCountry, filter, visits, saved, journal]);
  // Centre the map on the chosen country, from its own places and cities, so a traveller lands where they are going.
  const countryFocus = useMemo(() => {
    if (country === "all") return undefined;
    const pts = [...inCountry.map((p) => ({ lat: p.lat, lng: p.lng })), ...DESTINATIONS.filter((d) => d.country === country).map((d) => ({ lat: d.lat, lng: d.lng }))].filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
    if (!pts.length) return undefined;
    const lat = pts.reduce((a, p) => a + p.lat, 0) / pts.length;
    const lng = pts.reduce((a, p) => a + p.lng, 0) / pts.length;
    const span = Math.max(...pts.map((p) => Math.abs(p.lat - lat)), ...pts.map((p) => Math.abs(p.lng - lng)));
    const zoom = span < 0.6 ? 10 : span < 1.5 ? 9 : span < 4 ? 7 : span < 9 ? 6 : 5;
    return { lat, lng, zoom };
  }, [country, inCountry]);
  const sel = [...PLACES,...custom].find((p) => p.id === selected);
  const selCity = DESTINATIONS.find((d) => d.id === selected);

  useEffect(() => { const offline=() => setTilesFailed(true); window.addEventListener("offline",offline); return () => window.removeEventListener("offline",offline); }, []);
  return (
    <div>
      <PageHeader eyebrow={t("Wander")} title={t("Map")}>
        <div className="flex rounded-full bg-muted p-1" role="group" aria-label={t("Marker filter")}>
          {(["all", "visited", "saved", "memories"] as const).map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("h-9 rounded-full px-4 text-sm font-medium", filter === f ? "bg-card shadow-soft" : "text-muted-foreground")}>{t(FILTER_LABELS[f])}</button>
          ))}
        </div>
      </PageHeader>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Navigation className="h-4 w-4 text-teal" />
          <span className="sr-only">{t("Country")}</span>
          <select aria-label={t("Country")} value={country} onChange={(e) => setCountry(e.target.value as CountryCode | "all")} className="h-11 rounded-full border bg-card px-3 text-sm font-medium text-foreground">
            <option value="all">{t("All countries")}</option>
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {t(c.name)}</option>)}
          </select>
        </label>
        <p className="text-sm text-muted-foreground">{cityPins.length} {t(cityPins.length === 1 ? "city" : "cities")} · {places.length} {t(places.length === 1 ? "place" : "places")}</p>
      </div>
      {precise && <Button variant="outline" className="mb-3" onClick={() => { if (!navigator.geolocation) { setLocationError("Location is unavailable in this browser."); return; } navigator.geolocation.getCurrentPosition((p) => setFocus({lat:p.coords.latitude,lng:p.coords.longitude,zoom:13}), () => setLocationError("Location permission was denied or your position is unavailable.")); }}><LocateFixed />{t("My location")}</Button>}
      {locationError && <p role="status" className="mb-3 text-sm text-destructive">{locationError}</p>}
      <div className="relative h-[60vh] min-h-[420px] overflow-hidden rounded-[2rem] bg-muted shadow-soft">
        <ClientOnly fallback={<div className="h-full animate-pulse bg-muted" />}>
          <Suspense fallback={<div className="grid h-full place-items-center text-muted-foreground">{t("Loading map…")}</div>}>
            <MapCanvas places={[...cityPins, ...places]} memoryKeys={memoryKeys} kindOf={kindOf} selected={selected} onSelect={setSelected} onTilesFailed={() => setTilesFailed(true)} {...((focus ?? countryFocus) ? { focus: (focus ?? countryFocus)! } : {})} />
          </Suspense>
        </ClientOnly>
        {tilesFailed && (
          <div role="status" className="absolute left-14 right-3 top-3 z-[450] flex items-start gap-2 rounded-lg bg-card p-3 text-sm shadow-soft">
            <WifiOff className="h-4 w-4 text-sun" />{t("Map tiles are unavailable. An internet connection is needed for the street map and directions. Your saved and visited pins and local memory photos remain available.")}
          </div>
        )}
        {places.length === 0 && (
          <div className="absolute inset-x-0 top-1/3 z-[450] mx-auto w-fit rounded-2xl bg-card p-4 text-center shadow-soft"><MapPinOff className="mx-auto mb-1 text-muted-foreground" />{t("No places in this filter yet.")}</div>
        )}
        <div className="absolute bottom-3 left-3 z-[400] flex gap-3 rounded-full bg-card/90 px-3 py-1.5 text-xs shadow-soft backdrop-blur">
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-primary" />{t("Visited")}</span>
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-sun" />{t("Bucket list")}</span>
          <span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full bg-ocean" />{t("Other")}</span>
        </div>
        <BottomSheet open={Boolean(sel ?? selCity)} onClose={() => setSelected(null)} title={sel?.name ?? selCity?.name ?? t("Place")}>
          {selCity && !sel && (
            <div className="flex gap-4">
              <Img src={selCity.image} alt={t(selCity.name)} gradient={selCity.gradient} className="h-24 w-24 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1 pr-8">
                <p className="text-xs text-muted-foreground">{t(selCity.region)}</p>
                <h2 className="font-sans text-lg font-semibold">{t(selCity.name)}</h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">{t(selCity.description)}</p>
                <div className="mt-2 flex items-center gap-2"><Button asChild size="sm"><Link to="/destination/$id" params={{ id: selCity.id }}>{t("Open guide")}</Link></Button><SaveButton placeId={selCity.id} /></div>
              </div>
            </div>
          )}
          {sel && (
            <motion.div key={sel.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4">
              {memoryKeys[sel.id] ? <StoredPhoto photoKey={memoryKeys[sel.id]} alt={t(sel.name)} className="h-24 w-24 shrink-0 rounded-lg" /> : <Img src={sel.image} alt={t(sel.name)} gradient={destinationById(sel.destinationId)?.gradient} className="h-24 w-24 shrink-0 rounded-2xl" />}
              <div className="min-w-0 flex-1 pr-8">
                <p className="text-xs text-muted-foreground">{destinationById(sel.destinationId)?.name} · <Star className="inline h-3 w-3 fill-sun text-sun" /> {sel.rating}{visits[sel.id] && t(" · Visited")}</p>
                <h2 className="font-sans text-lg font-semibold">{t(sel.name)}</h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">{t(sel.description)}</p>
                <div className="mt-2 flex items-center gap-2"><Button asChild size="sm"><Link to="/place/$id" params={{ id: sel.id }}>{t("View place")}</Link></Button><SaveButton placeId={sel.id} /><Button asChild size="icon" variant="outline"><a aria-label={t("Directions to place")} href={`https://www.openstreetmap.org/directions?to=${sel.lat}%2C${sel.lng}`} target="_blank" rel="noreferrer"><Navigation /></a></Button></div>
              </div>
            </motion.div>
          )}
        </BottomSheet>
      </div>
      <div className="mt-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{t("Places on the map")}</p>
        {(places.length + cityPins.length) === 0 ? <p className="text-sm text-muted-foreground">{t("No places in this filter yet.")}</p> : (
          <div className="flex flex-wrap gap-2">
            {cityPins.map((city) => (
              <button key={city.id} type="button" onClick={() => setSelected(city.id)} aria-pressed={selected === city.id} className={cn("flex max-w-full items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold", selected === city.id ? "border-primary bg-secondary" : "bg-card")}>
                <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-primary/70" />
                <span className="min-w-0">{t(city.name)}</span>
              </button>
            ))}
            {places.map((place) => (
              <button key={place.id} type="button" onClick={() => setSelected(place.id)} aria-pressed={selected === place.id} className={cn("flex max-w-full items-center gap-2 rounded-full border px-3 py-2 text-sm", selected === place.id ? "border-primary bg-secondary font-semibold" : "bg-card")}>
                <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", visits[place.id] ? "bg-primary" : saved.includes(place.id) ? "bg-sun" : "bg-ocean")} />
                <span className="min-w-0">{t(place.name)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("Map data © OpenStreetMap contributors.")}</p>
    </div>
  );
}
