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

/**
 * Some browsers refuse storage access outright (Safari with "Block All Cookies", private mode,
 * in-app browsers, a Chrome profile blocking site data). Touching localStorage there throws a
 * SecurityError, so every read and write goes through these guards: a browser that blocks storage
 * must still get the app, not a crash screen.
 */
function readStorage(kind: "local" | "session", key: string): string | null {
  try {
    return (kind === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(kind: "local" | "session", key: string, value: string | null) {
  try {
    const store = kind === "local" ? window.localStorage : window.sessionStorage;
    if (value === null) store.removeItem(key);
    else store.setItem(key, value);
  } catch {
    // Storage is unavailable; the preference simply does not persist on this device.
  }
}

export function shouldEndTabSession(preference: string | null, tabActive: string | null) {
  return preference === "tab" && tabActive !== "active";
}

export function setSessionPreference(remember: boolean) {
  writeStorage("local", REMEMBER_KEY, remember ? "persistent" : "tab");
  writeStorage("session", TAB_KEY, "active");
}

export function clearSessionPreference() {
  writeStorage("local", REMEMBER_KEY, null);
  writeStorage("session", TAB_KEY, null);
}

export function enforceSessionPreference() {
  const preference = readStorage("local", REMEMBER_KEY);
  const tabActive = readStorage("session", TAB_KEY);
  // Unreadable storage means "cannot tell", which must never sign anyone out.
  if (!shouldEndTabSession(preference, tabActive)) return false;
  clearSessionPreference();
  return true;
}
