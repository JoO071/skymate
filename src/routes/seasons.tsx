import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Img, EmptyState } from "@/components/ui-bits";
import { COUNTRIES, DESTINATIONS, type CountryCode } from "@/lib/data";
import { MONTHS, favorableMonth, climateParts, hasSeasonGuide } from "@/lib/seasons";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/seasons")({ head: () => ({ meta: [{ title: t("Best time to visit — SkyMate") }, { name: "description", content: t("Compare travel destinations by month using local seasonal guidance.") }, { property: "og:title", content: t("SkyMate seasonal travel guide") }, { property: "og:description", content: t("Find a destination for your month of travel.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Seasons });
function Seasons() {
  const home = useApp((s) => s.country);
  const [country, setCountry] = useState<CountryCode | "all">("all");
  const [month, setMonth] = useState(1);
  useEffect(() => { setMonth(new Date().getMonth() + 1); }, []);
  const destinations = DESTINATIONS.filter((d) => d.country === (country === "all" ? home : country));
  return <div className="space-y-6"><PageHeader eyebrow={t("Choose your moment")} title={t("Best time to visit")}><select aria-label={t("Season country")} value={country} onChange={(e) => setCountry(e.target.value as CountryCode | "all")} className="h-11 max-w-full rounded-lg border bg-card px-3"><option value="all">{t("Home country")}</option>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {t(c.name)}</option>)}</select></PageHeader>
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label={t("Month")}>{MONTHS.map((name, i) => <Button key={name} className="rounded-lg px-2" variant={month === i + 1 ? "default" : "outline"} aria-pressed={month === i + 1} onClick={() => setMonth(i + 1)}>{t(name)}</Button>)}</div>
    <p className="border-l-2 border-teal pl-3 text-sm text-muted-foreground">{t("General seasonal guidance, not a live forecast. Check current weather and local closures before you travel.")}</p>
    {(["good", "other", "unknown"] as const).map((group) => { const list = destinations.filter((d) => group === "unknown" ? !hasSeasonGuide(d.id) : hasSeasonGuide(d.id) && favorableMonth(d.id, month) === (group === "good")); return <section key={group}><h2 className="mb-4 text-2xl">{group === "good" ? `${t("Great in")} ${t(MONTHS[month - 1] ?? "")}` : group === "other" ? t("Better at another time") : t("Season not listed")} <span className="font-sans text-sm text-muted-foreground">· {list.length}</span></h2>{list.length ? <div className="grid gap-3 sm:grid-cols-2">{list.map((d) => <Link key={d.id} to="/destination/$id" params={{ id: d.id }} className="flex gap-4 rounded-lg border bg-card p-3"><Img src={d.image} alt={t(d.name)} className="h-24 w-24 shrink-0 rounded-lg" /><div className="min-w-0"><h3 className="break-words text-xl">{t(d.name)}</h3><p className="mt-1 text-xs font-semibold text-teal">{t("Best:")} {t(d.bestTime)}</p><p className="mt-2 text-sm text-muted-foreground">{climateParts(d.id, month).map(t).join(" ")}</p></div></Link>)}</div> : group === "good" && <EmptyState icon={<CalendarDays />} title={t("No ideal picks this month")} body={t("Try another month or country.")} />}</section>; })}
  </div>;
}