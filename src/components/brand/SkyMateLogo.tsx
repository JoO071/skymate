import { Plane } from "lucide-react";
import { useI18n } from "../../i18n";
import { cn } from "../../lib/cn";

/** The square brand mark: a plane on teal with a sun resting in the corner. */
export function SkyMateMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-teal text-on-image shadow-soft", className)}
      aria-hidden="true"
    >
      <span className="absolute -bottom-3 -left-2 h-7 w-7 rounded-full bg-sun/80" />
      <Plane className="relative h-5 w-5 -rotate-12 rtl-flip" strokeWidth={2.2} />
    </span>
  );
}

/** Mark plus the name and the tagline under it. `compact` leaves the mark on its own. */
export function SkyMateLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { m } = useI18n();
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <SkyMateMark />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-2xl font-semibold tracking-[-0.03em]">{m.appName}</span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] opacity-65">{m.shell.tagline}</span>
        </span>
      )}
    </span>
  );
}
