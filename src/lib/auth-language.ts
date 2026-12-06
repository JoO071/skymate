import { useApp, actions } from "./store";
import { arabic, translate, type Language } from "./translations";

export type AuthLanguage = Language;
export function normalizeAuthLanguage(value: unknown): AuthLanguage { return value === "ar" ? "ar" : "en"; }

/** Reads the saved language and returns `text(english)`, which looks the Arabic up in translations.ts. */
export function useAuthLanguage() {
  const language = useApp((s) => normalizeAuthLanguage(s.authLanguage));
  const text = (english: string) => translate(english, language);
  return { language, text, setLanguage: (value: AuthLanguage) => actions.update({ authLanguage: value }) };
}

const UNKNOWN_ERROR = "تعذر إكمال الطلب. حاول مرة أخرى.";
export function authErrorText(error: string | undefined, language: AuthLanguage) {
  if (!error || language !== "ar") return error;
  return arabic[error] ?? UNKNOWN_ERROR;
}
