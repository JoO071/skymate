import { useApp, actions } from "./store";
import { translate, type Language } from "./translations";

/** The two languages the interface speaks, in the order the switch shows them. */
export const LANGUAGES: { code: Language; native: string; flag: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", native: "English", flag: "US", dir: "ltr" },
  { code: "ar", native: "العربية", flag: "SA", dir: "rtl" },
];

export function normalizeLanguage(value: unknown): Language {
  return value === "ar" ? "ar" : "en";
}

export function useLanguage() {
  const language = useApp((s) => normalizeLanguage(s.authLanguage));
  return {
    language,
    dir: language === "ar" ? ("rtl" as const) : ("ltr" as const),
    setLanguage: (value: Language) => actions.update({ authLanguage: value }),
  };
}

/** `text("Home")` returns the Arabic entry from translations.ts when the app is in Arabic. */
export function useText() {
  const { language } = useLanguage();
  return (english: string) => translate(english, language);
}
