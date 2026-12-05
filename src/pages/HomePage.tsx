import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookImage, BookOpen, CalendarDays, ChartNoAxesColumn, Compass, Heart, Languages, Map, MapPin, MapPinPlus, MessageCircle, Plane, Users, UtensilsCrossed, Wrench } from "lucide-react";
import { destinations, placeCost, formatMoney, getDestination, getPlace, places, categories } from "../data";
import { actions, useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { Img } from "../components/ui/Img";
import { AnimatedNumber } from "../components/ui/AnimatedNumber";
import { Card } from "../components/ui/Section";
import { DestinationCard, PlaceCard } from "../components/ui/Cards";
import { SkyMateLogo } from "../components/brand/SkyMateLogo";
import { rise, stagger } from "../lib/motion";
import { useAuth } from "../hooks/useAuth";

/** The row of shortcuts under the hero. Order follows the reference. */
const quickLinks = [
  { to: "/assistant", icon: MessageCircle, key: "assistant" as const },
  { to: "/trips/new", icon: Plane, key: null },
  { to: "/explore", icon: Compass, key: "explore" as const },
  { to: "/map", icon: Map, key: "map" as const },
  { to: "/translator", icon: Languages, key: "translator" as const },
  { to: "/food", icon: UtensilsCrossed, key: "food" as const },
  { to: "/travels", icon: BookImage, key: "travels" as const },
  { to: "/tools", icon: Wrench, key: "tools" as const },
  { to: "/trips", icon: CalendarDays, key: "trips" as const },
  { to: "/community", icon: Users, key: "community" as const },
  { to: "/states", icon: MapPin, key: "regions" as const },
  { to: "/profile", icon: Users, key: "profile" as const },
  { to: "/bucket", icon: Heart, key: "bucket" as const },
  { to: "/seasons", icon: CalendarDays, key: "seasons" as const },
  { to: "/phrasebook", icon: BookOpen, key: "phrasebook" as const },
  { to: "/conversation", icon: Languages, key: "conversation" as const },
  { to: "/my-places", icon: MapPinPlus, key: "myPlaces" as const },
  { to: "/analytics", icon: ChartNoAxesColumn, key: "analytics" as const },
];

export function HomePage() {
  const { m, fill } = useI18n();
  const { user } = useAuth();
  const state = useAppState((s) => s);
  const { name, country, visits, saved, trips, journal, interests } = state;

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? m.home.morning : hour < 18 ? m.home.afternoon : m.home.evening;
  const displayName = user?.name || name;
  const greeting = displayName ? fill(m.home.welcome, { name: displayName }) : timeGreeting;

  const inCountry = (destinationId: string) => getDestination(destinationId)?.country === country;
  const countryPlaces = places.filter((p) => inCountry(p.destinationId));
  const visitedCount = Object.keys(visits).filter((id) => countryPlaces.some((p) => p.id === id)).length;
  const progress = countryPlaces.length ? Math.round((visitedCount / countryPlaces.length) * 100) : 0;

  const suggestions = countryPlaces
    .filter((p) => !visits[p.id])
    .sort((a, b) => Number(interests.includes(b.category)) - Number(interests.includes(a.category)) || b.rating - a.rating)
    .slice(0, 3);
  const featured = destinations.filter((d) => d.country === country);
  const hero = featured[0] ?? destinations[0];

  const today = new Date().toISOString().slice(0, 10);
  const nextTrip = trips.filter((t) => t.startDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const nextTripDestination = nextTrip ? getDestination(nextTrip.destinationId) : undefined;
  const daysToGo = nextTrip ? Math.max(0, Math.ceil((new Date(`${nextTrip.startDate}T00:00:00Z`).getTime() - new Date(`${today}T00:00:00Z`).getTime()) / 86400000)) : 0;

  const stats = [
    { label: m.home.visited, value: Object.keys(visits).length },
    { label: m.home.bucket, value: saved.length },
    { label: m.home.planned, value: trips.length },
    { label: m.home.memories, value: journal.length },
  ];
  const xp = Object.keys(visits).length * 140;
  const level = Math.floor(xp / 500) + 1;
  const levelProgress = xp % 500 / 5;

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-10">
      {/* Hero */}
      <motion.section variants={rise} className="relative overflow-hidden rounded-[2rem] shadow-lift">
        <Img src={hero.image} alt={`${hero.name}, ${hero.region}`} gradient={hero.gradient} className="h-[30rem] w-full sm:h-[28rem]" eager />
        <div className="absolute inset-0 bg-scrim" />
        <div className="absolute inset-x-0 top-0 hidden items-center justify-between p-6 text-on-image sm:flex sm:p-8">
          <SkyMateLogo />
          <span className="hidden rounded-full bg-on-image/15 px-4 py-2 text-xs font-semibold backdrop-blur sm:block">{m.home.madeFor}</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-8">
          <p className="mb-5 text-sm leading-5 opacity-90">{greeting}</p>
          <h1 className="max-w-2xl text-[1.75rem] font-semibold leading-[1.14] sm:text-6xl sm:leading-[1.12]">
            {m.home.heroLine1}
            <br />
            <em className="italic text-sun">{m.home.heroLine2}</em>
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 opacity-85 sm:text-base">{m.home.heroSub}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="sun">
              <Link to="/trips/new">{m.home.heroPlan} <ArrowRight className="rtl-flip" /></Link>
            </Button>
            <Button asChild variant="glass">
              <Link to="/explore">{m.home.heroExplore}</Link>
            </Button>
          </div>
        </div>
      </motion.section>

      {/* Quick actions: one swipeable row, like the reference */}
      <motion.section variants={rise} aria-label={m.home.quick}>
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-2xl font-semibold">{m.home.quick}</h2>
          <span className="shrink-0 text-xs text-muted-foreground">{fill(m.home.quickHint, { n: quickLinks.length })}</span>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1">
          {quickLinks.map(({ to, icon: Icon, key }) => (
            <Button key={to} asChild variant="ghost" className="h-auto min-h-24 w-[5.5rem] shrink-0 snap-start flex-col gap-2 whitespace-normal rounded-lg bg-card px-2 py-3 text-center text-[11px] shadow-soft sm:w-24 sm:text-sm">
              <Link to={to}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Icon className="h-5 w-5" /></span>
                <span>{key ? m.nav[key] : m.home.actions.plan}</span>
              </Link>
            </Button>
          ))}
        </div>
      </motion.section>

      {/* Numbers */}
      <motion.section variants={rise} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl bg-card p-5 shadow-soft">
            <AnimatedNumber value={stat.value} className="font-display text-4xl font-semibold text-primary" />
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </motion.section>

      <div className="grid gap-4 lg:grid-cols-5">
        <motion.section variants={rise} className="rounded-3xl bg-card p-6 shadow-soft lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">{m.home.nextTrip}</h2>
            <Link to="/trips" className="text-sm font-semibold text-teal hover:underline">{m.home.allTrips}</Link>
          </div>
          {nextTrip && nextTripDestination ? (
            <Link to={`/trips/${nextTrip.id}`} className="mt-4 flex gap-4 rounded-2xl p-2 hover:bg-muted">
              <Img src={nextTripDestination.image} alt={nextTripDestination.name} gradient={nextTripDestination.gradient} className="h-24 w-24 shrink-0 rounded-2xl" />
              <div>
                <p className="font-semibold">{nextTrip.title}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{nextTrip.startDate} · {nextTrip.endDate}</p>
                <p className="text-sm font-semibold text-teal">{fill(m.home.daysToGo, { n: daysToGo })}</p>
                <p className="mt-2 text-sm">~{formatMoney(nextTripDestination.dailyBudget)}</p>
              </div>
            </Link>
          ) : (
            <div className="mt-4 rounded-2xl bg-muted p-5">
              <p className="text-muted-foreground">{m.home.noTrips}</p>
              <Button asChild className="mt-4"><Link to="/trips/new">{m.home.planTrip}</Link></Button>
            </div>
          )}
        </motion.section>

        <motion.section variants={rise} className="rounded-3xl bg-primary p-6 text-primary-foreground shadow-soft lg:col-span-2">
          <h2 className="text-2xl font-semibold">{fill(m.home.level, { n: level })}</h2>
          <p className="text-sm opacity-90">{fill(m.home.xp, { xp, pct: levelProgress })}</p>
          <p className="mt-1 text-sm opacity-85">{fill(m.home.progress, { done: visitedCount, total: countryPlaces.length })}</p>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-primary-foreground/20" role="progressbar" aria-label={fill(m.home.level, { n: level })} aria-valuenow={levelProgress} aria-valuemin={0} aria-valuemax={100}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${levelProgress}%` }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full rounded-full bg-sun" />
          </div>
          <p className="mt-3 font-display text-5xl font-semibold"><AnimatedNumber value={levelProgress} />%</p>
          <p className="mt-1 text-xs opacity-85">{fill(m.home.exploredPct, { pct: progress })}</p>
        </motion.section>
      </div>

      {/* Memories */}
      <motion.section variants={rise}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{m.home.recentMemories}</h2>
          <Link to="/travels" className="text-sm font-semibold text-teal hover:underline">{m.home.memoriesCta}</Link>
        </div>
        {journal.length === 0 ? (
          <p className="text-muted-foreground">{m.home.emptyMemories}</p>
        ) : (
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4">
            {journal.slice(0, 6).map((entry) => {
              const place = getPlace(entry.placeId);
              return (
                <Link key={entry.id} to={place ? `/place/${place.id}` : "/travels"} className="w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-card shadow-soft">
                  <Img src={place?.image} alt={place?.name ?? entry.caption} className="aspect-[4/3]" />
                  <div className="p-4">
                    <p className="text-xs text-muted-foreground">{entry.date}</p>
                    <p className="line-clamp-2 text-sm">{entry.caption}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* Bucket list */}
      <motion.section variants={rise}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{m.home.bucket}</h2>
          <Link to="/explore" className="text-sm font-semibold text-teal hover:underline">{m.home.bucketAll}</Link>
        </div>
        {saved.length === 0 ? (
          <p className="text-muted-foreground">{m.travels.emptyBucket}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {saved.slice(0, 3).map((id) => {
              const place = getPlace(id);
              return place ? <PlaceCard key={id} place={place} /> : null;
            })}
          </div>
        )}
      </motion.section>

      {/* Interests */}
      <motion.section variants={rise}>
        <h2 className="mb-4 text-2xl font-semibold">{m.home.interestsRow}</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={interests.includes(category.id) ? "default" : "outline"}
              aria-pressed={interests.includes(category.id)}
              onClick={() => actions.update({ interests: interests.includes(category.id) ? interests.filter((i) => i !== category.id) : [...interests, category.id] })}
            >
              <span aria-hidden>{category.emoji}</span> {category.label}
            </Button>
          ))}
        </div>
      </motion.section>

      {/* Recommended */}
      <motion.section variants={rise}>
        <h2 className="mb-4 text-2xl font-semibold">{m.home.forYou}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((place) => <PlaceCard key={place.id} place={place} />)}
        </div>
        {suggestions[0] && <p className="mt-3 text-xs text-muted-foreground">{placeCost(suggestions[0])} · {m.common.indicative}</p>}
      </motion.section>

      {/* Featured */}
      <motion.section variants={rise}>
        <h2 className="mb-4 text-2xl font-semibold">{m.home.featured}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {featured.slice(0, 6).map((destination) => <DestinationCard key={destination.id} destination={destination} />)}
        </div>
      </motion.section>
    </motion.div>
  );
}
