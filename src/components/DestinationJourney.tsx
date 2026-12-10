import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Footprints, MapPin, Star } from "lucide-react";
import { Img } from "@/components/ui-bits";
import type { Destination, Place } from "@/lib/data";
import { t } from "@/lib/i18n";

/** Cinematic hero: the photo slowly zooms and the title drifts as you scroll in. */
export function JourneyHero({ d, children }: { d: Destination; children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.08, 1.3]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);
  return (
    <section ref={ref} className="relative overflow-hidden rounded-[2rem] shadow-lift">
      <motion.div style={{ scale }} initial={reduce ? false : { scale: 1.25 }} animate={{ scale: 1.08 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}>
        <Img src={d.image} alt={t(d.name)} gradient={d.gradient} className="h-80 w-full sm:h-[30rem]" />
      </motion.div>
      <div className="absolute inset-0 bg-scrim" />
      {children}
      <motion.div style={{ y, opacity: fade }} className="absolute inset-x-0 bottom-0 p-6 text-on-image sm:p-10">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.85, y: 0 }} transition={{ delay: 0.2 }} className="text-sm uppercase tracking-[0.2em]">{t(d.region)}</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7 }} className="text-5xl font-semibold sm:text-6xl">{t(d.name)}</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ delay: 0.6 }} className="mt-1 text-lg">{t(d.tagline)}</motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ delay: 1 }} className="mt-4 flex items-center gap-2 text-sm"><Footprints className="h-4 w-4" />{t("Scroll down to walk through")} {t(d.name)}</motion.p>
      </motion.div>
    </section>
  );
}

/** Scroll-driven walk: a traveller follows a winding path past every stop. */
export function DestinationJourney({ d, places }: { d: Destination; places: Place[] }) {
  if (places.length === 0) return null;
  return <JourneyPath d={d} places={places} />;
}

function JourneyPath({ d, places }: { d: Destination; places: Place[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const stops = places.slice(0, 6);
  const h = stops.length * 220;
  const path = stops.reduce((acc, _, i) => {
    const y = i * 220 + 110, x = i % 2 ? 75 : 25;
    if (i === 0) return `M50 0 Q${x} 50 ${x} ${y}`;
    const py = (i - 1) * 220 + 110, px = (i - 1) % 2 ? 75 : 25;
    return `${acc} C${px} ${py + 110} ${x} ${y - 110} ${x} ${y}`;
  }, "") + ` Q50 ${h - 40} 50 ${h}`;
  const top = useTransform(progress, [0, 1], ["0%", "100%"]);
  return (
    <section aria-labelledby="journey-title">
      <h2 id="journey-title" className="mb-1 text-2xl font-semibold">{t("Walk through")} {t(d.name)}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{t("A suggested route — scroll and follow the traveller from stop to stop.")}</p>
      <div ref={ref} className="relative overflow-x-clip" style={{ height: h }}>
        <svg viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={path} fill="none" stroke="var(--border)" strokeWidth="0.8" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 3 }} />
          {reduce ? (
            <path d={path} fill="none" stroke="var(--teal)" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 4 }} strokeLinecap="round" />
          ) : (
            <motion.path d={path} fill="none" stroke="var(--teal)" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 4, pathLength: progress }} strokeLinecap="round" />
          )}
        </svg>
        {!reduce && <Walker top={top} />}
        {stops.map((p, i) => <Stop key={p.id} p={p} i={i} d={d} />)}
      </div>
    </section>
  );
}

function Walker({ top }: { top: MotionValue<string> }) {
  return (
    <motion.div style={{ top }} className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2" aria-hidden>
      <motion.span animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="grid h-11 w-11 place-items-center rounded-full bg-sun text-sun-foreground shadow-lift ring-4 ring-background">
        <Footprints className="h-5 w-5" />
      </motion.span>
    </motion.div>
  );
}

function Stop({ p, i, d }: { p: Place; i: number; d: Destination }) {
  const left = i % 2 === 0;
  return (
    <motion.div initial={{ opacity: 0, x: left ? -40 : 40, scale: 0.95 }} whileInView={{ opacity: 1, x: 0, scale: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute w-[46%] ${left ? "left-0" : "right-0"}`} style={{ top: i * 220 + 20 }}>
      <Link to="/place/$id" params={{ id: p.id }} className="group block overflow-hidden rounded-3xl bg-card shadow-soft transition-shadow hover:shadow-lift">
        <Img src={p.image} alt={t(p.name)} gradient={d.gradient} className="h-24 w-full transition-transform duration-700 group-hover:scale-105 sm:h-32" />
        <div className="p-3">
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{t("Stop")} {i + 1}{p.rating > 0 && <span className="ml-auto flex items-center gap-0.5 font-semibold text-foreground"><Star className="h-3 w-3 fill-sun text-sun" />{p.rating}</span>}</p>
          <p className="line-clamp-1 font-semibold">{t(p.name)}</p>
          <p className="hidden line-clamp-1 text-xs text-muted-foreground sm:block">{t(p.tip)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
