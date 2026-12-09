import { useLocation } from "@tanstack/react-router";
import { useLanguage, LANGUAGES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Arabic / English switch, shown inside the floating all-sections menu. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { language } = useLanguage();
  const { pathname, searchStr } = useLocation();
  // Plain links, so the choice survives a tap that lands before React has hydrated: the shell reads
  // ?lang from the URL and applies it on arrival.
  const hrefFor = (code: "en" | "ar") => {
    const params = new URLSearchParams(searchStr ?? "");
    params.set("lang", code);
    return `${pathname}?${params.toString()}`;
  };
  return (
    <div role="group" aria-label="Language / اللغة" dir="ltr" className={cn("flex items-center gap-1 rounded-full border bg-card p-1", className)}>
      {LANGUAGES.map((option) => (
        <a
          key={option.code}
          href={hrefFor(option.code)}
          aria-current={language === option.code ? "true" : undefined}
          lang={option.code}
          className={cn(
            "flex h-9 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors",
            language === option.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
          )}
        >
          <span aria-hidden className="text-base leading-none">{option.flag === "SA" ? "🇸🇦" : "🇺🇸"}</span>
          {option.native}
        </a>
      ))}
    </div>
  );
}
