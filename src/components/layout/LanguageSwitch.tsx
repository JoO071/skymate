import { languages, useI18n } from "../../i18n";
import { Flag } from "../ui/Flag";
import { cn } from "../../lib/cn";

/**
 * Arabic (Saudi flag) / English (US flag) switch.
 * A pill slides under the active flag; it flips direction automatically in RTL.
 */
/** Languages we can finish properly come later; these are shown, not offered, so nothing half-translates. */
const comingSoon = [
  { label: "Español", flag: "ES" },
  { label: "Deutsch", flag: "DE" },
  { label: "Italiano", flag: "IT" },
];

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, m } = useI18n();
  const index = languages.findIndex((l) => l.code === lang);
  return (
    <div>
    <div
      role="group"
      aria-label={m.shell.language}
      className={cn(
        "relative grid grid-cols-2 rounded-full",
        compact ? "h-11 items-center bg-secondary p-1 text-secondary-foreground" : "bg-muted p-1",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute start-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]",
          compact ? "inset-y-1 bg-card shadow-soft" : "inset-y-1 bg-card shadow-soft",
          index === 1 && "translate-x-full rtl:-translate-x-full",
        )}
      />
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          aria-pressed={lang === l.code}
          aria-label={l.label}
          onClick={() => setLang(l.code)}
          className={cn(
            "relative z-10 flex items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-opacity",
            compact ? "h-9 w-9" : "h-9 w-11 sm:w-[6.5rem]",
            lang === l.code ? "opacity-100" : "opacity-60 hover:opacity-90",
          )}
        >
          <Flag code={l.flag} />
          {!compact && <span className="hidden sm:inline">{l.label}</span>}
        </button>
      ))}
    </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label={m.shell.comingSoon}>
        {comingSoon.map((language) => (
          <span
            key={language.label}
            aria-disabled="true"
            title={m.shell.comingSoon}
            className="flex h-9 items-center gap-2 rounded-full border border-dashed px-3 text-sm text-muted-foreground opacity-70"
          >
            <Flag code={language.flag} />
            {language.label}
            <span className="text-[10px] uppercase tracking-wide">{m.shell.comingSoon}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
