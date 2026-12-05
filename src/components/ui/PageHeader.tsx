import type { ReactNode } from "react";

/** Eyebrow + serif title, with room for a control on the end side. Every page opens with this. */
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
