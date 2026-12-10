import { Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
export function SkyMateMark({
  className
}: {
  className?: string;
}) {
  return <span className={cn("relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-teal text-on-image shadow-soft", className)} aria-hidden="true">
      <span className="absolute -bottom-3 -left-2 h-7 w-7 rounded-full bg-sun/80" />
      <Plane className="relative h-5 w-5 -rotate-12" strokeWidth={2.2} />
    </span>;
}
export function SkyMateLogo({
  className,
  compact = false,
  dense = false
}: {
  className?: string;
  compact?: boolean;
  dense?: boolean;
}) {
  return <span dir="ltr" className={cn("flex items-center", dense ? "gap-2" : "gap-3", className)}>
      <SkyMateMark className={dense ? "h-9 w-9 rounded-xl" : undefined} />
      {!compact && <span className="leading-none">
          <span className={cn("block font-display font-semibold tracking-[-0.03em]", dense ? "text-xl" : "text-2xl")}>{t("SkyMate")}</span>
          {!dense && <span className="mt-1 block font-sans text-[9px] font-bold uppercase tracking-[0.2em] opacity-65">{t("Your next chapter")}</span>}
        </span>}
    </span>;
}