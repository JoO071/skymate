import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus, Trash2, CalendarPlus, Plane, ArrowUp, ArrowDown } from "lucide-react";
import { EmptyState, Img } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DISHES, CATEGORIES, destinationById, formatMoney, formatUsd, placesFor, placeById, usdFor } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { HEALTH_NOTE_MAX, budgetSplit, moveStop, activityCostPerPerson, estimateGroupTotal, estimatePerPerson, type Trip } from "@/lib/trip";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/trips/$id")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Trip itinerary — SkyMate") },
    { name: "description", content: t("Edit your day-by-day itinerary and see estimated costs per person.") },
    { property: "og:title", content: t("Trip itinerary — SkyMate") },
    { property: "og:description", content: t("Day-by-day plan with costs.") },
  ] }),
  component: TripPage,
});

let n = 0;
const nid = () => `n${Date.now().toString(36)}${n++}`;

function TripPage() {
  const { id } = Route.useParams();
  const trip = useApp((s) => s.trips.find((t) => t.id === id));
  if (!trip) return <EmptyState icon={<Plane />} title={t("Trip not found")} body={t("It may have been deleted on this device.")} action={<Button asChild><Link to="/trips">{t("Back to trips")}</Link></Button>} />;
  const d = destinationById(trip.destinationId);
  if (!d) return <p>{t("Destination unavailable.")}</p>;
  const save = (t: Trip) => actions.saveTrip(t);
  const setDays = (days: Trip["days"]) => save({ ...trip, days });
  const perPerson = estimatePerPerson(trip, d.dailyBudget);
  // The budget is kept in dollars; the estimate is in the destination's currency until it is shown.
  const over = usdFor(perPerson, d.id) > trip.budgetPerPerson;
  const suggestions = placesFor(d.id);
  const split = budgetSplit(trip, d.dailyBudget);
  const partialEstimate = d.dailyBudget === 0 || trip.days.some((day) => day.items.some((item) => item.placeId && placeById(item.placeId)?.guideOnly && item.cost === 0));

  return (
    <div className="space-y-6">
      <Link to="/trips" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t("All trips")}</Link>
      <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
        <Img src={d.image} alt={t(d.name)} gradient={d.gradient} className="h-52 w-full" />
        {d.image && <div className="absolute inset-0 bg-scrim" />}
        <div className={`absolute inset-x-0 bottom-0 p-6 ${d.image ? "text-on-image" : "text-secondary-foreground"}`}>
          <input aria-label={t("Trip name")} value={trip.title} onChange={(e) => save({ ...trip, title: e.target.value })} className="w-full bg-transparent font-display text-3xl font-semibold outline-none sm:text-4xl" />
          <p className="opacity-90">{t(d.name)}{t("· from")} {trip.startDate} · {trip.travelers}{t("travellers")}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-card p-5 shadow-soft"><p className="text-sm text-muted-foreground">{t("Activities / person")}</p><p className="font-display text-2xl">{formatMoney(activityCostPerPerson(trip), d.id)}</p></div>
        <div className="rounded-3xl bg-card p-5 shadow-soft"><p className="text-sm text-muted-foreground">{partialEstimate ? t("Known costs / person") : `${t("Estimated / person (incl.")} ${formatMoney(d.dailyBudget, d.id)}${t("/day)")}`}</p><p className={`font-display text-2xl ${over ? "text-destructive" : "text-primary"}`}>{formatMoney(perPerson, d.id)}</p><p className="text-xs text-muted-foreground">{t("Budget")} {formatUsd(trip.budgetPerPerson)}{over ? t(" — over") : partialEstimate ? t(" — incomplete estimate") : t(" — on track")}</p></div>
        <div className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-soft"><p className="text-sm opacity-85">{t("Group total")}</p><p className="font-display text-2xl">{formatMoney(estimateGroupTotal(trip, d.dailyBudget), d.id)}</p></div>
      </div>
      {partialEstimate && <p className="text-sm text-muted-foreground">{t("Some activity prices or daily living costs are not listed. Totals include known costs only.")}</p>}

      <section className="space-y-4 border-y py-5">
        <h2 className="text-xl font-semibold">{t("Trip preferences")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">{t("Start date")}<Input aria-label={t("Trip start date")} type="date" value={trip.startDate} onChange={(e) => save({...trip,startDate:e.target.value})} /></label>
          <label className="text-sm">{t("Travellers")}<Input aria-label={t("Trip travellers")} type="number" min={1} max={12} value={trip.travelers} onChange={(e) => save({...trip,travelers:Math.max(1,Math.min(12,Number(e.target.value)||1))})} /></label>
          <label className="text-sm">{t("Budget per person")} ($)<Input aria-label={t("Trip budget")} type="number" min={0} step={10} value={trip.budgetPerPerson} onChange={(e) => save({...trip,budgetPerPerson:Math.max(0,Number(e.target.value)||0), currency:"USD"})} /></label>
        </div>
        <label className="block text-sm">{t("Pace")}<select aria-label={t("Trip pace")} value={trip.pace ?? "balanced"} onChange={(e) => save({...trip,pace:e.target.value as "relaxed" | "balanced" | "busy"})} className="ml-3 h-11 rounded-full border bg-card px-3"><option value="relaxed">{t("Relaxed")}</option><option value="balanced">{t("Balanced")}</option><option value="busy">{t("Busy")}</option></select></label>
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Button key={c.id} variant={(trip.interests ?? []).includes(c.id) ? "default" : "outline"} aria-pressed={(trip.interests ?? []).includes(c.id)} onClick={() => save({...trip,interests:(trip.interests ?? []).includes(c.id) ? (trip.interests ?? []).filter((x) => x !== c.id) : [...(trip.interests ?? []),c.id]})}>{c.label}</Button>)}</div>
        <label className="block text-sm">{t("Special requests")}<Input aria-label={t("Special requests")} value={trip.requests ?? ""} onChange={(e) => save({...trip,requests:e.target.value})} /></label>
        <label className="block text-sm">{t("Health status")}
          <Textarea aria-label={t("Health status")} value={trip.health ?? ""} onChange={(e) => save({...trip,health:e.target.value})} maxLength={HEALTH_NOTE_MAX} placeholder={t("Allergies, medication, mobility needs…")} className="mt-2 min-h-20 rounded-2xl" />
          <span className="mt-1 flex justify-between gap-2 text-xs text-muted-foreground"><span>{t("Optional. Only shown on this trip's plan.")}</span><span dir="ltr">{(trip.health ?? "").length}/{HEALTH_NOTE_MAX}</span></span>
        </label>
        <p className="text-sm text-muted-foreground">{t("Indicative local estimate, not live prices. Food stops are additional to the meal allowance; adjust costs to avoid double-counting. Requests are saved for your planning; no bookings or availability checks.")}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(split).map(([label,value]) => <div key={label}><p className="text-sm capitalize text-muted-foreground">{label}{t("/ person")}</p><p className="font-semibold">~{formatMoney(value,d.id)}</p></div>)}</div>
      </section>
      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {trip.days.map((day, di) => (
            <motion.section key={day.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-3xl bg-card p-5 shadow-soft">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xl font-semibold">{t("Day")} {di + 1}<span className="ml-2 text-sm font-normal text-muted-foreground">{new Date(`${trip.startDate}T12:00:00Z`).getTime() ? new Date(new Date(`${trip.startDate}T12:00:00Z`).getTime()+di*86400000).toISOString().slice(0,10) : ""}</span></h2>
                <Button size="sm" variant="ghost" aria-label={`Remove day ${di + 1}`} disabled={trip.days.length === 1} onClick={() => setDays(trip.days.filter((x) => x.id !== day.id))}><Trash2 />{t("Remove day")}</Button>
              </div>
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {day.items.map((it, ii) => {
                    const upd = (patch: Partial<typeof it>) => setDays(trip.days.map((x) => (x.id === day.id ? { ...x, items: x.items.map((y) => (y.id === it.id ? { ...y, ...patch } : y)) } : x)));
                    return (
                      <motion.li key={it.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }} className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-2">
                        <input type="checkbox" className="h-5 w-5 accent-primary" aria-label={`Complete ${it.title}`} checked={it.completed ?? false} onChange={(e) => upd({completed:e.target.checked})} />
                        <Input aria-label={t("Time")} type="time" value={it.time} onChange={(e) => upd({ time: e.target.value })} className="h-10 w-28 rounded-full bg-card" />
                        <Input aria-label={t("Activity")} value={it.title} onChange={(e) => upd({ title: e.target.value })} className="h-10 min-w-0 flex-1 rounded-full bg-card" />
                        <Input aria-label={t("Cost per person")} type="number" min={0} value={it.cost} onChange={(e) => upd({ cost: Number(e.target.value) || 0 })} className="h-10 w-28 rounded-full bg-card" />
                        <Button size="icon" variant="ghost" title={t("Move up")} aria-label={`Move ${it.title} up`} disabled={ii === 0} onClick={() => setDays(moveStop(trip.days,day.id,it.id,day.id,ii-1))}><ArrowUp /></Button>
                        <Button size="icon" variant="ghost" title={t("Move down")} aria-label={`Move ${it.title} down`} disabled={ii === day.items.length-1} onClick={() => setDays(moveStop(trip.days,day.id,it.id,day.id,ii+1))}><ArrowDown /></Button>
                        <select aria-label={`Move ${it.title} to day`} className="h-10 max-w-full rounded-full border bg-card px-2 text-sm" value={day.id} onChange={(e) => setDays(moveStop(trip.days,day.id,it.id,e.target.value,trip.days.find((d) => d.id === e.target.value)?.items.length ?? 0))}>{trip.days.map((d,i) => <option key={d.id} value={d.id}>{t("Day")} {i+1}</option>)}</select>
                        <Button size="icon" variant="ghost" aria-label={`Remove ${it.title}`} onClick={() => setDays(trip.days.map((x) => (x.id === day.id ? { ...x, items: x.items.filter((y) => y.id !== it.id) } : x)))}><Trash2 /></Button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
              {day.items.length === 0 && <p className="text-sm text-muted-foreground">{t("A free day — add a stop or keep it for wandering.")}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setDays(trip.days.map((x) => (x.id === day.id ? { ...x, items: [...x.items, { id: nid(), title: t("New activity"), time: "18:00", cost: 0 }] } : x)))}><Plus />{t("Add stop")}</Button>
                <select aria-label={t("Add a suggested place")} value="" onChange={(e) => {
                  const p = suggestions.find((s) => s.id === e.target.value);
                  if (p) setDays(trip.days.map((x) => (x.id === day.id ? { ...x, items: [...x.items, { id: nid(), title: p.name, time: "10:00", cost: p.cost, placeId: p.id }] } : x)));
                }} className="h-9 rounded-full border bg-card px-3 text-xs">
                  <option value="">{t("+ Suggested place…")}</option>
                  {suggestions.map((s) => <option key={s.id} value={s.id}>{t(s.name)} ({s.cost ? formatMoney(s.cost, d.id) : "free"})</option>)}
                </select>
                <select aria-label={t("Add food stop")} value="" className="h-9 max-w-full rounded-full border bg-card px-3 text-xs" onChange={(e) => { const dish = DISHES.find((d) => d.id === e.target.value); if (dish) setDays(trip.days.map((x) => x.id === day.id ? {...x,items:[...x.items,{id:nid(),title:`${t(dish.name)} at ${dish.where}`,cost:dish.price,time:"13:00",kind:"food"}]} : x)); }}><option value="">{t("+ Local food…")}</option>{DISHES.filter((x) => x.destinationId === d.id).map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}</select>
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
        <Button variant="sun" onClick={() => setDays([...trip.days, { id: nid(), items: [] }])}><CalendarPlus />{t("Add day")}</Button>
      </div>
      {/* The way on from here, so nobody has to scroll back to the top to leave the plan. */}
      <section className="flex flex-col gap-3 rounded-3xl bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl">{t("Happy with the price?")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("Everything on this plan is saved on this device. Continue when the cost looks right.")}</p>
        </div>
        <Button asChild size="lg" className="w-full shrink-0 sm:w-auto"><Link to="/trips">{t("Continue")}<ArrowRight /></Link></Button>
      </section>
    </div>
  );
}
