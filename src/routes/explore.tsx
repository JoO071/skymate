import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Search, SearchX } from "lucide-react";
import { DestinationCard, EmptyState, PageHeader, PlaceCard, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { DISCOVERY_FILTERS, matchesFilter, searchPlace, type DiscoveryFilter } from "@/lib/discovery";
import { Input } from "@/components/ui/input";
import { countryName, CATEGORIES, COUNTRIES, DESTINATIONS, DISHES, PLACES, destinationById, type Category, type CountryCode } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/explore")({
  validateSearch: (s: Record<string, unknown>): { category?: Category } => { const c = CATEGORIES.find((c) => c.id === s["category"]); return c ? {category:c.id} : {}; },
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Explore places — SkyMate") },
    { name: "description", content: t("Search destinations, heritage sites, nature, markets and food across 19 countries with SkyMate.") },
    { property: "og:title", content: t("Explore — SkyMate") },
    { property: "og:description", content: t("Search and filter places to visit.") },
  ] }),
  component: Explore,
});

const chip = (on: boolean) => cn("h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors", on ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-soft hover:bg-muted");

function Explore() {
  const search = Route.useSearch();
  const visits = useApp((s) => s.visits);
  const custom = useApp((s) => s.customPlaces);
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [filters, setFilters] = useState<DiscoveryFilter[]>([]);
  const home = useApp((s) => s.country);
  const saved = useApp((s) => s.saved);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | null>(search.category ?? null);
  const [country, setCountry] = useState<CountryCode | "all">("all");
  const [sort, setSort] = useState<"rating" | "cost" | "name">("rating");
  const [tab, setTab] = useState<"all" | "saved">("all");
  const [destinationLimit, setDestinationLimit] = useState(12);
  const [placeLimit, setPlaceLimit] = useState(24);
  const active = country === "all" ? null : country;
  useEffect(() => { setDestinationLimit(12); setPlaceLimit(24); }, [q, cat, country, region, city, filters, sort, tab]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...PLACES, ...custom].filter((p) => {
      const d = destinationById(p.destinationId);
      if (tab === "saved" && !saved.includes(p.id)) return false;
      if (cat && p.category !== cat) return false;
      if (active && d?.country !== active) return false;
      if (region && d?.region !== region) return false;
      if (city && p.destinationId !== city) return false;
      if (!filters.every((f) => matchesFilter(p,f,Boolean(visits[p.id])))) return false;
      return searchPlace(p,term);
    }).sort((a, b) => (sort === "rating" ? b.rating - a.rating : sort === "cost" ? (a.guideOnly ? Infinity : a.cost) - (b.guideOnly ? Infinity : b.cost) : a.name.localeCompare(b.name)));
  }, [q, cat, active, sort, tab, saved, custom, region, city, filters, visits]);

  const dests = DESTINATIONS.filter((d) => (active ? d.country === active : q ? true : d.country === home) && (!q || `${d.name} ${d.nameAr ?? ""} ${d.region} ${countryName(d.country)}`.toLowerCase().includes(q.toLowerCase())) && (!region || d.region === region) && (!city || d.id === city));

  return (
    <div>
      <PageHeader eyebrow={t("Discover")} title={t("Explore")} />
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search Amber Fort, tea, pyramids…")} aria-label={t("Search places")} className="h-12 rounded-full bg-card pl-12 text-base shadow-soft" />
      </div>
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label={t("Categories")}>
        <Button variant="ghost" className={chip(cat === null)} onClick={() => setCat(null)} aria-pressed={cat === null}>{t("All")}</Button>
        {CATEGORIES.map((c) => <Button variant="ghost" key={c.id} className={chip(cat === c.id)} aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}><span aria-hidden>{c.emoji}</span> {t(c.label)}</Button>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-muted p-1" role="tablist">
          {(["all", "saved"] as const).map((tabName) => (
            <Button variant="ghost" key={tabName} role="tab" aria-selected={tab === tabName} onClick={() => setTab(tabName)} className={cn("flex h-9 items-center gap-1 rounded-full px-4 text-sm font-medium", tab === tabName ? "bg-card shadow-soft" : "text-muted-foreground")}>
              {tabName === "saved" && <Heart className="h-4 w-4" />}{tabName === "all" ? t("All places") : `${t("Saved")} (${saved.length})`}
            </Button>
          ))}
        </div>
        <select aria-label={t("Country filter")} value={country} onChange={(e) => { setCountry(e.target.value as CountryCode | "all"); setRegion(""); setCity(""); }} className="h-11 rounded-full border bg-card px-4 text-sm">
          <option value="all">{t("All countries")}</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
        <select aria-label={t("Sort")} value={sort} onChange={(e) => setSort(e.target.value as "rating" | "cost" | "name")} className="h-11 rounded-full border bg-card px-4 text-sm">
          <option value="rating">{t("Top rated")}</option><option value="cost">{t("Lowest cost")}</option><option value="name">{t("Name A–Z")}</option>
        </select>
      </div>

      <div className="mt-3 flex flex-wrap gap-2"><select aria-label={t("Region filter")} value={region} onChange={(e) => { setRegion(e.target.value); setCity(""); }} className="h-11 max-w-full rounded-full border bg-card px-3 text-sm"><option value="">{t("All states / regions")}</option>{[...new Set(DESTINATIONS.filter((d) => !active || d.country===active).map((d) => d.region))].map((r) => <option key={r}>{r}</option>)}</select><select aria-label={t("City filter")} value={city} onChange={(e) => setCity(e.target.value)} className="h-11 max-w-full rounded-full border bg-card px-3 text-sm"><option value="">{t("All cities")}</option>{DESTINATIONS.filter((d) => (!active || d.country===active) && (!region || d.region===region)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("Discovery filters")}>{DISCOVERY_FILTERS.map((f) => <Button key={f} size="sm" aria-pressed={filters.includes(f)} variant={filters.includes(f) ? "default" : "outline"} onClick={() => setFilters(filters.includes(f) ? filters.filter((x) => x !== f) : [...filters,f])} className="capitalize">{t(f)}</Button>)}{(filters.length > 0 || cat || q || region || city) && <Button variant="ghost" size="sm" onClick={() => { setFilters([]); setCat(null); setQ(""); setRegion(""); setCity(""); setCountry("all"); }}>{t("Clear filters")}</Button>}</div>
      {tab === "all" && dests.length > 0 && !cat && (
        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-semibold">{t("Destinations")}</h2>
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {dests.slice(0, destinationLimit).map((d) => <DestinationCard key={d.id} d={d} tall />)}
          </motion.div>
          {dests.length > destinationLimit && <Button variant="outline" className="mt-4" onClick={() => setDestinationLimit((n) => n + 12)}>{t("More destinations (")}{dests.length - destinationLimit})</Button>}
        </section>
      )}

      {q.trim() && tab === "all" && (!cat || cat === "food") && <section className="mt-8"><h2 className="mb-3 text-2xl font-semibold">{t("Dishes & food spots")}</h2><div className="grid gap-3 sm:grid-cols-2">{DISHES.filter((x) => { const d=destinationById(x.destinationId); return (!active || d?.country===active) && (!region || d?.region===region) && (!city || city===x.destinationId) && `${x.name} ${x.where} ${x.description} ${d?.name} ${d?.region}`.toLowerCase().includes(q.toLowerCase()); }).map((x) => <Link key={x.id} to="/food" className="rounded-lg border bg-card p-4"><h3 className="font-semibold">{x.name}</h3><p className="text-sm text-muted-foreground">{x.where} · {destinationById(x.destinationId)?.name}</p></Link>)}</div></section>}
      <section className="mt-8">
        <h2 className="mb-4 text-2xl font-semibold">{results.length}{t("places")}</h2>
        {results.length ? (
          <motion.div key={`${cat}-${country}-${tab}-${sort}`} variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, placeLimit).map((p) => <PlaceCard key={p.id} p={p} />)}
          </motion.div>
        ) : tab === "saved" && !q && !cat ? (
          <EmptyState icon={<Heart />} title={t("Your bucket list is empty")} body={t("Tap the heart on any place to save it here — it's kept on this device.")} />
        ) : (
          <EmptyState icon={<SearchX />} title={t("No places match")} body={t("Try a different word or clear a filter.")} />
        )}
        {results.length > placeLimit && <Button variant="outline" className="mt-4" onClick={() => setPlaceLimit((n) => n + 24)}>{t("More places (")}{results.length - placeLimit})</Button>}
      </section>
    </div>
  );
}
