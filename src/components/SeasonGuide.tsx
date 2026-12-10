import { useState } from "react";
import { Button } from "./ui/button";
import { MONTHS, favorableMonth, climateParts, hasSeasonGuide } from "@/lib/seasons";
import { t } from "@/lib/i18n";
export function SeasonGuide({ destinationId }: { destinationId: string }) {
  const [month, setMonth] = useState(1);
  if (!hasSeasonGuide(destinationId)) return <section className="space-y-2 border-y py-6"><h2 className="text-2xl font-semibold">{t("Best time to visit")}</h2><p className="text-sm text-muted-foreground">{climateParts(destinationId, month).map(t).join(" ")}</p></section>;
  return <section className="space-y-4 border-y py-6"><h2 className="text-2xl font-semibold">{t("Best time to visit")}</h2><div className="grid grid-cols-6 gap-2 sm:grid-cols-12" role="group" aria-label={t("Select travel month")}>{MONTHS.map((name,i) => <Button key={name} size="sm" aria-pressed={month===i+1} variant={month===i+1 ? "default" : favorableMonth(destinationId,i+1) ? "secondary" : "outline"} onClick={() => setMonth(i+1)} className="px-1">{t(name)}</Button>)}</div><p className="font-semibold">{t(MONTHS[month-1] ?? "")} · {favorableMonth(destinationId,month) ? t("Recommended season") : t("Plan around seasonal conditions")}</p><p className="text-sm text-muted-foreground">{climateParts(destinationId,month).map(t).join(" ")}</p><p className="text-xs text-muted-foreground">{t("General seasonal guidance, not a live weather forecast. Confirm current conditions and closures before travel.")}</p></section>;
}