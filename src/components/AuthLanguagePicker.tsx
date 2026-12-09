import { Button } from "@/components/ui/button";
import { type AuthLanguage } from "@/lib/auth-language";
import { t } from "@/lib/i18n";
export function AuthLanguagePicker({
  language,
  onChange,
  hrefs
}: {
  language: AuthLanguage;
  onChange: (language: AuthLanguage) => void;
  /** Plain links that carry the choice in the URL. Use these where a tap can arrive before React has hydrated. */
  hrefs?: { en: string; ar: string };
}) {
  const pill = (active: boolean) => `inline-flex h-9 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors ${active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`;
  if (hrefs) {
    return <div role="group" aria-label="Language / اللغة" className="flex shrink-0 gap-1 rounded-full border bg-card p-1" dir="ltr">
      <a href={hrefs.en} aria-current={language === "en" ? "true" : undefined} lang="en" className={pill(language === "en")}>{t("English")}</a>
      <a href={hrefs.ar} aria-current={language === "ar" ? "true" : undefined} lang="ar" className={pill(language === "ar")}>العربية</a>
    </div>;
  }
  return <div role="group" aria-label="Language / اللغة" className="flex shrink-0 gap-1 rounded-full border bg-card p-1" dir="ltr">
    <Button type="button" size="sm" variant={language === "en" ? "secondary" : "ghost"} aria-pressed={language === "en"} lang="en" onClick={() => onChange("en")}>{t("English")}</Button>
    <Button type="button" size="sm" variant={language === "ar" ? "secondary" : "ghost"} aria-pressed={language === "ar"} lang="ar" onClick={() => onChange("ar")}>العربية</Button>
  </div>;
}