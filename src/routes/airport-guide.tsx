import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/ui-bits";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/airport-guide")({
  head: () => ({
    meta: [
      { title: t("Airport guide — SkyMate") },
      { name: "description", content: t("The steps from the departure hall to the arrivals hall, in order.") },
      { property: "og:title", content: t("SkyMate airport guide") },
      { property: "og:description", content: t("Follow the airport steps from check-in to the arrivals hall.") },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AirportGuide,
});

type Step = { title: string; body: string };

const DEPARTURE: Step[] = [
  {
    title: "Arrive at the right terminal",
    body: "Your booking shows the terminal. Aim for three hours before a long flight and two before a short one, since check-in usually closes 45 to 60 minutes before departure.",
  },
  {
    title: "Carry the right documents",
    body: "Passport, visa or entry permit, the booking reference and your boarding pass. Many countries ask for at least six months left on your passport.",
  },
  {
    title: "Check in",
    body: "Online check-in opens a day or two ahead and skips the queue. Otherwise use the airline desk or a self-service kiosk, where you show your passport and confirm how many bags you are checking.",
  },
  {
    title: "Drop your checked bags",
    body: "Bags are weighed and tagged at the desk or the bag drop. Check the tag reads your destination, keep the stub, and remember the cabin bag limits on size, weight and liquids are strict.",
  },
  {
    title: "Go through security",
    body: "Laptops and large electronics go in a tray of their own. Liquids and gels must be in containers of 100 ml or less inside one clear bag. Coats, belts and metal come off, and you may be asked to step into a body scanner.",
  },
  {
    title: "Pass exit passport control",
    body: "On an international flight an officer checks your passport against your boarding pass and stamps or scans it. Where your passport holds a chip, an e-gate can do the same with a scan and a photo.",
  },
  {
    title: "Wait in the departure lounge",
    body: "Shops, food and prayer rooms sit after security. Watch the screens, because the gate and the boarding time can change while you sit.",
  },
  {
    title: "Be at the gate on time",
    body: "Gates can be a short walk away or a train ride. Be there before the boarding deadline, usually 20 to 30 minutes before departure, or you can be offloaded.",
  },
  {
    title: "Board the aircraft",
    body: "Show your boarding pass and passport at the gate. You are called by row or by group, then walk a jet bridge or take a bus to the aircraft.",
  },
  {
    title: "Settle in on board",
    body: "Put the cabin bag in the overhead locker, take your seat and fasten the belt. Phones go to flight mode once the doors close.",
  },
];

const ARRIVAL: Step[] = [
  {
    title: "Follow the signs off the aircraft",
    body: "Follow Arrivals or Baggage claim rather than Connections, unless you are changing flights. At a remote stand a bus brings you to the terminal.",
  },
  {
    title: "Fill in any arrival forms",
    body: "Some countries hand out an arrival card on board or ask for a health declaration. Complete it before you reach the queue.",
  },
  {
    title: "Pass immigration",
    body: "Join the queue for your passport type: citizens, residents, visa holders or all passports. Expect questions on the purpose of your visit, how long you stay and where. Fingerprints, a photo and an entry stamp are common.",
  },
  {
    title: "Collect your checked bags",
    body: "Screens in the hall show the carousel for your flight number. Trolleys are usually free, and oversized or odd-shaped items arrive on a separate belt.",
  },
  {
    title: "Report a missing bag before you leave",
    body: "If a bag does not arrive, go to the airline's baggage desk in the hall and file the report there. It is far harder to claim once you have left the airport.",
  },
  {
    title: "Clear customs",
    body: "Green channel if you have nothing to declare, red if you carry goods above the allowance, a large amount of cash or restricted items. Either channel can be checked at random.",
  },
  {
    title: "Leave the terminal",
    body: "The arrivals hall holds taxis, trains, buses, car rental, currency exchange and SIM cards. Follow the signs to the pickup point you arranged before you flew.",
  },
];

const NOTES: string[] = [
  "Every country sets its own rules. Check your airline and the destination's official border and customs pages before you travel; this page is general guidance, not a promise of what an officer will ask.",
  "A connection is a different path. If your bag is checked through to the final destination you may stay airside and skip immigration and baggage claim entirely.",
  "Timings are typical, not fixed. Allow more at large airports, on peak days and when you travel with children.",
];

const TOTAL = DEPARTURE.length + ARRIVAL.length;
const STORAGE_KEY = "skymate:airport-steps";

function StepList({ steps, start, done, onToggle }: { steps: Step[]; start: number; done: number[]; onToggle: (n: number) => void }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => {
        const n = start + i;
        const checked = done.includes(n);
        return (
          <li
            key={step.title}
            className={cn(
              "rounded-2xl bg-card p-4 shadow-soft transition-colors sm:p-5 lg:grid lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:items-start lg:gap-6",
              checked && "bg-secondary/50",
            )}
          >
            <div className="flex items-start gap-3">
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold sm:h-10 sm:w-10", checked ? "bg-secondary text-muted-foreground" : "bg-secondary text-teal")}>
                {n}
              </span>
              <h3 className={cn("pt-1.5 text-lg font-semibold leading-snug sm:text-xl", checked ? "text-muted-foreground" : "text-foreground")}>{t(step.title)}</h3>
              <button
                type="button"
                onClick={() => onToggle(n)}
                aria-pressed={checked}
                aria-label={`${t("Mark step")} ${n} ${t("as done")}`}
                className={cn(
                  "ms-auto grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors",
                  checked ? "border-teal bg-teal text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-teal hover:text-teal",
                )}
              >
                <Check className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <p className={cn("mt-2 text-sm leading-6 sm:text-base sm:leading-7 lg:mt-2.5", checked ? "text-muted-foreground/70" : "text-muted-foreground")}>{t(step.body)}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Section({ eyebrow, title, steps, start, done, onToggle }: { eyebrow: string; title: string; steps: Step[]; start: number; done: number[]; onToggle: (n: number) => void }) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal">{t(eyebrow)}</p>
          <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">{t(title)}</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {steps.length} {t("steps")}
        </p>
      </div>
      <StepList steps={steps} start={start} done={done} onToggle={onToggle} />
    </section>
  );
}

function Progress({ done }: { done: number[] }) {
  const count = done.length;
  const percent = Math.round((count / TOTAL) * 100);
  return (
    <section aria-labelledby="airport-progress" className="rounded-2xl bg-card p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal">{t("Progress")}</p>
          <h2 id="airport-progress" className="text-2xl font-semibold text-foreground sm:text-3xl">
            {count}/{TOTAL} {t("steps done")}
          </h2>
        </div>
        <p className="font-display text-4xl leading-none text-teal sm:text-5xl">{percent}%</p>
      </div>
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t("Steps completed")}>
        <div className="h-full rounded-full bg-teal transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {percent === 100 ? t("Every step is ticked. Have a good flight.") : t("Tick each step as you go. Your ticks stay on this device.")}
      </p>
    </section>
  );
}

function AirportGuide() {
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(saved)) setDone(saved.filter((n): n is number => typeof n === "number" && n >= 1 && n <= TOTAL));
    } catch {
      // A blocked or corrupt store just means nothing is ticked yet.
    }
  }, []);

  const toggle = (n: number) => {
    setDone((current) => {
      const next = current.includes(n) ? current.filter((x) => x !== n) : [...current, n].sort((a, b) => a - b);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Private mode and full quotas fail here; the ticks still work for this visit.
      }
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={t("Step by step")} title={t("Airport guide")} />
      <p className="max-w-4xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
        {t(
          "The same order of steps applies at almost every international airport: check in and drop your bags, clear security, pass exit passport control, then board. After landing the order runs the other way: passport control, bags, customs, then out. What changes is the wording on the signs and how long each queue takes.",
        )}
      </p>
      <Section eyebrow="Leaving" title="At the airport you fly from" steps={DEPARTURE} start={1} done={done} onToggle={toggle} />
      <Section eyebrow="Arriving" title="At the airport you land in" steps={ARRIVAL} start={DEPARTURE.length + 1} done={done} onToggle={toggle} />
      <Progress done={done} />
      <section>
        <h2 className="mb-3 text-2xl font-semibold text-foreground sm:text-3xl">{t("Good to know")}</h2>
        <ul className="space-y-3 rounded-2xl bg-card p-4 shadow-soft sm:p-5">
          {NOTES.map((note) => (
            <li key={note} className="border-s-2 border-teal ps-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              {t(note)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
