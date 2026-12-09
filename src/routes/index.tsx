import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookImage, Compass, Languages, Map, Plane, UtensilsCrossed, CalendarDays, Wrench, Layers, User, Heart, BookOpen, MapPinPlus, ChartNoAxesColumn } from "lucide-react";
import { AnimatedNumber, DestinationCard, PlaceCard, Img, rise, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { CATEGORIES, DESTINATIONS, PLACES, destinationById, placeById, formatMoney } from "@/lib/data";
import { photoKeys, travelAnalytics } from "@/lib/analytics";
import { StoredPhoto } from "@/components/StoredPhoto";
import { actions, useApp } from "@/lib/store";
import { t, useText } from "@/lib/i18n";
import { estimatePerPerson } from "@/lib/trip";
import { SkyMateLogo } from "@/components/SkyMateLogo";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{
      property: "og:type",
      content: "website"
    }, {
      name: "twitter:card",
      content: "summary_large_image"
    }, {
      title: t("Home — SkyMate")
    }, {
      name: "description",
      content: t("Your SkyMate dashboard: next trip, progress, memories and featured destinations.")
    }, {
      property: "og:title",
      content: t("SkyMate — Home")
    }, {
      property: "og:description",
      content: t("Your next trip, travel progress and featured destinations at a glance.")
    }]
  }),
  component: Home
});
const QUICK = [{
  to: "/trips/new",
  label: "Plan a trip",
  icon: Plane
}, {
  to: "/explore",
  label: "Explore",
  icon: Compass
}, {
  to: "/map",
  label: "Open map",
  icon: Map
}, {
  to: "/translator",
  label: "Translate",
  icon: Languages
}, {
  to: "/food",
  label: "Local food",
  icon: UtensilsCrossed
}, {
  to: "/travels",
  label: "Journal",
  icon: BookImage
}, {
  to: "/tools",
  label: "Travel tools",
  icon: Wrench
}, {
  to: "/trips",
  label: "My trips",
  icon: CalendarDays
}, {
  to: "/states",
  label: "Regions",
  icon: Layers
}, {
  to: "/profile",
  label: "Profile",
  icon: User
}, {
  to: "/bucket",
  label: "Bucket list",
  icon: Heart
}, {
  to: "/seasons",
  label: "Best time",
  icon: CalendarDays
}, {
  to: "/phrasebook",
  label: "Phrasebook",
  icon: BookOpen
}, {
  to: "/conversation",
  label: "Conversation",
  icon: Languages
}, {
  to: "/my-places",
  label: "My places",
  icon: MapPinPlus
}, {
  to: "/analytics",
  label: "Analytics",
  icon: ChartNoAxesColumn
}] as const;
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? t("Good morning") : h < 18 ? t("Good afternoon") : t("Good evening");
}
function Home() {
  const t = useText();
  const state = useApp(s => s);
  const {
    name,
    country,
    visits,
    saved,
    trips,
    journal,
    interests
  } = state;
  const analytics = travelAnalytics(state);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);
  const recommendations = PLACES.filter(p => !visits[p.id] && destinationById(p.destinationId)?.country === country).sort((a, b) => Number(interests.includes(b.category)) - Number(interests.includes(a.category)) || b.rating - a.rating).slice(0, 3);
  const local = DESTINATIONS.filter(d => d.country === country);
  const totalPlaces = PLACES.filter(p => destinationById(p.destinationId)?.country === country).length;
  const visitedHere = Object.keys(visits).filter(id => destinationById(placeById(id)?.destinationId ?? "")?.country === country).length;
  const pct = totalPlaces ? Math.round(visitedHere / totalPlaces * 100) : 0;
  const next = trips.filter(t => !today || t.startDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const nextDest = next ? destinationById(next.destinationId) : undefined;
  const hero = local[0] ?? DESTINATIONS[0];
  if (!hero) return null;
  return <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-10">
      <motion.section variants={rise} className="relative overflow-hidden rounded-[2rem] shadow-lift">
        <Img src={hero.image} alt={`${hero.name}, ${hero.region}`} gradient={hero.gradient} className="h-[30rem] w-full sm:h-[28rem]" eager />
        <div className="absolute inset-0 bg-scrim" />
        <div className="absolute inset-x-0 top-0 hidden items-center justify-between p-6 text-on-image sm:flex sm:p-8"><SkyMateLogo /><span className="hidden rounded-full bg-on-image/15 px-4 py-2 text-xs font-semibold backdrop-blur sm:block">{t("Made for the journey")}</span></div>
        <div className="absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-8">
          <p className="text-sm opacity-90" suppressHydrationWarning>{t(greeting())}, {name}</p>
          <h1 className="mt-2 max-w-2xl text-4xl font-semibold leading-[1.06] sm:text-6xl">{t("Your next chapter")}<br /><em className="text-sun">{t("starts somewhere new.")}</em></h1>
          <p className="mt-4 max-w-lg text-sm leading-6 opacity-85 sm:text-base">{t("Thoughtful guides, flexible plans and a private place for every memory.")}</p>
          <div className="mt-5 flex flex-wrap gap-2"><Button asChild variant="sun"><Link to="/trips/new">{t("Plan my next trip")} <ArrowRight /></Link></Button><Button asChild variant="glass"><Link to="/explore">{t("Explore places")}</Link></Button></div>
        </div>
      </motion.section>

      <motion.section variants={rise} aria-label={t("Quick actions")}>
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-2xl font-semibold">{t("Quick actions")}</h2>
          <span className="shrink-0 text-xs text-muted-foreground">{t("One row · swipe for all")} {QUICK.length}</span>
        </div>
        <div className="no-scrollbar -ml-4 mr-28 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-4 pl-4 pb-1 [mask-image:linear-gradient(to_right,black_0,black_calc(100%_-_3rem),transparent)] sm:mr-0 sm:pl-4">
          {QUICK.map(({
          to,
          label,
          icon: Icon
        }) => <Button key={to} asChild variant={to === "/travels" ? "outline" : "ghost"} className="h-auto min-h-24 w-[5.5rem] shrink-0 snap-start flex-col gap-2 whitespace-normal rounded-lg bg-card px-2 py-3 text-center text-xs shadow-soft sm:w-24 sm:text-sm">
              <Link to={to}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Icon className="size-5" /></span><span>{t(label)}</span></Link>
            </Button>)}
        </div>
      </motion.section>

      <motion.section variants={rise} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[{
        label: "Places visited",
        value: Object.keys(visits).length
      }, {
        label: "Bucket list",
        value: saved.length
      }, {
        label: "Trips planned",
        value: trips.length
      }, {
        label: "Memories",
        value: journal.length
      }].map(s => <div key={s.label} className="rounded-3xl bg-card p-5 shadow-soft">
            <AnimatedNumber value={s.value} className="font-display text-4xl font-semibold text-primary" />
            <p className="mt-1 text-sm text-muted-foreground">{t(s.label)}</p>
          </div>)}
      </motion.section>

      <div className="grid gap-4 lg:grid-cols-5">
        <motion.section variants={rise} className="rounded-3xl bg-card p-6 shadow-soft lg:col-span-3">
          <div className="flex items-center justify-between"><h2 className="text-2xl font-semibold">{t("Next trip")}</h2><Link to="/trips" className="text-sm font-semibold text-teal hover:underline">{t("All trips")}</Link></div>
          {next && nextDest ? <Link to="/trips/$id" params={{
          id: next.id
        }} className="mt-4 flex gap-4 rounded-2xl p-2 hover:bg-muted">
              <Img src={nextDest.image} alt={nextDest.name} gradient={nextDest.gradient} className="h-24 w-24 shrink-0 rounded-2xl" />
              <div>
                <p className="font-semibold">{next.title}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" />{next.startDate}{t(" · ")}{next.days.length}{t(" days · ")}{next.travelers}{t(" travellers")}</p>
                <p className="text-sm font-semibold text-teal">{today ? `${Math.max(0, Math.ceil((new Date(`${next.startDate}T00:00:00Z`).getTime() - new Date(`${today}T00:00:00Z`).getTime()) / 86400000))} days to go` : t("Upcoming journey")}</p>
                <p className="mt-2 text-sm">~{formatMoney(estimatePerPerson(next, nextDest.dailyBudget), nextDest.id)}{t(" per person")}</p>
              </div>
            </Link> : <div className="mt-4 rounded-2xl bg-muted p-5">
              <p className="text-muted-foreground">{t("No trips yet. Build a day-by-day plan with costs per person in under a minute.")}</p>
              <Button asChild className="mt-4"><Link to="/trips/new">{t("Plan a trip")}</Link></Button>
            </div>}
        </motion.section>
        <motion.section variants={rise} className="rounded-3xl bg-primary p-6 text-primary-foreground shadow-soft lg:col-span-2">
          <h2 className="text-2xl font-semibold">{t("Explorer level")} {analytics.level}</h2><p className="text-sm">{analytics.xp}{t(" XP · ")}{Math.round(analytics.levelProgress)}{t("% to next level")}</p>
          <p className="mt-1 text-sm opacity-85">{visitedHere}{t(" of ")}{totalPlaces}{t(" featured places visited")}</p>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-primary-foreground/20" role="progressbar" aria-label="Explorer level progress" aria-valuenow={analytics.levelProgress} aria-valuemin={0} aria-valuemax={100}>
            <motion.div initial={{
            width: 0
          }} animate={{
            width: `${analytics.levelProgress}%`
          }} transition={{
            duration: 1.2,
            ease: "easeOut"
          }} className="h-full rounded-full bg-sun" />
          </div>
          <p className="mt-3 font-display text-5xl font-semibold"><AnimatedNumber value={analytics.levelProgress} />%</p><p className="mt-1 text-xs opacity-85">{pct}{t("% of featured places explored")}</p>
        </motion.section>
      </div>

      <motion.section variants={rise}>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{t("Recent memories")}</h2><Button asChild variant="outline" className="shrink-0 border-primary/40 bg-card text-primary"><Link to="/travels"><BookImage className="size-4" />{t("Journal")}<ArrowRight className="size-4" /></Link></Button></div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4">
          {journal.slice(0, 6).map(j => {
          const p = j.placeId ? placeById(j.placeId) : undefined;
          return <div key={j.id} className="w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-card shadow-soft">
                {photoKeys(j)[0] ? <StoredPhoto photoKey={photoKeys(j)[0] ?? ""} alt={j.title ?? j.caption} className="aspect-[4/3]" /> : p ? <Img src={p.image} alt={p.name} className="aspect-[4/3]" /> : <div className="aspect-[4/3] bg-hero" />}
                <div className="p-4"><p className="text-xs text-muted-foreground">{j.date}</p><p className="line-clamp-2 text-sm">{j.caption}</p></div>
              </div>;
        })}
          {journal.length === 0 && <p className="text-muted-foreground">{t("Add photos to your journal to see them here.")}</p>}
        </div>
      </motion.section>

      <motion.section variants={rise}><div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-semibold">{t("Bucket list")}</h2><Link to="/explore" className="text-sm font-semibold text-teal">{t("All saved places")}</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[...PLACES, ...state.customPlaces].filter(p => saved.includes(p.id)).slice(0, 3).map(p => <PlaceCard key={p.id} p={p} />)}</div></motion.section>
      <motion.section variants={rise}><h2 className="mb-4 text-2xl font-semibold">{t("Follow your interests")}</h2><div className="flex flex-wrap gap-2">{CATEGORIES.map(c => <Button key={c.id} variant={interests.includes(c.id) ? "default" : "outline"} aria-pressed={interests.includes(c.id)} onClick={() => actions.update({
          interests: interests.includes(c.id) ? interests.filter(i => i !== c.id) : [...interests, c.id]
        })}>{c.emoji} {t(c.label)}</Button>)}</div><div className="mt-3 flex flex-wrap gap-4">{CATEGORIES.filter(c => interests.includes(c.id)).map(c => <Link key={c.id} to="/explore" search={{
          category: c.id
        }} className="text-sm font-semibold text-teal">{t("Explore")} {t(c.label)} →</Link>)}</div></motion.section>
      <motion.section variants={rise}><h2 className="mb-4 text-2xl font-semibold">{t("Recommended for you")}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{recommendations.map(p => <PlaceCard key={p.id} p={p} />)}</div></motion.section>
      <motion.section variants={rise}>
        <h2 className="mb-4 text-2xl font-semibold">{t("Featured destinations")}</h2>
        <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {local.map(d => <DestinationCard key={d.id} d={d} />)}
        </motion.div>
      </motion.section>
    </motion.div>;
}