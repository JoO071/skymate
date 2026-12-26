import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Monitor, Moon, Sun, Award, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, AnimatedNumber } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { StoredPhoto } from "@/components/StoredPhoto";
import { COUNTRIES } from "@/lib/data";
import { actions, uid, useApp, type Theme } from "@/lib/store";
import { clearPhotos, savePhoto, deletePhoto } from "@/lib/photos";
import { achievements, travelAnalytics } from "@/lib/analytics";
import { AccountDetails } from "@/components/AccountDetails";
import { t, useText } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/data";
import { useAuth } from "@/hooks/useAuth";
import { accountDisplayName } from "@/lib/session";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Profile & settings — SkyMate") },
    { name: "description", content: t("Manage your name, country, theme and privacy preferences.") },
    { property: "og:title", content: t("Profile — SkyMate") },
    { property: "og:description", content: t("Theme, country and privacy settings.") },
  ] }),
  component: Profile,
});

const THEMES: {id:Theme; label:string; icon:typeof Sun}[] = [{id:"system",label:"System",icon:Monitor},{id:"light",label:"Light",icon:Sun},{id:"dark",label:"Dark",icon:Moon}];
function Profile() {
  const text = useText();
  const { user } = useAuth();
  const accountName = accountDisplayName(user);
  const s = useApp((x) => x); const a = travelAnalytics(s); const badges = achievements(s);
  const [clear, setClear] = useState(false); const [busy, setBusy] = useState(false);
  async function photo(file: File, field: "avatarKey" | "coverKey") {
    const key = uid();
    try { await savePhoto(key,file); actions.update({[field]:key}); const old = s[field]; if (old) await deletePhoto(old); } catch { toast.error(t("Couldn't save this photo.")); }
  }
  return <div className="mx-auto max-w-3xl space-y-8"><PageHeader eyebrow={t("You")} title={t("Profile & settings")} />
    <section className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <div className="h-36 bg-linear-to-br from-primary/80 via-teal/60 to-secondary sm:h-44">{s.coverKey && <StoredPhoto photoKey={s.coverKey} alt="Profile cover" />}</div>
      <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
        <div className="-mt-12 grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-card bg-primary font-display text-4xl text-primary-foreground">{s.avatarKey ? <StoredPhoto photoKey={s.avatarKey} alt="Avatar" /> : (s.name.slice(0,1) || "S").toUpperCase()}</div>
        <div className="min-w-0 flex-1"><p className="truncate font-display text-2xl">{accountName ?? t(s.name || "Traveller")}</p>{s.bio && <p className="line-clamp-2 text-sm text-muted-foreground">{s.bio}</p>}</div>
        {/* Points and levels are gone; the badges earned stay. */}
        <div className="flex gap-4 text-center">{[[t("Badges"),badges.filter((b) => b.unlocked).length]].map(([k,v]) => <div key={k}><p className="font-display text-xl text-primary">{v}</p><p className="text-xs text-muted-foreground">{k}</p></div>)}</div>
      </div>
    </section>
    <AccountDetails />
    <section className="space-y-4"><h2 className="text-xl font-semibold">{t("Personal details")}</h2>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">{t("Avatar")}<Input aria-label={t("Avatar photo")} type="file" accept="image/*" onChange={(e) => { const f=e.target.files?.[0]; if(f) void photo(f,"avatarKey"); }} /></label><label className="text-sm">{t("Cover")}<Input aria-label={t("Cover photo")} type="file" accept="image/*" onChange={(e) => { const f=e.target.files?.[0]; if(f) void photo(f,"coverKey"); }} /></label></div>
      <label className="block text-sm">{t("Display name")}<Input aria-label={t("Display name")} value={t(s.name)} onChange={(e) => actions.update({name:e.target.value})} /></label><label className="block text-sm">{t("Bio")}<Textarea aria-label={t("Bio")} value={s.bio} onChange={(e) => actions.update({bio:e.target.value})} /></label>
    </section>
    <section><h2 className="mb-3 text-xl font-semibold">{t("Home country")}</h2><div className="flex flex-wrap gap-2">{COUNTRIES.map((c) => <Button key={c.code} aria-pressed={s.country===c.code} variant={s.country===c.code ? "default" : "outline"} onClick={() => actions.update({country:c.code})}>{c.flag} {t(c.name)}</Button>)}</div></section>
    <section><h2 className="mb-3 text-xl font-semibold">{t("Theme")}</h2><div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Theme")}>{THEMES.map(({id,label,icon:Icon}) => <Button key={id} role="radio" aria-checked={s.theme===id} variant={s.theme===id ? "default" : "outline"} onClick={() => actions.update({theme:id})}><Icon />{t(label)}</Button>)}</div></section>
    <section><h2 className="mb-3 text-xl font-semibold">{t("Privacy")}</h2><p className="mb-3 text-sm text-muted-foreground">{t("Personal data stays on this device. Maps and guide photos need the internet; no journal uploads.")}</p>{[{k:"preciseLocation",label:t("Precise location")},{k:"shareJournal",label:t("Journal sharing preference")},{k:"usageStats",label:t("Local usage insights")}].map(({k,label}) => <div className="flex items-center justify-between border-t py-3" key={k}><span id={`privacy-${k}`}>{label}</span><Switch aria-labelledby={`privacy-${k}`} checked={s.privacy[k as keyof typeof s.privacy]} onCheckedChange={(v) => actions.update({privacy:{...s.privacy,[k]:v}})} /></div>)}</section>
    <section><h2 className="mb-3 text-xl font-semibold">{t("Notifications")}</h2><p className="mb-3 text-sm text-muted-foreground">{t("Reminder preferences are saved locally. Background push notifications are not connected.")}</p>{[{k:"tripReminders",label:t("Trip reminders")},{k:"journalReminders",label:t("Journal reminders")}].map(({k,label}) => <div key={k} className="flex items-center justify-between border-t py-3"><span id={k}>{label}</span><Switch aria-labelledby={k} checked={s.notifications[k as keyof typeof s.notifications]} onCheckedChange={(v) => actions.update({notifications:{...s.notifications,[k]:v}})} /></div>)}</section>
    <section><h2 className="mb-4 text-2xl font-semibold">{t("Travel analytics")}</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[[t("Visits"),a.places.length],[t("Photos"),a.photos],[t("Completed stops"),a.completed],[t("Dishes tried"),s.foodTried.length]].map(([k,v]) => <div key={k} className="rounded-lg bg-card p-4 shadow-soft"><AnimatedNumber value={Number(v)} className="font-display text-3xl text-primary" /><p className="text-sm text-muted-foreground">{k}</p></div>)}</div><div className="mt-4 space-y-2">{["heritage","nature","market","spiritual","experience","food"].map((cat) => { const count=a.places.filter((p) => p.category===cat).length; return <div key={cat} className="flex items-center gap-3 text-sm"><span className="w-24">{text(CATEGORIES.find((c) => c.id === cat)?.label ?? cat)}</span><progress aria-label={`${cat} visits`} value={count} max={Math.max(1,a.places.length)} className="h-2 flex-1 accent-primary" /><span>{count}</span></div>; })}</div></section>
    <section><h2 className="mb-4 text-2xl font-semibold">{t("Achievements ·")} {badges.filter((b) => b.unlocked).length}/14</h2><div className="grid gap-3 sm:grid-cols-2">{badges.map((b) => <div key={t(b.name)} className="flex gap-3 rounded-lg border bg-card p-4"><Award className={b.unlocked ? "text-sun" : "text-muted-foreground"} /><div><h3 className="font-sans font-semibold">{t(b.name)}</h3><p className="text-xs text-muted-foreground">{Math.min(b.value,b.goal)} / {b.goal} {t(b.unit)} · {b.unlocked ? t("Earned") : t("In progress")}</p></div></div>)}</div></section>
    <section className="border-t pt-5"><h2 className="text-xl font-semibold">{t("About SkyMate")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("An offline-first travel journal and local planner. World guides with source credits. Costs, ratings and seasonal guidance are illustrative; confirm tickets, weather and opening times before travel. Online text translation and selected offline travel phrases are available.")}</p></section>
    <Button variant="outline" onClick={() => setClear(true)}><Trash2 />{t("Clear my data")}</Button>
    <Dialog open={clear} onOpenChange={setClear}><DialogContent><DialogTitle>{t("Clear all personal data?")}</DialogTitle><DialogDescription>{t("This removes trips, memories, photos, visits, favorites and settings from this device. It cannot be undone.")}</DialogDescription><div className="flex gap-2"><Button variant="outline" disabled={busy} onClick={() => setClear(false)}>{t("Cancel")}</Button><Button variant="destructive" disabled={busy} onClick={async () => { setBusy(true); try { await clearPhotos(); actions.clear(); setClear(false); toast.success(t("Personal data cleared")); } catch { toast.error(t("Couldn't clear photo storage. Please try again.")); } finally { setBusy(false); } }}>{t("Confirm clear data")}</Button></div></DialogContent></Dialog>
  </div>;
}
