import type { ReactNode } from "react";
import { useI18n } from "../../i18n";
import { cn } from "../../lib/cn";

/** Eyebrow + serif title, with room for a control on the end side. Every page opens with this. */
export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  const { lang } = useI18n();
  // Arabic script has tall ascenders and no uppercase, so it gets normal tracking and a taller line box.
  const rtl = lang === "ar";
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className={cn("mb-1 text-xs font-semibold text-teal", rtl ? "pt-1 leading-5 tracking-normal" : "uppercase leading-4 tracking-[0.18em]")}>
            {eyebrow}
          </p>
        )}
        <h1 className={cn("text-3xl font-semibold text-foreground sm:text-4xl", rtl ? "leading-[1.45]" : "leading-tight")}>{title}</h1>
      </div>
      {children}
    </header>
  );
}
