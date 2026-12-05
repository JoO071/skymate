/**
 * Where the SkyMate API lives.
 *
 * Empty by default, so the app calls `/api/v1/...` on its own origin: the Vite dev server
 * proxies that to the .NET API (see vite.config.ts) and a reverse proxy does the same in
 * production. Set VITE_API_BASE_URL to point at a backend on another host; that backend
 * then has to list this site in `Cors:AllowedOrigins` in its appsettings.
 */
export const API_BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/+$/, "");

/** The versioned prefix every controller uses. */
export const API_PREFIX = "/api/v1";

/** How long one call may take before the app treats the API as unreachable. */
export const API_TIMEOUT_MS = 8000;

/** How long a reachability check is trusted before probing again. */
export const PROBE_TTL_MS = 30_000;
