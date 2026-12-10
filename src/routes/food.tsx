import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Leaf, UtensilsCrossed, Heart, Check } from "lucide-react";
import { EmptyState, Img, PageHeader, rise, stagger } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DISHES, destinationById, formatMoney } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CatalogCredit } from "@/components/CatalogCredit";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/food")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Food Explorer — SkyMate") },
    { name: "description", content: t("Local dishes to try in Udaipur, Jaipur, Munnar, Cairo, Giza and Luxor.") },
    { property: "og:title", content: t("Food Explorer — SkyMate") },
    { property: "og:description", content: t("Regional dishes, where to eat them and what they cost.") },
  ] }),
  component: Food,
});

function Food() {
  const country = useApp((s) => s.country);
  const wanted = useApp((s) => s.foodWanted);
  const tried = useApp((s) => s.foodTried);
  const [q,setQ] = useState("");
  const [region,setRegion] = useState("");
  const [listTab,setListTab] = useState("all");
  const [vegOnly, setVeg] = useState(false);
  const [scope, setScope] = useState<"home" | "all">("home");
  const list = DISHES.filter((d) => (!vegOnly || d.veg) && (listTab !== "wanted" || wanted.includes(d.id)) && (listTab !== "tried" || tried.includes(d.id)) && (!region || destinationById(d.destinationId)?.region===region) && `${t(d.name)} ${d.where} ${t(d.description)} ${destinationById(d.destinationId)?.name}`.toLowerCase().includes(q.toLowerCase()) && (scope === "all" || destinationById(d.destinationId)?.country === country));
  const btn = (on: boolean) => cn("flex h-10 items-center gap-1 rounded-full px-4 text-sm font-medium", on ? "bg-primary text-primary-foreground" : "bg-card shadow-soft");
  return (
    <div>
      <PageHeader eyebrow={t("Eat local")} title={t("Food Explorer")} />
      <Input aria-label={t("Search dishes and spots")} placeholder={t("Search dishes and food spots…")} value={q} onChange={(e) => setQ(e.target.value)} className="mb-3" />
      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant="ghost" className={btn(scope === "home")} aria-pressed={scope === "home"} onClick={() => setScope("home")}>{t("My country")}</Button>
        <Button variant="ghost" className={btn(scope === "all")} aria-pressed={scope === "all"} onClick={() => setScope("all")}>{t("Everywhere")}</Button>
        <Button variant="ghost" className={btn(vegOnly)} aria-pressed={vegOnly} onClick={() => setVeg(!vegOnly)}><Leaf className="h-4 w-4" />{t("Vegetarian")}</Button>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">{["all","wanted","tried"].map((listName) => <Button key={listName} variant={listTab===listName ? "default" : "outline"} aria-pressed={listTab===listName} onClick={() => setListTab(listName)}>{listName === "all" ? t("All dishes") : listName === "wanted" ? `${t("Want to try")} (${wanted.length})` : `${t("Tried")} (${tried.length})`}</Button>)}<select aria-label={t("Food region")} className="h-11 max-w-full rounded-full border bg-card px-3" value={region} onChange={(e) => setRegion(e.target.value)}><option value="">{t("All regions")}</option>{[...new Set(DISHES.map((x) => destinationById(x.destinationId)?.region))].filter(Boolean).map((r) => <option key={r}>{t(r ?? "")}</option>)}</select></div>
      <p className="mb-4 text-xs text-muted-foreground">{t("Illustrative dish prices and suggested spots, not live menus or verified availability.")}</p>
      {list.length === 0 ? <EmptyState icon={<UtensilsCrossed />} title={t("Nothing on the menu")} body={t("Try turning off a filter.")} /> : (
        <motion.div key={`${vegOnly}${scope}`} variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((x) => {
            const d = destinationById(x.destinationId);
            if (!d) return null;
            return (
              <motion.article key={x.id} variants={rise} whileHover={{ y: -4 }} className="flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-soft">
                <Img src={x.image} alt={t(x.name)} gradient={d.gradient} className="aspect-[4/3]" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs"><Link to="/destination/$id" params={{ id: d.id }} className="font-semibold text-teal hover:underline">{t(d.name)}</Link>
                    {x.spice > 0 && <span className="flex" aria-label={`Spice level ${x.spice} of 3`}>{Array.from({ length: x.spice }, (_, i) => <Flame key={i} className="h-3.5 w-3.5 text-sun" />)}</span>}</div>
                  <h2 className="mt-1 text-xl font-semibold">{t(x.name)}</h2>
                  <p className="mt-1 line-clamp-3 min-h-[3.75rem] text-sm text-muted-foreground">{t(x.description)}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm"><span>{t("Try at")} <b>{x.where}</b></span><span className="rounded-full bg-accent px-2.5 py-1 font-semibold text-accent-foreground">{x.guideOnly ? t("Price not listed") : `~${formatMoney(x.price, d.id)}`}</span></div>
                  <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant={wanted.includes(x.id) ? "default" : "outline"} aria-label={`Want to try ${t(x.name)}`} aria-pressed={wanted.includes(x.id)} onClick={() => actions.toggleFood(x.id,"foodWanted")}><Heart />{t("Want to try")}</Button><Button size="sm" variant={tried.includes(x.id) ? "secondary" : "ghost"} aria-label={`Tried ${t(x.name)}`} aria-pressed={tried.includes(x.id)} onClick={() => actions.toggleFood(x.id,"foodTried")}><Check />{t("Tried")}</Button></div>
                  {x.veg && <p className="mt-2 flex items-center gap-1 text-xs text-teal"><Leaf className="h-3 w-3" />{t("Vegetarian")}</p>}
                  <div className="mt-3"><CatalogCredit item={x} /></div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
