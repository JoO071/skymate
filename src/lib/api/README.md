# API layer

Every call the app makes to the SkyMate API lives in this folder, one module per area,
behind a small typed function. Screens go through `src/api/client.ts`, which picks between
the API and the on-device copy so the app keeps working when the API is unreachable.

## Where it points

`config.ts` builds the base URL: `VITE_API_BASE_URL` (see `.env.example`), empty by default.
Empty means the app calls `/api/v1/...` on its own origin, and the Vite dev server proxies
that to `http://localhost:5210` (the `http` launch profile of `Backend/SkyMate.API`).
A backend on another host needs `Cors:AllowedOrigins` set in its appsettings.

Every controller is under `/api/v1`. Requests send `Authorization: Bearer <jwt>` once a
session exists; the token is kept in `localStorage` under `skymate:token`.

## Wired

| Area | Module | Endpoints |
| --- | --- | --- |
| Accounts | `auth.ts` | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Assistant chat | `assistant.ts` | `GET/POST /conversations`, `GET /conversations/{id}`, `GET /conversations/{id}/messages`, `POST /conversations/{id}/messages`, `DELETE /conversations/{id}` |
| Trips (read only) | `trips.ts` | `GET /trips`, `GET /trips/{id}` |
| Weather | `weather.ts` | Open-Meteo, no key, not the team's API |
| Exchange rates | `rates.ts` | open.er-api.com, no key, not the team's API |

`assistant.ts` reaches the Gemini-backed answer endpoint, so `POST /conversations/{id}/messages`
is rate limited by the API (10 messages a minute) and accepts up to 1000 characters.

## Not in the API yet

The app keeps these on the device and says so on the page:

- Google sign-in, the emailed 6-digit code, and password reset. Only email + password exists.
  On the server, sign-up skips the code step and the page says reset is unavailable.
- Community spots: list, submit, approve, reject. `src/api/client.ts` keeps them in `localStorage`.
- Translation. The phrasebook answers on the device.
- Creating or editing trips, and any per-day plan. The API reads trips only, with no place ids.
- A logout/revoke endpoint. Signing out drops the token locally.

## Rules

Nothing here holds a key or a secret. Keep one function per endpoint, keep the return types
stable, and let callers decide what to show when `ApiError.offline` is true.
