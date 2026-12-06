import { useEffect, useRef } from "react";
import type { Map as LMap, Marker } from "leaflet";
import type { Place } from "@/lib/data";
import { loadPhotoUrl } from "@/lib/photos";
import { t } from "@/lib/i18n";

export type MarkerKind = "visited" | "saved" | "other";
interface Props { places: Place[]; kindOf: (id: string) => MarkerKind; selected: string | null; onSelect: (id: string) => void; onTilesFailed: () => void; focus?: { lat: number; lng: number; zoom: number }; onPin?: (point: { lat: number; lng: number }) => void; memoryKeys?: Record<string, string | undefined> }

const html = (kind: MarkerKind, sel: boolean) =>
  `<span class="te-pin te-${kind}${sel ? " te-sel" : ""}"></span>`;

export default function MapCanvas({ places, kindOf, selected, onSelect, onTilesFailed, focus, onPin, memoryKeys }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const markers = useRef<Map<string, Marker>>(new Map());
  const photos = useRef<Record<string, string>>({});
  const L = useRef<typeof import("leaflet") | null>(null);
  const cb = useRef({ onSelect, onTilesFailed, onPin });
  cb.current = { onSelect, onTilesFailed, onPin };
  const latest = useRef({ places, kindOf, selected, focus });
  latest.current = { places, kindOf, selected, focus };

  const memorySignature = JSON.stringify(memoryKeys ?? {});
  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    photos.current = {};
    void Promise.all(Object.entries(JSON.parse(memorySignature) as Record<string, string>).map(async ([id, key]) => {
      try { const url = await loadPhotoUrl(key); if (url) { if (active) { urls.push(url); photos.current[id] = url; sync(); } else URL.revokeObjectURL(url); } } catch { /* keep regular pin */ }
    }));
    return () => { active = false; urls.forEach((url) => URL.revokeObjectURL(url)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memorySignature]);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | null = null;
    void import("leaflet").then((mod) => {
      if (cancelled || !el.current) return;
      const Lf = (mod as unknown as { default?: typeof import("leaflet") }).default ?? mod;
      L.current = Lf;
      const m = Lf.map(el.current, { zoomControl: true, attributionControl: true }).setView([22, 55], 4);
      let errors = 0;
      Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: t("© OpenStreetMap contributors") })
        .on("tileerror", () => { errors++; if (errors === 4) cb.current.onTilesFailed(); }).addTo(m);
      map.current = m;
      observer = new ResizeObserver(() => m.invalidateSize({ pan: false }));
      observer.observe(el.current);
      m.on("click", (e) => cb.current.onPin?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
      if (!navigator.onLine) cb.current.onTilesFailed();
      m.fire("te-ready");
      setTimeout(() => m.invalidateSize(), 50);
      sync();
      const current = latest.current;
      const point = current.places.find((p) => p.id === current.selected);
      if (current.focus) m.setView([current.focus.lat, current.focus.lng], current.focus.zoom);
      else if (point) m.setView([point.lat, point.lng], 12);
    });
    return () => { cancelled = true; observer?.disconnect(); map.current?.remove(); map.current = null; markers.current.clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function sync() {
    const { places, kindOf, selected } = latest.current;
    const m = map.current, Lf = L.current;
    if (!m || !Lf) return;
    const ids = new Set(places.map((p) => p.id));
    markers.current.forEach((mk, id) => { if (!ids.has(id)) { mk.remove(); markers.current.delete(id); } });
    places.forEach((p) => {
      const image = photos.current[p.id];
      const pinHtml = image ? `<span class="te-pin te-photo${selected === p.id ? " te-sel" : ""}"><img src="${image}" alt="" /></span>` : html(kindOf(p.id), selected === p.id);
      const icon = Lf.divIcon({ className: "te-icon", html: pinHtml, iconSize: [28, 28], iconAnchor: [14, 14] });
      let mk = markers.current.get(p.id);
      if (!mk) {
        mk = Lf.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name, keyboard: true, riseOnHover: true }).on("click", () => cb.current.onSelect(p.id)).addTo(m);
        markers.current.set(p.id, mk);
      } else { mk.setIcon(icon); mk.setLatLng([p.lat,p.lng]); }
      if (selected === p.id) mk.setZIndexOffset(1000); else mk.setZIndexOffset(0);
    });
  }

  useEffect(sync);
  useEffect(() => {
    const p = places.find((x) => x.id === selected);
    if (p && map.current) map.current.flyTo([p.lat, p.lng], Math.max(map.current.getZoom(), 12), { duration: 0.8, animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  }, [selected, places]);
  useEffect(() => { if (focus && map.current) map.current.flyTo([focus.lat, focus.lng], focus.zoom, { duration: 0.8, animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches }); }, [focus]);

  return <div ref={el} className="h-full w-full" role="application" aria-label={t("Map of places")} />;
}
