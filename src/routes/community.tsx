import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BadgeCheck, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, rise, stagger } from "@/components/ui-bits";
import { CATEGORIES, destinationById } from "@/lib/data";
import { listApprovedSpots, PRICE_TIERS, type CommunitySpot } from "@/lib/community";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: t("Community spots — SkyMate") },
      { name: "description", content: t("Places shared by travellers and approved by moderators.") },
      { property: "og:title", content: t("Community spots — SkyMate") },
      { property: "og:description", content: t("Traveller-shared, moderator-approved places.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CommunityPage,
});

function SpotCard({ spot }: { spot: CommunitySpot }) {
  const destination = spot.destination_id ? destinationById(spot.destination_id) : undefined;
  const category = CATEGORIES.find((c) => c.id === spot.category);
  const tier = spot.price_tier != null ? PRICE_TIERS[spot.price_tier] : undefined;
  return (
    <motion.article variants={rise} className="rounded-3xl bg-card p-5 shadow-soft">
      <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5" aria-hidden />
        {destination?.name ?? spot.destination_id ?? t("Somewhere new")}
        {tier && <span className="ms-auto">{t(tier)}</span>}
      </div>
      <h3 className="text-base font-semibold">{spot.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{spot.description}</p>
      {spot.tip && <p className="mt-2 text-sm">💡 {spot.tip}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {category && <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{t(category.label)}</span>}
        {spot.family_friendly && <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">{t("Family friendly")}</span>}
        <span className="flex items-center gap-1 text-teal"><BadgeCheck className="h-3.5 w-3.5" aria-hidden />{t("Verified by moderators")}</span>
        {spot.author_name && <span className="ms-auto text-muted-foreground">{t("by")} {spot.author_name}</span>}
      </div>
      {spot.lat != null && spot.lng != null && (
        <a className="mt-2 inline-block text-sm text-teal underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}>{t("Directions")}</a>
      )}
    </motion.article>
  );
}

function CommunityPage() {
  const spots = useQuery({ queryKey: ["community", "approved"], queryFn: listApprovedSpots, staleTime: 60_000 });
  const list = spots.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t("Travellers' picks")} title={t("Community spots")}>
        <p className="max-w-md text-sm text-muted-foreground">{t("Places shared by travellers and approved by moderators.")}</p>
      </PageHeader>
      {spots.isPending && <p className="text-sm text-muted-foreground">{t("Loading community spots…")}</p>}
      {spots.isError && (
        <div className="rounded-3xl bg-card p-5 text-sm shadow-soft">
          <p className="font-semibold">{t("The community feed could not load")}</p>
          <p className="mt-1 text-muted-foreground">{t("Check your connection and try again.")}</p>
          <Button variant="outline" className="mt-3" onClick={() => void spots.refetch()}>{t("Try again")}</Button>
        </div>
      )}
      {!spots.isPending && !spots.isError && list.length === 0 && (
        <EmptyState icon={<Users className="h-6 w-6" />} title={t("No community spots yet")} body={t("When travellers share a place and a moderator approves it, it shows up here.")} />
      )}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((spot) => <SpotCard key={spot.id} spot={spot} />)}
      </motion.div>
    </div>
  );
}
