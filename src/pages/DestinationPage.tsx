import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, Plane, Star, Wallet } from "lucide-react";
import { dishesOf, facts, formatMoney, getCountry, getDestination, placesOf, wiki } from "../data";
import { useI18n } from "../i18n";
import { BestTime } from "../components/BestTime";
import { Flag } from "../components/ui/Flag";
import { Button } from "../components/ui/Button";
import { Photo } from "../components/ui/Photo";
import { SaveButton } from "../components/ui/SaveButton";
import { EmptyState } from "../components/ui/Section";
import { PlaceCard } from "../components/ui/Cards";

export function DestinationPage() {
  const { id = "" } = useParams();
  const { m, fill } = useI18n();
  const destination = getDestination(id);

  if (!destination) return <EmptyState>{m.destination.unavailable}</EmptyState>;

  const country = getCountry(destination.country);
  const stops = placesOf(destination.id);
  const dishes = dishesOf(destination.id);
  const info = facts[destination.id];
  const history = wiki[destination.id];
  const gems = stops.filter((p) => p.rating > 0 && p.rating < 4.5);
  const outings = stops.filter((p) => p.category === "experience" || p.category === "nature");

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] shadow-lift">
        <Photo src={destination.image} alt={destination.name} gradient={destination.gradient} className="h-80 w-full sm:h-[30rem]" />
        <div className="absolute inset-0 bg-scrim" />
        <Button asChild variant="glass" size="icon" className="absolute start-4 top-4 z-10">
          <Link to="/explore" aria-label={m.common.backToExplore}><ArrowLeft className="rtl-flip" /></Link>
        </Button>
        <SaveButton placeId={destination.id} className="absolute end-4 top-4 z-10" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-10">
          <p className="text-sm uppercase tracking-[0.2em]">{destination.region} {country && <Flag code={country.code} className="ms-1 align-middle" />}</p>
          <h1 className="break-words text-5xl font-semibold sm:text-6xl">{destination.name}</h1>
          <p className="mt-1 text-lg">{destination.tagline}</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <p className="text-lg leading-relaxed lg:col-span-2">{destination.description}</p>
        <div className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
          <p className="flex items-center gap-2 text-sm"><CalendarDays className="h-4 w-4 shrink-0 text-teal" />{m.destination.bestTimeShort}: <b>{destination.bestTime}</b></p>
          <p className="flex flex-wrap items-center gap-2 text-sm"><Wallet className="h-4 w-4 shrink-0 text-teal" />{m.destination.budget}: <b>{destination.dailyBudget > 0 ? formatMoney(destination.dailyBudget, destination.id) : m.destination.notListed}</b></p>
          {info && <p className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 shrink-0 text-teal" />{m.destination.duration}: <b>{info.duration}</b></p>}
          <div className="flex flex-wrap gap-2">
            {destination.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{tag}</span>
            ))}
          </div>
          <Button asChild variant="sun" className="w-full"><Link to={`/trips/new?destination=${destination.id}`}><Plane />{m.destination.planTrip}</Link></Button>
        </div>
      </section>

      <BestTime destinationId={destination.id} className="border-y py-6" />

      {history && (
        <section>
          <h2 className="mb-3 text-2xl font-semibold">{m.destination.history}</h2>
          <p className="leading-relaxed text-muted-foreground">{history}</p>
        </section>
      )}

      {info && (
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            [m.destination.climate, info.climate],
            [m.destination.duration, info.duration],
            [m.destination.activities, info.activities.join(" · ")],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl bg-card p-4 shadow-soft">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal">{label}</p>
              <p className="mt-1 text-sm">{value}</p>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2 className="mb-1 text-2xl font-semibold">{m.destination.route}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{m.destination.routeText}</p>
        <ol className="relative space-y-3 border-s-2 border-border ps-6">
          {[...stops].sort((a, b) => b.rating - a.rating).slice(0, 4).map((place, index) => (
            <li key={place.id} className="relative">
              <span className="absolute -start-[2.1rem] top-4 grid h-7 w-7 place-items-center rounded-full bg-teal text-xs font-bold text-white ring-4 ring-background">
                {index + 1}
              </span>
              <Link to={`/place/${place.id}`} className="block rounded-3xl bg-card p-4 shadow-soft transition-shadow hover:shadow-lift">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-teal">{fill(m.destination.stop, { n: index + 1 })}</p>
                    <h3 className="text-lg font-semibold">{place.name}</h3>
                  </div>
                  {place.rating > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                      <Star className="h-3.5 w-3.5 fill-current" /> {place.rating}
                    </span>
                  )}
                </div>
                {place.tip && <p className="mt-2 text-sm text-muted-foreground">{place.tip}</p>}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold">{fill(m.destination.around, { name: destination.name })}</h2>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link to={`/map?destination=${destination.id}`}>{m.destination.mapDirections}</Link></Button>
          <Button asChild variant="outline"><Link to="/food">{m.destination.foodSpots}</Link></Button>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-semibold">{m.destination.gems}</h2>
        {gems.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {gems.map((p) => <PlaceCard key={p.id} place={p} />)}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{m.destination.gemsNote}</p>
        )}
      </section>

      {outings.length > 0 && (
        <section>
          <h2 className="mb-3 text-2xl font-semibold">{m.destination.activities}</h2>
          <ul className="space-y-2">
            {outings.map((p) => (
              <li key={p.id}>
                <Link to={`/place/${p.id}`} className="font-semibold text-teal">{p.name}</Link>
                {p.tip && <p className="text-sm text-muted-foreground">{p.tip}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{m.destination.placesToSee}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stops.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      </section>

      {dishes.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-semibold">{fill(m.destination.tasteOf, { name: destination.name })}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {dishes.map((d) => (
              <div key={d.id} className="flex gap-4 rounded-3xl bg-card p-3 shadow-soft">
                <Photo src={d.image} alt={d.name} gradient={destination.gradient} className="h-20 w-20 shrink-0 rounded-2xl" />
                <div>
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-sm text-muted-foreground">{d.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
