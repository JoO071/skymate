import { Award, Camera, Check, Trash2 } from "lucide-react";
import { actions, useAppState } from "../store/appStore";
import { categories, countries, getDestination, getPlace } from "../data";
import { useI18n } from "../i18n";
import { Input, Textarea } from "../components/ui/fields";
import { Flag } from "../components/ui/Flag";
import { Card } from "../components/ui/Section";
import { PageHeader } from "../components/ui/PageHeader";
import { LanguageSwitch } from "../components/layout/LanguageSwitch";
import { cn } from "../lib/cn";

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 text-sm">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-7 w-12 rounded-full transition-colors", checked ? "bg-primary" : "bg-muted")}
      >
        <span className={cn("absolute top-0.5 h-6 w-6 rounded-full bg-card shadow transition-all", checked ? "start-[1.4rem]" : "start-0.5")} />
      </button>
    </label>
  );
}

function FilePick({ label, onPick }: { label: string; onPick: (dataUrl: string) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-medium hover:bg-accent">
      <Camera className="h-4 w-4" /> {label}
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => typeof reader.result === "string" && onPick(reader.result);
          reader.readAsDataURL(file);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function ProfilePage() {
  const { m, fill } = useI18n();
  const s = useAppState((state) => state);

  const visitedPlaces = Object.keys(s.visits).map((id) => getPlace(id)).filter((p) => p != null);
  const visitedDestinations = [...new Set(visitedPlaces.map((p) => p.destinationId))];
  const cityCount = visitedDestinations.length;
  const countryCount = new Set(visitedDestinations.map((id) => getDestination(id)?.country)).size;
  const xp = Object.keys(s.visits).length * 140;

  const counters = [
    { label: m.profile.placesVisited, value: Object.keys(s.visits).length },
    { label: m.profile.memories, value: s.journal.length },
    { label: m.profile.dishesTried, value: s.foodTried.length },
    { label: m.profile.stops, value: s.trips.reduce((n, t) => n + t.days.flat().length, 0) },
    { label: m.profile.citiesLabel, value: cityCount },
    { label: m.profile.countriesLabel, value: countryCount },
  ];

  const byCategory = categories
    .map((c) => ({ ...c, count: visitedPlaces.filter((p) => p.category === c.id).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCategory = byCategory[0]?.count ?? 1;

  const achievements: { key: keyof typeof m.profile.ach; value: number; target: number }[] = [
    { key: "firstFootprints", value: Object.keys(s.visits).length, target: 1 },
    { key: "gettingGoing", value: Object.keys(s.visits).length, target: 5 },
    { key: "seasoned", value: Object.keys(s.visits).length, target: 10 },
    { key: "cityCollector", value: cityCount, target: 3 },
    { key: "cityHopper", value: cityCount, target: 8 },
    { key: "acrossBorders", value: countryCount, target: 2 },
    { key: "continental", value: countryCount, target: 4 },
    { key: "memoryKeeper", value: s.journal.length, target: 1 },
    { key: "storyteller", value: s.journal.length, target: 5 },
    { key: "bucketFiller", value: s.saved.length, target: 5 },
    { key: "dreamList", value: s.saved.length, target: 15 },
    { key: "foodie", value: s.foodTried.length, target: 3 },
    { key: "foodAdventurer", value: s.foodTried.length, target: 10 },
    { key: "planner", value: s.trips.length, target: 1 },
  ];

  const clearData = () => {
    if (!window.confirm(m.profile.clearConfirm)) return;
    actions.clearAllData();
    window.location.reload();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader eyebrow={m.profile.eyebrow} title={m.profile.title} />

      <section className="space-y-4">
        <div
          className="h-40 overflow-hidden rounded-lg bg-secondary bg-cover bg-center"
          style={s.cover ? { backgroundImage: `url(${s.cover})` } : undefined}
        />
        <div className="flex items-center gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-display text-3xl text-primary-foreground">
            {s.avatar ? <img src={s.avatar} alt="" className="h-full w-full object-cover" /> : (s.name || "T").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="font-display text-xl">{s.name || m.profile.name}</p>
            <p className="text-sm text-teal">{fill(m.home.level, { n: Math.floor(xp / 500) + 1 })} · {xp} XP</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilePick label={m.profile.avatar} onPick={(url) => actions.update({ avatar: url })} />
          <FilePick label={m.profile.cover} onPick={(url) => actions.update({ cover: url })} />
        </div>
        <label className="block text-sm">{m.profile.name}<Input className="mt-1" aria-label={m.profile.name} value={s.name} onChange={(e) => actions.update({ name: e.target.value })} /></label>
        <label className="block text-sm">{m.profile.bio}<Textarea className="mt-1" aria-label={m.profile.bio} placeholder={m.profile.bioPlaceholder} value={s.bio} onChange={(e) => actions.update({ bio: e.target.value })} /></label>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.profile.country}</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label={m.profile.country}>
          {countries.map((c) => {
            const selected = c.code === s.country;
            return (
              <button
                key={c.code}
                type="button"
                aria-pressed={selected}
                onClick={() => actions.update({ country: c.code })}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
                  selected ? "bg-primary text-primary-foreground" : "bg-card shadow-soft hover:bg-accent",
                )}
              >
                <Flag code={c.code} className="h-4 w-6 rounded-sm" /> {c.name}
                {selected && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{m.profile.countryHint}</p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.shell.language}</h2>
        <LanguageSwitch />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.profile.interests}</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={s.interests.includes(c.id)}
              onClick={() => actions.toggleInterest(c.id)}
              className={cn(
                "inline-flex h-10 items-center gap-1 rounded-full px-4 text-sm font-medium transition-colors",
                s.interests.includes(c.id) ? "bg-primary text-primary-foreground" : "bg-card shadow-soft hover:bg-accent",
              )}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.profile.appearance}</h2>
        <Toggle label={m.profile.dark} checked={s.theme === "dark"} onChange={(v) => actions.update({ theme: v ? "dark" : "light" })} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.profile.privacy}</h2>
        <div className="border-t">
          <Toggle label={m.profile.preciseLocation} checked={s.privacy.preciseLocation} onChange={(v) => actions.update({ privacy: { ...s.privacy, preciseLocation: v } })} />
          <Toggle label={m.profile.shareJournal} checked={s.privacy.shareJournal} onChange={(v) => actions.update({ privacy: { ...s.privacy, shareJournal: v } })} />
          <Toggle label={m.profile.usageStats} checked={s.privacy.usageStats} onChange={(v) => actions.update({ privacy: { ...s.privacy, usageStats: v } })} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">{m.profile.reminders}</h2>
        <div className="border-t">
          <Toggle label={m.profile.tripReminders} checked={s.notifications.tripReminders} onChange={(v) => actions.update({ notifications: { ...s.notifications, tripReminders: v } })} />
          <Toggle label={m.profile.journalReminders} checked={s.notifications.journalReminders} onChange={(v) => actions.update({ notifications: { ...s.notifications, journalReminders: v } })} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{m.profile.analytics}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {counters.map((c) => (
            <div key={c.label} className="rounded-lg bg-card p-4 shadow-soft">
              <p className="font-display text-3xl text-primary">{c.value}</p>
              <p className="text-sm text-muted-foreground">{c.label}</p>
            </div>
          ))}
        </div>
        {byCategory.length > 0 && (
          <div className="mt-4 space-y-2">
            {byCategory.map((c) => (
              <div key={c.id} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 truncate">{c.emoji} {c.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                </div>
                <span className="w-6 text-end text-xs text-muted-foreground">{c.count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{fill(m.profile.achievements, { done: achievements.filter((a) => a.value >= a.target).length, total: achievements.length })}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.map(({ key, value, target }) => {
            const [name, description] = m.profile.ach[key];
            const done = value >= target;
            return (
              <div key={key} className="flex gap-3 rounded-lg border bg-card p-4">
                <Award className={done ? "h-5 w-5 shrink-0 text-sun" : "h-5 w-5 shrink-0 text-muted-foreground"} />
                <div>
                  <h3 className="font-semibold">{name}</h3>
                  <p className="text-xs text-muted-foreground">{Math.min(value, target)} / {target} · {done ? m.profile.earned : m.profile.inProgress}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t pt-5">
        <h2 className="text-xl font-semibold">{m.profile.about}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{m.profile.aboutText}</p>
      </section>

      <button
        type="button"
        onClick={clearData}
        className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-soft transition-colors hover:bg-accent"
      >
        <Trash2 className="h-4 w-4" /> {m.profile.clearData}
      </button>
    </div>
  );
}
