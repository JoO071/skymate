import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Plane, Wallet } from "lucide-react";
import { Img, PlaceCard, SaveButton, stagger } from "@/components/ui-bits";
import { DestinationJourney, JourneyHero } from "@/components/DestinationJourney";
import { SeasonGuide } from "@/components/SeasonGuide";
import { extraFor, historyFor } from "@/lib/seasons";
import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { DISHES, destinationById, formatMoney, placesFor } from "@/lib/data";
import { CatalogCredit } from "@/components/CatalogCredit";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/destination/$id")({
  loader: ({ params }) => { const d = destinationById(params.id); if (!d) throw notFound(); return { d }; },
  head: ({ loaderData }) => ({ meta: loaderData ? [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: `${t(loaderData.d.name)} travel guide — SkyMate` },
    { name: "description", content: loaderData.d.description.slice(0, 155) },
    { property: "og:title", content: `${t(loaderData.d.name)} — ${t(loaderData.d.tagline)}` },
    { property: "og:description", content: loaderData.d.description.slice(0, 155) },
    ...(loaderData.d.image.startsWith("https://") ? [{ property: "og:image", content: loaderData.d.image }, { name: "twitter:image", content: loaderData.d.image }] : []),
  ] : [{ title: t("Destination not found — SkyMate") }, { name: "robots", content: "noindex" }] }),
  notFoundComponent: () => <div className="py-20 text-center"><h1 className="text-3xl">{t("Destination not found")}</h1><Link to="/explore" className="mt-4 inline-block text-teal underline">{t("Back to Explore")}</Link></div>,
  component: DestinationPage,
});

function DestinationPage() {
  const { d } = Route.useLoaderData();
  const custom = useApp((s) => s.customPlaces);
  const places = [...placesFor(d.id), ...custom.filter((p) => p.destinationId===d.id)];
  const dishes = DISHES.filter((x) => x.destinationId === d.id);
  return (
    <div className="space-y-8">
      {d.image ? <JourneyHero d={d}>
        <Button asChild variant="glass" size="icon" className="absolute left-4 top-4 z-10"><Link to="/explore" aria-label={t("Back to Explore")}><ArrowLeft /></Link></Button>
        <SaveButton placeId={d.id} className="absolute right-4 top-4 z-10" />
      </JourneyHero> : <header className="space-y-4 border-b py-6"><div className="flex items-center justify-between"><Link to="/explore" className="inline-flex min-h-11 items-center gap-2 text-teal"><ArrowLeft className="h-4 w-4" />{t("Explore")}</Link><SaveButton placeId={d.id} /></div><p className="text-sm font-semibold text-teal">{t(d.region)}</p><h1 className="break-words text-4xl font-semibold">{t(d.name)}</h1>{d.nameAr && <p lang="ar" className="text-lg text-muted-foreground">{d.nameAr}</p>}<p className="text-lg text-muted-foreground">{t(d.tagline)}</p></header>}
      <div className="grid gap-6 lg:grid-cols-3">
        <p className="text-lg leading-relaxed lg:col-span-2">{t(d.description)}</p>
        <div className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
          <p className="flex items-center gap-2 text-sm"><CalendarDays className="h-4 w-4 text-teal" />{t("Best time:")} <b>{t(d.bestTime)}</b></p>
          <p className="flex flex-wrap items-center gap-2 text-sm"><Wallet className="h-4 w-4 text-teal" />{t("Daily budget:")} <b>{d.dailyBudget > 0 ? `${formatMoney(d.dailyBudget, d.id)} ${t("/ person")}` : t("Not listed")}</b></p>
          <div className="flex flex-wrap gap-2">{d.tags.map((tag) => <span key={tag} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{t(tag)}</span>)}</div>
          <Button asChild variant="sun" className="w-full"><Link to="/trips/new" search={{ destination: d.id }}><Plane />{t("Plan a trip here")}</Link></Button>
        </div>
      </div>
      <CatalogCredit item={d} />
      {historyFor(d.id) && <section><h2 className="mb-3 text-2xl font-semibold">{t("History & character")}</h2><p className="leading-relaxed text-muted-foreground">{t(historyFor(d.id))}</p></section>}
      {extraFor(d.id) && <section className="grid gap-3 sm:grid-cols-3">{[[t("Climate"), t(extraFor(d.id)?.climate ?? "")], [t("Recommended stay"), t(extraFor(d.id)?.duration ?? "")], [t("Things to do"), extraFor(d.id)?.activities.map((a) => t(a)).join(" · ") ?? ""]].map(([k, v]) => <div key={k} className="rounded-3xl bg-card p-4 shadow-soft"><p className="text-xs font-semibold uppercase tracking-widest text-teal">{k}</p><p className="mt-1 text-sm">{v}</p></div>)}</section>}
      <DestinationJourney d={d} places={places} />
      <SeasonGuide destinationId={d.id} />
      <section><h2 className="mb-3 text-2xl font-semibold">{t("Around")} {t(d.name)}</h2><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/map" search={places[0] ? {place:places[0].id} : {}}>{t("Map & directions")}</Link></Button><Button asChild variant="outline"><Link to="/food">{t("Food spots & dishes")}</Link></Button></div></section>
      <section><h2 className="mb-3 text-2xl font-semibold">{t("Hidden gems & quieter stops")}</h2><div className="grid gap-4 sm:grid-cols-2">{places.filter((p) => p.rating > 0 && p.rating < 4.5).map((p) => <PlaceCard key={p.id} p={p} />)}</div>{!places.some((p) => p.rating > 0 && p.rating<4.5) && <p className="text-sm text-muted-foreground">{t("Add your own quieter discoveries to My Travels.")}</p>}</section>
      <section><h2 className="mb-3 text-2xl font-semibold">{t("Activities")}</h2><ul className="space-y-2">{places.filter((p) => p.category==="experience" || p.category==="nature").map((p) => <li key={p.id}><Link to="/place/$id" params={{id:p.id}} className="font-semibold text-teal">{t(p.name)}</Link><p className="text-sm text-muted-foreground">{t(p.tip)}</p></li>)}</ul></section>
      <section>
        <h2 className="mb-4 text-2xl font-semibold">{t("Places to see")}</h2>
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{places.map((p) => <PlaceCard key={p.id} p={p} />)}</motion.div>
      </section>
      {dishes.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-semibold">{t("Taste of")} {t(d.name)}</h2>
          <div className="grid gap-3 sm:grid-cols-2">{dishes.map((x) => (
            <div key={x.id} className="flex gap-4 rounded-3xl bg-card p-3 shadow-soft">
              <Img src={x.image} alt={t(x.name)} gradient={d.gradient} className="h-20 w-20 shrink-0 rounded-2xl" />
              <div><p className="font-semibold">{t(x.name)}</p><p className="text-sm text-muted-foreground">{t(x.description)}</p></div>
            </div>
          ))}</div>
        </section>
      )}
    </div>
  );
}
