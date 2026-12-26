import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useInView, useReducedMotion, animate, AnimatePresence } from "framer-motion";
import { Heart, MapPin, Star, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES, countryName, destinationById, type Destination, type Place } from "@/lib/data";
import { actions, useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { imageSrcSet } from "@/lib/image-sizes";
import { t } from "@/lib/i18n";

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } } };

export function Img({ src, alt, gradient, className, eager = false }: { src: string; alt: string; gradient?: string | undefined; className?: string; eager?: boolean }) {
  const [status, setStatus] = useState<{ src: string; value: "loading" | "ok" | "error" }>({ src, value: "loading" });
  const state = status.src === src ? status.value : "loading";
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) setStatus({ src, value: image.naturalWidth > 0 ? "ok" : "error" });
  }, [src]);
  // A place with no photo of its own simply has no picture: the card carries its text, with no
  // empty frame and no grey placeholder. Rendering nothing keeps that true in every layout.
  if (!src) return null;
  return (
    <div className={cn("relative overflow-hidden bg-hero", className)} style={gradient ? { backgroundImage: gradient } : undefined}>
      {src && state !== "error" && (
        <img key={src} ref={imageRef} src={src} srcSet={imageSrcSet(src)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" onLoad={() => setStatus({ src, value: "ok" })} onError={() => setStatus({ src, value: "error" })}
          className={cn("h-full w-full object-cover transition-[opacity,transform,filter] duration-500 ease-out motion-reduce:transition-none", state === "ok" ? "scale-100 opacity-100 blur-0" : "scale-[1.03] opacity-0 blur-sm")} />
      )}
      {src && state === "loading" && <div className="absolute inset-0 animate-pulse bg-linear-to-br from-secondary via-muted to-secondary" aria-hidden />}
      {(!src || state === "error") && <div role="img" aria-label={`${alt} — photo unavailable`} className="absolute inset-0 grid place-items-center bg-secondary text-secondary-foreground"><MapPin className="h-10 w-10 opacity-50" aria-hidden /></div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}

export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) { el.textContent = value.toLocaleString(); return; }
    const c = animate(0, value, { duration: 1.1, ease: "easeOut", onUpdate: (v) => { el.textContent = Math.round(v).toLocaleString(); } });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref} className={className}>{value}</span>;
}

export function SaveButton({ placeId, className }: { placeId: string; className?: string }) {
  const saved = useApp((s) => s.saved.includes(placeId));
  return (
    <Button variant="ghost" size="icon" type="button" aria-pressed={saved}
      aria-label={saved ? t("Remove from bucket list") : t("Add to bucket list")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleSaved(placeId); }}
      className={cn("grid h-10 w-10 place-items-center rounded-full bg-card/90 text-foreground shadow-soft backdrop-blur transition-colors hover:text-sun", className)}>
      <Heart className={cn("h-5 w-5", saved && "fill-sun text-sun")} />
    </Button>
  );
}

export function DestinationCard({ d, tall }: { d: Destination; tall?: boolean }) {
  return (
    <motion.div variants={rise} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} className="relative h-full">
      <Link to="/destination/$id" params={{ id: d.id }} className="group relative flex h-full flex-col overflow-hidden rounded-lg bg-card shadow-soft hover:shadow-lift">
        <Img src={d.image} alt={`${d.name}, ${d.region}`} gradient={d.gradient} className={cn("w-full transition-transform duration-700 group-hover:scale-[1.03]", tall ? "aspect-[3/4]" : "aspect-[4/3]")} />
        <div className="flex flex-1 flex-col p-4 text-card-foreground">
          <p className="mb-1 text-xs font-medium text-muted-foreground">{t("Destination ·")} {t(countryName(d.country))} · {t(d.region)}</p>
          <h3 className="break-words text-xl font-semibold sm:text-2xl">{t(d.name)}</h3>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">{t(d.tagline)}</p>
        </div>
      </Link>
      <SaveButton placeId={d.id} className="absolute right-3 top-3" />
    </motion.div>
  );
}

export function PlaceCard({ p }: { p: Place }) {
  const visited = useApp((s) => Boolean(s.visits[p.id]));
  const d = destinationById(p.destinationId);
  return (
    <motion.div variants={rise} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} className={p.image ? "relative h-full" : "relative self-start"}>
      <Link to="/place/$id" params={{ id: p.id }} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-soft hover:shadow-lift">
        <Img src={p.image} alt={p.name} gradient={d?.gradient} className="aspect-[4/3] w-full" />
        <div className={p.image ? "flex flex-1 flex-col p-4" : "flex flex-1 flex-col px-4 pb-4 pt-14"}>
          <p className="mb-2 text-xs font-semibold text-primary">{t(CATEGORIES.find((category) => category.id === p.category)?.label ?? "Place")}</p>
          <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" aria-hidden />{d ? t(d.name) : ""}
            {p.rating > 0 && <span className="ml-auto flex items-center gap-1 font-semibold text-foreground"><Star className="h-3.5 w-3.5 fill-sun text-sun" aria-hidden />{p.rating}</span>}
          </div>
          <h3 className="font-sans text-base font-semibold text-foreground">{t(p.name)}</h3>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">{t(p.description)}</p>
        </div>
      </Link>
      <SaveButton placeId={p.id} className="absolute right-3 top-3" />
      {visited && <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Check className="h-3 w-3" />{t("Visited")}</span>}
    </motion.div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card/60 px-6 py-12 text-center">
      <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-secondary text-secondary-foreground">{icon}</div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === t("Escape") && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div role="dialog" aria-label={title} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={(_, i) => i.offset.y > 100 && onClose()}
          className="absolute inset-x-2 bottom-2 z-[500] mx-auto max-w-lg rounded-3xl bg-card p-4 shadow-lift sm:inset-x-4 sm:bottom-4">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden />
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("Close")} className="absolute right-3 top-3 h-10 w-10"><X className="h-5 w-5" /></Button>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
