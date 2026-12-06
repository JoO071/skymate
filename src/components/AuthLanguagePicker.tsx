import { Button } from "@/components/ui/button";
import { type AuthLanguage } from "@/lib/auth-language";
import { t } from "@/lib/i18n";
export function AuthLanguagePicker({
  language,
  onChange
}: {
  language: AuthLanguage;
  onChange: (language: AuthLanguage) => void;
}) {
  return <div role="group" aria-label="Language / اللغة" className="flex shrink-0 gap-1 rounded-full border bg-card p-1" dir="ltr">
    <Button type="button" size="sm" variant={language === "en" ? "secondary" : "ghost"} aria-pressed={language === "en"} lang="en" onClick={() => onChange("en")}>{t("English")}</Button>
    <Button type="button" size="sm" variant={language === "ar" ? "secondary" : "ghost"} aria-pressed={language === "ar"} lang="ar" onClick={() => onChange("ar")}>العربية</Button>
  </div>;
}