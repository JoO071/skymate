import { useLanguage, LANGUAGES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Arabic / English switch, shown inside the floating all-sections menu. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div role="group" aria-label="Language / اللغة" dir="ltr" className={cn("flex items-center gap-1 rounded-full border bg-card p-1", className)}>
      {LANGUAGES.map((option) => (
        <button
          key={option.code}
          type="button"
          onClick={() => setLanguage(option.code)}
          aria-pressed={language === option.code}
          lang={option.code}
          className={cn(
            "flex h-9 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors",
            language === option.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
          )}
        >
          <span aria-hidden className="text-base leading-none">{option.flag === "SA" ? "🇸🇦" : "🇺🇸"}</span>
          {option.native}
        </button>
      ))}
    </div>
  );
}
