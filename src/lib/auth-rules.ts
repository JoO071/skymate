export type AuthMode = "in" | "up" | "forgot";

export interface AuthFields {
  mode: AuthMode;
  email: string;
  password: string;
  fullName?: string;
  confirmPassword?: string;
  acceptedTerms?: boolean;
}

export interface AuthErrors {
  email?: string;
  password?: string;
  fullName?: string;
  confirmPassword?: string;
  terms?: string;
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function passwordScore(password: string) {
  return [password.length >= 12, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
}

export function validateAuthForm(fields: AuthFields): AuthErrors {
  const errors: AuthErrors = {};
  if (!validEmail(fields.email)) errors.email = "Enter a valid email address.";
  if (fields.mode === "forgot") return errors;
  if (!fields.password) errors.password = "Enter your password.";
  if (fields.mode === "up") {
    if ((fields.fullName?.trim().length ?? 0) < 2) errors.fullName = "Enter your full name.";
    if (fields.password.length < 12) errors.password = "Use at least 12 characters.";
    if (fields.password !== fields.confirmPassword) errors.confirmPassword = "Passwords do not match.";
    if (!fields.acceptedTerms) errors.terms = "Accept the Terms and Privacy Policy to continue.";
  }
  return errors;
}

export function validatePasswordReset(password: string, confirmPassword: string): AuthErrors {
  const errors: AuthErrors = {};
  if (password.length < 12) errors.password = "Use at least 12 characters.";
  if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

const REMEMBER_KEY = "skymate:session-preference";
const TAB_KEY = "skymate:tab-session";

export function shouldEndTabSession(preference: string | null, tabActive: string | null) {
  return preference === "tab" && tabActive !== "active";
}

export function setSessionPreference(remember: boolean) {
  window.localStorage.setItem(REMEMBER_KEY, remember ? "persistent" : "tab");
  window.sessionStorage.setItem(TAB_KEY, "active");
}

export function clearSessionPreference() {
  window.localStorage.removeItem(REMEMBER_KEY);
  window.sessionStorage.removeItem(TAB_KEY);
}

export function enforceSessionPreference() {
  if (!shouldEndTabSession(window.localStorage.getItem(REMEMBER_KEY), window.sessionStorage.getItem(TAB_KEY))) return false;
  clearSessionPreference();
  return true;
}
