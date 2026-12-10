import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { COUNTRIES, DESTINATIONS, PLACES } from "@/lib/data";
import { DestinationCard, PageHeader, rise, stagger } from "@/components/ui-bits";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/states")({
  head: () => ({ meta: [
    { title: t("Browse by state & region — SkyMate") }, { name: "description", content: t("Country, state and city hierarchy of every guide.") },
    { property: "og:title", content: t("Browse by state — SkyMate") }, { property: "og:description", content: t("Explore destinations grouped by country and state.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: StatesPage,
});

function StatesPage() {
  const visits = useApp((s) => s.visits);
  return (
    <div className="space-y-10">
      <PageHeader eyebrow={t("Country → State → City")} title={t("Browse by region")} />
      {COUNTRIES.map((c) => {
        const dests = DESTINATIONS.filter((d) => d.country === c.code);
        if (!dests.length) return null;
        const regions = [...new Set(dests.map((d) => d.region))];
        return (
          <section key={c.code} aria-labelledby={`c-${c.code}`}>
            <h2 id={`c-${c.code}`} className="mb-4 text-3xl font-semibold">{c.flag} {t(c.name)}</h2>
            <div className="space-y-6">
              {regions.map((r) => {
                const list = dests.filter((d) => d.region === r);
                const ids = PLACES.filter((p) => list.some((d) => d.id === p.destinationId)).map((p) => p.id);
                const done = ids.filter((id) => visits[id]).length;
                return (
                  <div key={r}>
                    <div className="mb-2 flex items-baseline justify-between"><h3 className="text-xl font-semibold">{t(r)}</h3><p className="text-xs text-muted-foreground">{done}/{ids.length}{t("places visited")}</p></div>
                    <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {list.map((d) => <DestinationCard key={d.id} d={d} />)}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <motion.p variants={rise} className="text-xs text-muted-foreground">{t("Guide photos come from Wikimedia Commons; descriptions are adapted from Wikipedia.")} <Link to="/explore" className="underline">{t("Search everything")}</Link></motion.p>
    </div>
  );
}
