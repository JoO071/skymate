import { API_BASE_URL, API_PREFIX, API_TIMEOUT_MS, PROBE_TTL_MS } from "./config";

const TOKEN_KEY = "skymate:token";

/** The bearer token of the signed-in account, or null when nobody is signed in. */
export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage may be full or blocked */
  }
}

/** A failed call. `offline` means the request never got an answer, so screens may fall back. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly offline: boolean;

  constructor(message: string, options: { status?: number; code?: string; offline?: boolean } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.code = options.code ?? "";
    this.offline = options.offline ?? false;
  }
}

interface ProblemBody {
  title?: string;
  detail?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

function messageFrom(status: number, body: ProblemBody | null): string {
  const firstFieldError = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
  return firstFieldError ?? body?.title ?? body?.detail ?? `The server answered ${status}.`;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
}

/** One typed call to the SkyMate API. Throws ApiError; never returns a failed response. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, timeoutMs = API_TIMEOUT_MS } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const token = getToken();
  try {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;
    // A static host rewrites unknown paths to index.html, so a missing API answers 200 with HTML.
    // Treat anything that is not JSON as "no API here", so the app falls back to the device copy.
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      throw new ApiError("The SkyMate API did not answer.", { status: response.status, offline: true });
    }
    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!response.ok) {
      const problem = (parsed as ProblemBody | null) ?? null;
      throw new ApiError(messageFrom(response.status, problem), { status: response.status, code: problem?.code ?? "" });
    }
    if (parsed === null) throw new ApiError("The SkyMate API sent an empty answer.", { status: response.status, offline: true });
    return parsed as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("The SkyMate API did not answer.", { offline: true });
  } finally {
    window.clearTimeout(timer);
  }
}

let probe: { at: number; reachable: boolean } | null = null;

/** True when the API answers at all (401 counts: the server is up). Cached for a short while. */
export async function apiReachable(): Promise<boolean> {
  if (probe && Date.now() - probe.at < PROBE_TTL_MS) return probe.reachable;
  let reachable = false;
  try {
    await request("/auth/me", { timeoutMs: 3000 });
    reachable = true;
  } catch (error) {
    reachable = error instanceof ApiError && !error.offline;
  }
  probe = { at: Date.now(), reachable };
  return reachable;
}

/** Drop the cached reachability answer, so the next check asks the server again. */
export function forgetProbe() {
  probe = null;
}
