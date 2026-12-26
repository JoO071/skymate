import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Clock, Compass, Landmark, Leaf, Lightbulb, Navigation, ShoppingBasket, Sparkles, Star, UtensilsCrossed, Wallet, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { JournalEditor } from "@/components/JournalEditor";
import { StoredPhoto } from "@/components/StoredPhoto";
import { photoKeys } from "@/lib/analytics";
import { Img, SaveButton } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { CATEGORIES, destinationById, type Place, formatMoney, placeById } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Reviews } from "@/components/Reviews";
import { CatalogCredit } from "@/components/CatalogCredit";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/place/$id")({
  loader: ({ params }) => ({ p: placeById(params.id) ?? null }),
  head: ({ loaderData }) => ({ meta: loaderData?.p ? [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: `${t(loaderData.p.name)} — SkyMate` },
    { name: "description", content: loaderData.p.description },
    { property: "og:title", content: loaderData.p.name },
    { property: "og:description", content: loaderData.p.description },
    ...(loaderData.p.image.startsWith("https://") ? [{ property: "og:image", content: loaderData.p.image }, { name: "twitter:image", content: loaderData.p.image }] : []),
  ] : [{ title: t("Place not found — SkyMate") }, { name: "robots", content: "noindex" }] }),
  notFoundComponent: () => <div className="py-20 text-center"><h1 className="text-3xl">{t("Place not found")}</h1><Link to="/explore" className="mt-4 inline-block text-teal underline">{t("Back to Explore")}</Link></div>,
  component: PlacePage,
});

/** One icon per category, drawn from the same icon set as the rest of the app so it renders everywhere. */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  heritage: Landmark, nature: Leaf, food: UtensilsCrossed, market: ShoppingBasket, spiritual: Sparkles, experience: Compass,
};

function PlacePage() {
  const { p: builtin } = Route.useLoaderData();
  const { id } = Route.useParams();
  const custom = useApp((s) => s.customPlaces);
  const p = builtin ?? custom.find((p) => p.id===id);
  if (!p) return <div className="py-12"><h1 className="text-3xl">{t("Place unavailable")}</h1><Link to="/explore" className="text-teal">{t("Back to Explore")}</Link></div>;
  return <PlaceDetails p={p} />;
}
function PlaceDetails({p}: {p:Place}) {
  const d = destinationById(p.destinationId);
  const [memory, setMemory] = useState(false);
  const entries = useApp((s) => s.journal).filter((j) => j.placeId===p.id);
  const visit = useApp((s) => s.visits[p.id]);
  const savedNote = useApp((s) => s.notes[p.id] ?? "");
  const [note, setNote] = useState<string | null>(null);
  const ownPhotos = entries.flatMap(photoKeys);
  const [shot, setShot] = useState(0);
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const CatIcon = cat ? CATEGORY_ICONS[cat.id] : undefined;
  const today = new Date().toISOString().slice(0, 10);
  if (!d) return <p>{t("Destination unavailable.")}</p>;

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <Link to="/destination/$id" params={{ id: d.id }} className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t(d.name)}</Link>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {(ownPhotos.length > 0 || p.image) && (
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
              <motion.div key={shot} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }}>
                {ownPhotos[shot] ? <StoredPhoto photoKey={ownPhotos[shot]} alt={t(p.name)} className="aspect-[4/3] w-full" /> : <Img src={p.image} alt={t(p.name)} gradient={d.gradient} className="aspect-[4/3] w-full" />}
              </motion.div>
              <SaveButton placeId={p.id} className="absolute right-4 top-4" />
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {ownPhotos.map((key, i) => (
              <Button key={key} variant="ghost" onClick={() => setShot(i)} aria-label={`Show photo ${i + 1}`} className={cn("h-16 w-20 overflow-hidden rounded-lg p-0 ring-2 ring-offset-2 ring-offset-background", i === shot ? "ring-primary" : "ring-transparent")}>
                <StoredPhoto photoKey={key} alt="" className="h-16 w-20" />
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-5 lg:col-span-2">
          <div>
            <p className="text-sm font-semibold text-teal">{CatIcon && <CatIcon className="me-1 inline h-4 w-4 align-[-3px]" aria-hidden />}{cat?.label ? t(cat.label) : ""} · {t(d.name)}</p>
            <h1 className="mt-1 text-4xl font-semibold">{t(p.name)}</h1>
            <p className="mt-3 text-muted-foreground">{t(p.description)}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-2xl bg-card p-3 shadow-soft"><Star className="mx-auto mb-1 h-4 w-4 fill-sun text-sun" />{p.rating || "—"}</div>
            <div className="rounded-2xl bg-card p-3 shadow-soft"><Clock className="mx-auto mb-1 h-4 w-4 text-teal" />{p.hours > 0 ? `${p.hours} h` : t("Not listed")}</div>
            <div className="rounded-2xl bg-card p-3 shadow-soft"><Wallet className="mx-auto mb-1 h-4 w-4 text-teal" />{p.guideOnly ? t("Not listed") : p.cost ? formatMoney(p.cost, d.id) : t("Free")}</div>
          </div>
          <p className="text-xs text-muted-foreground">{t("Guide ratings and prices are indicative, not live facts.")}</p>
          <CatalogCredit item={p} />
          <p className="flex gap-2 rounded-2xl bg-accent p-4 text-sm text-accent-foreground"><Lightbulb className="h-4 w-4 shrink-0" />{t(p.tip)}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline"><a href={`https://www.openstreetmap.org/directions?to=${p.lat}%2C${p.lng}`} target="_blank" rel="noreferrer"><Navigation />{t("Directions")}</a></Button>
            <Button asChild variant="ghost"><Link to="/map" search={{ place: p.id }}>{t("Show on map")}</Link></Button>
          </div>

          <section className="rounded-3xl bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{t("Visited")}</h2>
              <Button size="sm" variant={visit ? "default" : "outline"} aria-pressed={Boolean(visit)} onClick={() => { actions.setVisit(p.id, visit ? null : { date: today, rating: 5 }); toast(visit ? t("Marked as not visited") : t("Marked as visited")); }}>
                <Check />{visit ? t("Visited") : t("Mark visited")}
              </Button>
            </div>
            {visit && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <label className="text-sm">{t("Date")} <Input type="date" value={visit.date} max={today} onChange={(e) => actions.setVisit(p.id, { ...visit, date: e.target.value })} className="mt-1 h-11 w-44 rounded-full" /></label>
                <div role="radiogroup" aria-label={t("Your rating")} className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <motion.button whileTap={{ scale: 0.8 }} key={n} role="radio" aria-checked={visit.rating === n} aria-label={`${n} stars`} onClick={() => actions.setVisit(p.id, { ...visit, rating: n })} className="grid h-11 w-9 place-items-center">
                      <Star className={cn("h-6 w-6", n <= visit.rating ? "fill-sun text-sun" : "text-border")} />
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-3xl bg-card p-5 shadow-soft">
            <h2 className="text-xl font-semibold">{t("Notes")}</h2>
            <Textarea value={note ?? savedNote} onChange={(e) => setNote(e.target.value)} placeholder={t("Opening hours, who to ask, what to wear…")} className="mt-3 min-h-24 rounded-2xl" />
            <Button size="sm" className="mt-3" disabled={note === null || note === savedNote} onClick={() => { actions.setNote(p.id, note ?? ""); setNote(null); toast.success(t("Note saved")); }}>{t("Save note")}</Button>
          </section>
        </div>
      </div>
      <Reviews placeId={p.id} />
      <section><div className="mb-3 flex items-center justify-between"><h2 className="text-2xl font-semibold">{t("Your memories here")}</h2><Button onClick={() => setMemory(true)}>{t("Add memory")}</Button></div><div className="grid gap-3 sm:grid-cols-3">{entries.map((j) => <Link key={j.id} to="/travels" className="overflow-hidden rounded-lg bg-card p-3">{photoKeys(j)[0] && <StoredPhoto photoKey={photoKeys(j)[0] ?? ""} alt={j.title ?? j.caption} className="aspect-square" />}<p className="mt-2 font-semibold">{j.title ?? j.caption}</p><p className="text-sm text-muted-foreground">{j.date}</p></Link>)}</div></section>
      {memory && <JournalEditor initialPlace={p.id} onClose={() => setMemory(false)} />}
    </div>
  );
}
