import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { countries, destinations, getCountry } from "../data";
import { useAppState } from "../store/appStore";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Select } from "../components/ui/fields";
import { Photo } from "../components/ui/Photo";
import { EmptyState, PageTitle } from "../components/ui/Section";
import { favorableMonth, hasSeasonGuide, monthsOf } from "../lib/seasons";

export function SeasonsPage() {
  const { m, fill, lang } = useI18n();
  const home = useAppState((s) => s.country);
  const [country, setCountry] = useState("all");
  const [month, setMonth] = useState(1);
  const months = monthsOf(lang);

  useEffect(() => setMonth(new Date().getMonth() + 1), []);

  const target = country === "all" ? home : country;
  const list = destinations.filter((d) => d.country === target);
  const groups = [
    { key: "good" as const, label: fill(m.seasons.good, { month: months[month - 1] }), items: list.filter((d) => hasSeasonGuide(d.id) && favorableMonth(d.id, month)) },
    { key: "other" as const, label: m.seasons.other, items: list.filter((d) => hasSeasonGuide(d.id) && !favorableMonth(d.id, month)) },
    { key: "unknown" as const, label: m.seasons.unknown, items: list.filter((d) => !hasSeasonGuide(d.id)) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={m.seasons.eyebrow} title={m.seasons.title} />

      <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
        {m.seasons.homeCountry}
        <Select aria-label={m.seasons.homeCountry} value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="all">{getCountry(target)?.flag} {getCountry(target)?.name}</option>
          {countries.filter((c) => c.code !== target).map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </Select>
      </label>

      <div role="group" aria-label={m.seasons.monthLabel} className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {months.map((name, i) => (
          <Button key={name} className="rounded-2xl px-2" variant={month === i + 1 ? "default" : "outline"} aria-pressed={month === i + 1} onClick={() => setMonth(i + 1)}>
            {name}
          </Button>
        ))}
      </div>

      <p className="border-s-2 border-teal ps-3 text-sm text-muted-foreground">{m.seasons.note}</p>

      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="mb-4 text-2xl font-semibold">
            {group.label} <span className="text-sm font-normal text-muted-foreground">· {group.items.length}</span>
          </h2>
          {group.items.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((d) => (
                <Link key={d.id} to={`/destination/${d.id}`} className="flex gap-4 rounded-3xl bg-card p-3 shadow-soft transition-shadow hover:shadow-lift">
                  <Photo src={d.image} alt={d.name} gradient={d.gradient} className="h-24 w-24 shrink-0 rounded-2xl" />
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold">{d.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-teal">{fill(m.seasons.best, { best: d.bestTime })}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{hasSeasonGuide(d.id) ? d.tagline : m.seasons.noData}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : group.key === "good" ? (
            <EmptyState>
              <span className="mb-2 flex justify-center"><CalendarDays className="h-6 w-6" /></span>
              <strong className="block text-base text-foreground">{m.seasons.emptyGood}</strong>
              {m.seasons.emptyGoodBody}
            </EmptyState>
          ) : null}
        </section>
      ))}
    </div>
  );
}
