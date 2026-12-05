import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bookmark, Plane, UtensilsCrossed } from "lucide-react";
import { countries, destinations, dishes, getDestination, places } from "../data";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Select } from "../components/ui/fields";
import { DestinationCard, PlaceCard } from "../components/ui/Cards";
import { EmptyState, PageTitle } from "../components/ui/Section";

type Tab = "saved" | "food" | "trips";

export function BucketPage() {
  const { m, fill } = useI18n();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get("tab");
  const tab: Tab = rawTab === "food" ? "food" : rawTab === "trips" ? "trips" : "saved";
  const saved = useAppState((s) => s.saved);
  const visits = useAppState((s) => s.visits);
  const foodWanted = useAppState((s) => s.foodWanted);
  const foodTried = useAppState((s) => s.foodTried);
  const trips = useAppState((s) => s.trips);
  const [country, setCountry] = useState("all");
  const [region, setRegion] = useState("");
  const [hideVisited, setHideVisited] = useState(false);

  const matches = (destinationId: string) => {
    const d = getDestination(destinationId);
    return (country === "all" || d?.country === country) && (!region || d?.region === region);
  };

  const savedPlaces = useMemo(
    () => places.filter((p) => saved.includes(p.id) && matches(p.destinationId) && (!hideVisited || !visits[p.id])),
    [saved, country, region, hideVisited, visits],
  );
  const savedDestinations = useMemo(() => destinations.filter((d) => saved.includes(d.id) && matches(d.id)), [saved, country, region]);
  const wishedDishes = useMemo(() => dishes.filter((d) => foodWanted.includes(d.id) && matches(d.destinationId)), [foodWanted, country, region]);
  const regions = useMemo(
    () => [...new Set(destinations.filter((d) => country === "all" || d.country === country).map((d) => d.region))],
    [country],
  );

  const setTab = (value: Tab) => {
    const next = new URLSearchParams(params);
    next.set("tab", value);
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={m.bucket.eyebrow} title={m.bucket.title} />

      <nav aria-label={m.bucket.title} className="flex flex-wrap gap-2">
        {([["saved", m.bucket.savedTab], ["food", m.bucket.foodTab], ["trips", m.bucket.tripsTab]] as const).map(([value, label]) => (
          <Button key={value} variant={tab === value ? "default" : "outline"} aria-current={tab === value ? "page" : undefined} onClick={() => setTab(value)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab !== "trips" && (
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label={m.bucket.allCountries} value={country} onChange={(e) => { setCountry(e.target.value); setRegion(""); }}>
            <option value="all">{m.bucket.allCountries}</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
          </Select>
          <Select aria-label={m.bucket.allRegions} value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">{m.bucket.allRegions}</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </Select>
          {tab === "saved" && (
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" className="accent-primary" checked={hideVisited} onChange={(e) => setHideVisited(e.target.checked)} />
              {m.bucket.hideVisited}
            </label>
          )}
        </div>
      )}

      {tab === "saved" && (
        <>
          {savedDestinations.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-semibold">{m.bucket.destinations}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedDestinations.map((d) => <DestinationCard key={d.id} destination={d} />)}
              </div>
            </section>
          )}
          <section>
            <h2 className="mb-4 text-2xl font-semibold">{fill(m.bucket.places, { n: savedPlaces.length })}</h2>
            {savedPlaces.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedPlaces.map((p) => <PlaceCard key={p.id} place={p} />)}
              </div>
            ) : (
              <EmptyState>
                <span className="mb-2 flex justify-center"><Bookmark className="h-6 w-6" /></span>
                <strong className="block text-base text-foreground">{m.bucket.emptyPlaces}</strong>
                {m.bucket.emptyPlacesBody}
                <div className="mt-4"><Link to="/explore" className="font-semibold text-primary underline-offset-4 hover:underline">{m.bucket.explore}</Link></div>
              </EmptyState>
            )}
          </section>
        </>
      )}

      {tab === "food" && (
        <section>
          {wishedDishes.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {wishedDishes.map((d) => (
                <li key={d.id} className="flex gap-3 rounded-3xl bg-card p-4 shadow-soft">
                  <img src={d.image} alt={d.name} loading="lazy" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold">{d.name}</h2>
                    <p className="text-sm text-muted-foreground">{getDestination(d.destinationId)?.name}</p>
                    <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                      <input type="checkbox" className="accent-primary" checked={foodTried.includes(d.id)} onChange={() => actions.toggleFoodTried(d.id)} />
                      {m.bucket.tried}
                    </label>
                    <Button size="sm" variant="ghost" onClick={() => actions.toggleFoodWanted(d.id)}>{m.bucket.remove}</Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>
              <span className="mb-2 flex justify-center"><UtensilsCrossed className="h-6 w-6" /></span>
              <strong className="block text-base text-foreground">{m.bucket.emptyFood}</strong>
              {m.bucket.emptyFoodBody}
              <div className="mt-4"><Link to="/food" className="font-semibold text-primary underline-offset-4 hover:underline">{m.bucket.findFood}</Link></div>
            </EmptyState>
          )}
        </section>
      )}

      {tab === "trips" && (
        <section>
          <Button asChild variant="sun"><Link to="/trips/new"><Plane className="h-4 w-4" />{m.bucket.planTrip}</Link></Button>
          {trips.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {trips.map((trip) => (
                <Link key={trip.id} to={`/trips/${trip.id}`} className="rounded-3xl bg-card p-5 shadow-soft transition-shadow hover:shadow-lift">
                  <h2 className="text-xl font-semibold">{trip.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {trip.startDate} · {fill(m.bucket.days, { n: trip.days.length })} · {fill(m.bucket.travellers, { n: trip.travellers })}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-muted-foreground">{m.bucket.noTrips}</p>
          )}
        </section>
      )}
    </div>
  );
}
