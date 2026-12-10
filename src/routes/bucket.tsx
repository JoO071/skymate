import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Plane, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, PlaceCard, DestinationCard, EmptyState, Img } from "@/components/ui-bits";
import { COUNTRIES, DESTINATIONS, DISHES, PLACES, destinationById, type CountryCode } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/bucket")({
  validateSearch: (s: Record<string, unknown>): { tab: "saved" | "food" | "trips" } => ({ tab: s["tab"] === "food" ? "food" : s["tab"] === "trips" ? "trips" : "saved" }),
  head: () => ({ meta: [{ title: t("My bucket list — SkyMate") }, { name: "description", content: t("Your saved places, destinations, food wishes and upcoming journeys, in one place.") }, { property: "og:title", content: t("SkyMate bucket list") }, { property: "og:description", content: t("Places to go, dishes to try and trips to plan.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Bucket,
});
function Bucket() {
  const state = useApp((s) => s);
  const { tab } = Route.useSearch();
  const [country, setCountry] = useState<CountryCode | "all">("all");
  const [region, setRegion] = useState("");
  const [hideVisited, setHideVisited] = useState(false);
  const matches = (id: string) => { const d = destinationById(id); return (country === "all" || d?.country === country) && (!region || d?.region === region); };
  const places = [...PLACES, ...state.customPlaces].filter((p) => state.saved.includes(p.id) && matches(p.destinationId) && (!hideVisited || !state.visits[p.id]));
  const dests = DESTINATIONS.filter((d) => state.saved.includes(d.id) && matches(d.id));
  const wishes = DISHES.filter((d) => state.foodWanted.includes(d.id) && matches(d.destinationId));
  return <div className="space-y-6"><PageHeader eyebrow={t("Someday starts here")} title={t("My bucket list")} />
    <nav className="flex flex-wrap gap-2" aria-label={t("Bucket list views")}>{([['saved', t("Saved places")], ['food', t("Food")], ['trips', t("Trips")]] as const).map(([value,label]) => <Button key={value} asChild variant={tab === value ? "default" : "outline"}><Link to="/bucket" search={{ tab: value }} aria-current={tab === value ? "page" : undefined}>{label}</Link></Button>)}</nav>
    {tab !== "trips" && <div className="flex flex-wrap gap-3"><select aria-label={t("Bucket country")} value={country} onChange={(e) => { setCountry(e.target.value as CountryCode | "all"); setRegion(""); }} className="h-11 max-w-full rounded-lg border bg-card px-3"><option value="all">{t("All countries")}</option>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {t(c.name)}</option>)}</select><select aria-label={t("Bucket region")} value={region} onChange={(e) => setRegion(e.target.value)} className="h-11 max-w-full rounded-lg border bg-card px-3"><option value="">{t("All regions")}</option>{[...new Set(DESTINATIONS.filter((d) => country === "all" || d.country === country).map((d) => d.region))].map((r) => <option key={r}>{t(r)}</option>)}</select>{tab === "saved" && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={hideVisited} onChange={(e) => setHideVisited(e.target.checked)} />{t("Hide visited")}</label>}</div>}
    {tab === "saved" && <>{dests.length > 0 && <section><h2 className="mb-4 text-2xl">{t("Destinations")}</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{dests.map((d) => <div key={d.id} className="relative"><DestinationCard d={d} /></div>)}</div></section>}<section><h2 className="mb-4 text-2xl">{t("Places ·")} {places.length}</h2>{places.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{places.map((p) => <PlaceCard key={p.id} p={p} />)}</div> : <EmptyState icon={<Heart />} title={t("No saved places here")} body={t("Your saved places appear here.")} action={<Button asChild><Link to="/explore">{t("Explore places")}</Link></Button>} />}</section></>}
    {tab === "food" && <section>{wishes.length ? <ul className="grid gap-3 sm:grid-cols-2">{wishes.map((d) => <li key={d.id} className="flex gap-3 rounded-lg border bg-card p-3"><Img src={d.image} alt={t(d.name)} className="h-20 w-20 shrink-0 rounded-lg" /><div className="min-w-0 flex-1"><h2 className="text-xl">{t(d.name)}</h2><p className="text-sm text-muted-foreground">{destinationById(d.destinationId)?.name}</p><label className="mt-2 flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={state.foodTried.includes(d.id)} onChange={() => actions.toggleFood(d.id, "foodTried")} />{t("Tried")}</label><Button size="sm" variant="ghost" onClick={() => actions.toggleFood(d.id, "foodWanted")}>{t("Remove")}</Button></div></li>)}</ul> : <EmptyState icon={<UtensilsCrossed />} title={t("No food wishes here")} body={t("Your must-try dishes appear here.")} action={<Button asChild><Link to="/food">{t("Find local dishes")}</Link></Button>} />}</section>}
    {tab === "trips" && <section><Button asChild variant="sun"><Link to="/trips/new"><Plane />{t("Plan a trip")}</Link></Button><div className="mt-5 grid gap-3 sm:grid-cols-2">{state.trips.map((trip) => <Link key={trip.id} to="/trips/$id" params={{ id: trip.id }} className="rounded-lg border bg-card p-5"><h2 className="text-xl">{trip.title}</h2><p className="mt-2 text-sm text-muted-foreground">{trip.startDate} · {trip.days.length}{t("days ·")} {trip.travelers}{t("travellers")}</p></Link>)}</div>{state.trips.length === 0 && <p className="mt-5 text-muted-foreground">{t("No trips planned yet.")}</p>}</section>}
  </div>;
}