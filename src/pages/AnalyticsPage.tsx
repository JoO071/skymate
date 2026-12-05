import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { categories, destinations, getDestination, getPlace } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { PageHeader } from "../components/ui/PageHeader";
import { cn } from "../lib/cn";

export function AnalyticsPage() {
  const { m, fill } = useI18n();
  const state = useAppState((s) => s);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const visited = Object.keys(state.visits).map((id) => getPlace(id)).filter((p) => p != null);
  const cities = new Set(visited.map((p) => p.destinationId));
  const countries = new Set(visited.map((p) => getDestination(p.destinationId)?.country).filter(Boolean));
  const photos = state.journal.length;

  const stats = [
    { label: m.analytics.places, value: visited.length },
    { label: m.analytics.countries, value: countries.size },
    { label: m.analytics.memories, value: photos },
    { label: m.analytics.dishes, value: state.foodTried.length },
  ];

  const regions = [...new Set(destinations.map((d) => d.region))]
    .map((region) => ({ label: region, value: visited.filter((p) => getDestination(p.destinationId)?.region === region).length }))
    .filter((row) => row.value > 0);
  const byCategory = categories
    .map((c) => ({ label: c.label, value: visited.filter((p) => p.category === c.id).length }))
    .filter((row) => row.value > 0);
  const months = now
    ? Array.from({ length: 12 }, (_, index) => {
        const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + index, 1));
        const prefix = date.toISOString().slice(0, 7);
        return {
          label: date.toLocaleDateString(undefined, { month: "short", year: "2-digit", timeZone: "UTC" }),
          value: visited.filter((p) => state.visits[p.id]?.date.startsWith(prefix)).length,
        };
      })
    : [];

  const achievements: { key: keyof typeof m.profile.ach; value: number; target: number }[] = [
    { key: "firstFootprints", value: visited.length, target: 1 },
    { key: "gettingGoing", value: visited.length, target: 5 },
    { key: "seasoned", value: visited.length, target: 10 },
    { key: "cityCollector", value: cities.size, target: 3 },
    { key: "cityHopper", value: cities.size, target: 8 },
    { key: "acrossBorders", value: countries.size, target: 2 },
    { key: "continental", value: countries.size, target: 4 },
    { key: "memoryKeeper", value: state.journal.length, target: 1 },
    { key: "storyteller", value: state.journal.length, target: 5 },
    { key: "bucketFiller", value: state.saved.length, target: 5 },
    { key: "dreamList", value: state.saved.length, target: 15 },
    { key: "foodie", value: state.foodTried.length, target: 3 },
    { key: "foodAdventurer", value: state.foodTried.length, target: 10 },
    { key: "planner", value: state.trips.length, target: 1 },
  ];
  const earned = achievements.filter((a) => a.value >= a.target).length;

  const bars = (title: string, rows: { label: string; value: number }[]) => (
    <section key={title}>
      <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
              <span className="truncate">{row.label}</span>
              <span aria-hidden className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <span className="block h-3 rounded-full bg-primary" style={{ width: Math.round((row.value / Math.max(1, ...rows.map((r) => r.value))) * 100) + "%" }} />
              </span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{m.analytics.noVisits}</p>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={m.analytics.eyebrow} title={m.analytics.title} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-3xl bg-card p-5 shadow-soft">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="mt-2 font-display text-3xl text-primary">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {bars(m.analytics.byRegion, regions)}
      {bars(m.analytics.byCategory, byCategory)}
      {bars(m.analytics.monthly, months)}

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{fill(m.analytics.achievements, { done: earned, total: achievements.length })}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.map((badge) => {
            const unlocked = badge.value >= badge.target;
            const [name] = m.profile.ach[badge.key];
            return (
              <div key={badge.key} className="flex gap-3 rounded-3xl bg-card p-4 shadow-soft">
                <Award className={cn("h-5 w-5 shrink-0", unlocked ? "text-sun" : "text-muted-foreground")} />
                <div>
                  <h3 className="text-sm font-semibold">{name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {Math.min(badge.value, badge.target)} / {badge.target} · {unlocked ? m.analytics.earned : m.analytics.inProgress}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
