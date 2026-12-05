import { ApiError, getToken, request, setToken } from "./http";

/** The account profile the API returns. */
export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

/** What a successful sign-in returns: the JWT plus the profile. */
export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresAtUtc: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

/** POST /auth/login */
export async function loginWithPassword(email: string, password: string): Promise<AuthSession> {
  const session = await request<AuthSession>("/auth/login", { method: "POST", body: { email, password } });
  if (!session?.accessToken) {
    throw new ApiError("The server did not return a token.", { status: 0, offline: true });
  }
  setToken(session.accessToken);
  return session;
}

/** POST /auth/register, then POST /auth/login: registration returns the profile but no token. */
export async function registerAccount(input: RegisterInput): Promise<AuthSession> {
  await request<AuthUser>("/auth/register", { method: "POST", body: input });
  return loginWithPassword(input.email, input.password);
}

/** GET /auth/me for the stored token. Null when nobody is signed in. */
export async function currentUser(): Promise<AuthUser | null> {
  if (!getToken()) return null;
  return request<AuthUser>("/auth/me");
}

/** Signing out is local: the API has no revoke endpoint, so the token is simply dropped. */
export function signOut() {
  setToken(null);
}

export { getToken };
