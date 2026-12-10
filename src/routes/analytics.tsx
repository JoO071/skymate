import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { PageHeader } from "@/components/ui-bits";
import { useApp, getLanguageSnapshot } from "@/lib/store";
import { travelAnalytics, achievements } from "@/lib/analytics";
import { CATEGORIES, destinationById } from "@/lib/data";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/analytics")({ head: () => ({ meta: [{ title: t("Travel analytics — SkyMate") }, { name: "description", content: t("Your travel activity by month, region and category, with earned achievements.") }, { property: "og:title", content: t("SkyMate travel analytics") }, { property: "og:description", content: t("A personal view of your journeys and milestones.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Analytics });
function Analytics() {
  const state = useApp((s) => s), a = travelAnalytics(state), badges = achievements(state);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);
  const regions = Array.from(a.regions).map((region) => ({ label: region ?? t("Unknown"), value: a.places.filter((p) => destinationById(p.destinationId)?.region === region).length }));
  const categories = CATEGORIES.map((c) => ({ label: t(c.label), value: a.places.filter((p) => p.category === c.id).length }));
  const months = now ? Array.from({ length: 12 }, (_, i) => { const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + i, 1)); const prefix = date.toISOString().slice(0,7); return { label: date.toLocaleDateString(getLanguageSnapshot() === "ar" ? "ar-EG" : "en", { month: "short", year: "2-digit", timeZone: "UTC" }), value: a.places.filter((p) => state.visits[p.id]?.date.startsWith(prefix)).length }; }) : [];
  return <div className="space-y-8"><PageHeader eyebrow={t("Every journey counts")} title={t("Travel analytics")} /><dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[[t("Places"),a.places.length],[t("Countries"),a.countries.size],[t("Photos"),a.photos],[t("Dishes tried"),state.foodTried.length]].map(([label,value]) => <div key={label} className="rounded-lg border bg-card p-5"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 font-display text-3xl text-primary">{value}</dd></div>)}</dl>
    {[{ title: t("Places by region"), rows: regions }, { title: t("Places by category"), rows: categories }, { title: t("Monthly travel activity"), rows: months }].map(({title,rows}) => <section key={title}><h2 className="mb-4 text-2xl">{title}</h2>{rows.length ? <div className="space-y-3">{rows.map((r) => <div key={r.label} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm"><span>{r.label}</span><progress aria-label={`${r.label} visits`} value={r.value} max={Math.max(1,...rows.map((x) => x.value))} className="h-3 w-full accent-primary" /><span>{r.value}</span></div>)}</div> : <p className="text-sm text-muted-foreground">{t("No visits recorded yet.")}</p>}</section>)}
    <section><h2 className="mb-4 text-2xl">{t("Achievements ·")} {badges.filter((b) => b.unlocked).length}/14</h2><div className="grid gap-3 sm:grid-cols-2">{badges.map((b) => <div key={t(b.name)} className="flex gap-3 rounded-lg border bg-card p-4"><Award className={b.unlocked ? "shrink-0 text-sun" : "shrink-0 text-muted-foreground"} /><div><h3 className="font-sans font-semibold">{t(b.name)}</h3><p className="text-xs text-muted-foreground">{Math.min(b.value,b.goal)} / {b.goal} {t(b.unit)} · {b.unlocked ? t("Earned") : t("In progress")}</p></div></div>)}</div></section>
  </div>;
}