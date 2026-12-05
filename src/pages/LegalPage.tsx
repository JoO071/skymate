import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "../i18n";

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { m } = useI18n();
  const sections = kind === "privacy" ? m.legal.privacySections : m.legal.termsSections;
  const title = kind === "privacy" ? m.legal.privacyTitle : m.legal.termsTitle;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal">
          <ArrowLeft className="h-4 w-4 rtl-flip" /> {m.legal.back}
        </Link>
        <p className="text-xs text-muted-foreground">{m.legal.updated}</p>
      </div>
      <article className="space-y-6 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
