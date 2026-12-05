/**
 * The app's account and content layer.
 *
 * Every screen calls these functions. Each one uses the SkyMate API when it answers and
 * falls back to the copy kept on this device when it does not, so the app still works
 * offline. Endpoints and types live in `src/lib/api/`; the contract is in its README.
 */
import { actions } from "../store/appStore";
import { ApiError, apiReachable } from "../lib/api/http";
import { loginWithPassword, registerAccount, signOut, type AuthUser } from "../lib/api/auth";

/* ---------- Types ---------- */

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface CommunitySpot {
  id: string;
  name: string;
  where: string;
  text: string;
  author: string;
  status: "pending" | "approved";
}

/** Which account store this device is talking to right now. */
export type AuthMode = "server" | "device";

/** "server" when the API answers, "device" when it does not. Cached for a few seconds. */
export async function authMode(): Promise<AuthMode> {
  return (await apiReachable()) ? "server" : "device";
}

/* ---------- On-device storage ---------- */

const USER_KEY = "skymate:user";
const SPOTS_KEY = "skymate:community";

const seedSpots: CommunitySpot[] = [
  { id: "s1", name: "Sunrise ghat", where: "Varanasi", text: "Take a boat at 5:30 for quiet light on the river.", author: "Mona", status: "approved" },
  { id: "s2", name: "Tea stall behind the fort", where: "Jaipur", text: "Best masala chai in town, cash only.", author: "Karim", status: "approved" },
];

/** Arabic text for the two seeded spots (user-submitted spots stay as written). */
export const seedSpotsAr: Record<string, Pick<CommunitySpot, "name" | "where" | "text" | "author">> = {
  s1: { name: "غاط الشروق", where: "فاراناسي", text: "اركب قارباً عند 5:30 لتستمتع بضوء هادئ على النهر.", author: "منى" },
  s2: { name: "كشك الشاي خلف الحصن", where: "جايبور", text: "أفضل شاي ماسالا في المدينة، الدفع نقداً فقط.", author: "كريم" },
};

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => window.localStorage.setItem(key, JSON.stringify(value));

/* ---------- Auth ---------- */

export function getCurrentUser(): User | null {
  return read<User | null>(USER_KEY, null);
}

/** Lets React re-render when the signed-in user changes (used by hooks/useAuth). */
export const AUTH_EVENT = "auth-changed";
export const getStoredUserRaw = () => window.localStorage.getItem(USER_KEY);
const emitAuthChange = () => window.dispatchEvent(new Event(AUTH_EVENT));

/** The API profile mapped onto the shape the screens use. */
const toUser = (user: AuthUser): User => ({
  id: String(user.id),
  name: `${user.firstName} ${user.lastName}`.trim(),
  email: user.email,
});

function storeUser(user: User) {
  const previous = getCurrentUser();
  if (previous && previous.email !== user.email) actions.resetUserData(); // a different person on this device
  write(USER_KEY, user);
  actions.update({ name: user.name });
  emitAuthChange();
}

export async function login(input: { email: string; password: string }): Promise<User> {
  const email = input.email.trim();
  try {
    const session = await loginWithPassword(email, input.password);
    const user = toUser(session.user);
    storeUser(user);
    return user;
  } catch (error) {
    if (!(error instanceof ApiError) || !error.offline) throw error; // a real rejection: show it
  }
  // The API is unreachable: keep the on-device account working.
  const existing = getCurrentUser();
  const user: User = {
    id: existing?.id ?? crypto.randomUUID(),
    name: existing?.email === email ? existing.name : email.split("@")[0],
    email,
  };
  if (existing && existing.email !== email) actions.resetUserData();
  write(USER_KEY, user);
  actions.update({ name: user.name });
  emitAuthChange();
  return user;
}

export async function register(input: { name: string; email: string; password: string }): Promise<User> {
  const name = input.name.trim();
  const [firstName, ...rest] = name.split(/\s+/);
  const email = input.email.trim();
  try {
    const session = await registerAccount({
      firstName: firstName || "Traveller",
      lastName: rest.join(" ") || firstName || "Traveller",
      email,
      password: input.password,
      confirmPassword: input.password,
    });
    const user = toUser(session.user);
    actions.resetUserData(); // a new account starts with zero saved places, trips and memories
    storeUser(user);
    return user;
  } catch (error) {
    if (!(error instanceof ApiError) || !error.offline) throw error;
  }
  const user: User = { id: crypto.randomUUID(), name, email };
  write(USER_KEY, user);
  actions.resetUserData();
  actions.update({ name: user.name });
  emitAuthChange();
  return user;
}

export async function logout(): Promise<void> {
  signOut();
  window.localStorage.removeItem(USER_KEY);
  emitAuthChange();
}

/** Google sign-in is not in the API yet: this is the on-device demo account. */
export async function loginWithGoogle(): Promise<User> {
  if ((await authMode()) === "server") {
    throw new ApiError("Google sign-in is not available on the server yet.", { status: 501, code: "not_available" });
  }
  await new Promise((r) => setTimeout(r, 500));
  const user: User = { id: crypto.randomUUID(), name: "Google User", email: "user@gmail.com" };
  write(USER_KEY, user);
  actions.update({ name: user.name });
  emitAuthChange();
  return user;
}

/* The email-code and password-reset steps have no endpoint in the API yet, so they run on
   this device only. AuthPage skips them when the server is answering. */

export async function sendVerificationCode(_email: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 500));
}

/** Any 6-digit code passes while this runs on the device. */
export async function verifyCode(_email: string, code: string): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 400));
  return /^\d{6}$/.test(code);
}

export async function requestPasswordReset(_email: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 500));
}

export async function resetPassword(_input: { email: string; code: string; password: string }): Promise<void> {
  await new Promise((r) => setTimeout(r, 400));
}

/* ---------- Community ---------- */

/* No community endpoint exists in the API yet, so spots stay on this device. */

export async function listCommunitySpots(): Promise<CommunitySpot[]> {
  return read<CommunitySpot[]>(SPOTS_KEY, seedSpots);
}

export async function submitCommunitySpot(input: Pick<CommunitySpot, "name" | "where" | "text">): Promise<CommunitySpot> {
  const spot: CommunitySpot = { ...input, id: crypto.randomUUID(), author: getCurrentUser()?.name ?? "You", status: "pending" };
  write(SPOTS_KEY, [spot, ...read<CommunitySpot[]>(SPOTS_KEY, seedSpots)]);
  return spot;
}

/** On-device moderation: mark a pending spot approved. */
export async function approveCommunitySpot(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 200));
  write(SPOTS_KEY, read<CommunitySpot[]>(SPOTS_KEY, seedSpots).map((s) => (s.id === id ? { ...s, status: "approved" as const } : s)));
}

/** On-device moderation: reject a pending spot (removes it from the list). */
export async function rejectCommunitySpot(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 200));
  write(SPOTS_KEY, read<CommunitySpot[]>(SPOTS_KEY, seedSpots).filter((s) => s.id !== id));
}

/* ---------- Translation ---------- */

/** No translation endpoint exists in the API yet: the phrasebook answers on this device. */
export async function translate(text: string, to: string): Promise<string> {
  return `[${to}] ${text}`;
}
