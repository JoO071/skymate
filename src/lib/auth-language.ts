import { useApp, actions } from "./store";

export type AuthLanguage = "en" | "ar";
export function normalizeAuthLanguage(value: unknown): AuthLanguage { return value === "ar" ? "ar" : "en"; }

export function useAuthLanguage() {
  const language = useApp((s) => normalizeAuthLanguage(s.authLanguage));
  const text = (english: string, arabic: string) => language === "ar" ? arabic : english;
  return { language, text, setLanguage: (value: AuthLanguage) => actions.update({ authLanguage: value }) };
}

const ARABIC_ERRORS: Record<string, string> = {
  "Enter a valid email address.": "أدخل بريدًا إلكترونيًا صحيحًا.",
  "Enter your password.": "أدخل كلمة المرور.",
  "Enter your full name.": "أدخل اسمك الكامل.",
  "Use at least 12 characters.": "استخدم 12 حرفًا على الأقل.",
  "Passwords do not match.": "كلمتا المرور غير متطابقتين.",
  "Accept the Terms and Privacy Policy to continue.": "وافق على الشروط وسياسة الخصوصية للمتابعة.",
  "Invalid login credentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "Email not confirmed": "يرجى تأكيد بريدك الإلكتروني أولًا.",
  "User already registered": "هذا البريد الإلكتروني مسجل بالفعل.",
};
export function authErrorText(error: string | undefined, language: AuthLanguage) {
  return error && language === "ar" ? ARABIC_ERRORS[error] ?? "تعذر إكمال الطلب. حاول مرة أخرى." : error;
}