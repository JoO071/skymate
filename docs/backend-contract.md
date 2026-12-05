# Backend contract for the rest of the wiring

The web app talks to `Backend/SkyMate.API` today for accounts, the assistant chat and reading
trips. Everything below is still missing on the API, so the app keeps that feature on the device
and says so on the page. Each entry gives the endpoint the frontend is ready to call, the exact
shape it expects, and the file that will call it.

Conventions already in place in the API and expected here: `/api/v1` prefix, camelCase JSON,
enums serialised as their names (`"User"`, `"Balanced"`), errors as `ProblemDetails`
(`{ title, status, errors }`), `Authorization: Bearer <jwt>` on anything that needs a user, and
roles `User` / `Admin`.

## 1. Emailed 6-digit code

The register flow asks for a code before creating the account. The API creates the account
straight away, so today the web app skips this step when the server answers.

```
POST /api/v1/auth/send-code      { "email": "a@b.com" }                  -> 204
POST /api/v1/auth/verify-code    { "email": "a@b.com", "code": "123456" } -> { "ok": true } | 400
```

Wires into: `sendVerificationCode` and `verifyCode` in `src/api/client.ts`, used by
`src/pages/AuthPage.tsx` (steps `register` and `verify`).

## 2. Password reset

```
POST /api/v1/auth/forgot-password  { "email": "a@b.com" }                              -> 204
POST /api/v1/auth/reset-password   { "email": "a@b.com", "code": "123456", "password": "..." } -> 204
```

Wires into: `requestPasswordReset` and `resetPassword` in `src/api/client.ts` (steps `forgot`
and `reset` on the auth page). Until it exists, the page tells the user reset is unavailable on
the server.

## 3. Google sign-in

```
POST /api/v1/auth/google   { "idToken": "<google id token>" }  -> LoginResponse
```

`LoginResponse` is the existing one: `{ accessToken, tokenType, expiresAtUtc, expiresInSeconds, user }`.
Wires into: `loginWithGoogle` in `src/api/client.ts`; the button is hidden while the API answers,
because a click could only fail.

## 4. Sign out / token revoke

```
POST /api/v1/auth/logout   (Bearer)  -> 204
```

Today signing out only drops the token in the browser. With a refresh token or a revocation
list, this is where the server invalidates it. Wires into: `logout` in `src/api/client.ts`.

## 5. Community spots

```
GET    /api/v1/community/spots                    -> [{ id, name, where, text, author, status }]   (status: "pending" | "approved")
POST   /api/v1/community/spots   { name, where, text }  -> 201 spot        (role User, author = signed-in user)
POST   /api/v1/community/spots/{id}/approve       -> 204                    (role Admin)
DELETE /api/v1/community/spots/{id}               -> 204                    (role Admin)
```

The frontend uses string ids today; if the API returns numbers, either stringify them in the
response or tell me and I map them. Wires into: `listCommunitySpots`, `submitCommunitySpot`,
`approveCommunitySpot`, `rejectCommunitySpot` in `src/api/client.ts`, used by
`src/pages/CommunityPage.tsx` and `src/pages/AdminPage.tsx`.

## 6. Translation

```
POST /api/v1/translate   { "text": "hello", "to": "ar" }  -> { "text": "..." }
```

Wires into: `translate` in `src/api/client.ts`. The phrasebook keeps working offline regardless.

## 7. Trips: create, edit, delete, and the day plan

Reading trips exists (`GET /api/v1/trips`, `GET /api/v1/trips/{id}`). What is missing:

```
POST   /api/v1/trips        { destination, budget, currency, daysNumber, travellersCount, startDate, pace } -> 201 TripResponse
PUT    /api/v1/trips/{id}   same body                                                                      -> 200 TripResponse
DELETE /api/v1/trips/{id}                                                                                  -> 204
```

`TripResponse` as it is today, plus the plan. A trip in the app is a list of days, each holding
place ids, so the server needs either the catalog or a free-form plan:

```
GET  /api/v1/trips/{id}/days  -> { days: [ { "day": 1, "placeIds": ["kyoto-fushimi-inari"] } ] }
PUT  /api/v1/trips/{id}/days  { days: [ { "day": 1, "placeIds": [...] } ] }  -> 204
```

Place ids are the ones in `src/data` (the same catalog the web app ships). If the server would
rather store names, say so and I change the shape. Wires into a new `src/lib/api/trips.ts`
function set, used by `src/pages/TripsPage.tsx`, `TripNewPage.tsx` and `TripDetailPage.tsx`.
The "Trips saved on the server" block on My trips already reads the list endpoint.

## 8. Sync for saved places, visits, journal and the profile

The app keeps these in `localStorage` (`src/store/appStore.ts`). A single document per user is
enough for a first version:

```
GET   /api/v1/me/state   -> { saved, visits, journal, customPlaces, phrases }
PUT   /api/v1/me/state   same body -> 204
PATCH /api/v1/auth/me    { firstName, lastName } -> AuthUserResponse
```

Wires into a new `src/lib/api/profile.ts` and `src/store/appStore.ts` (load on sign-in, save on
change, last write wins). Field shapes are the interfaces at the top of `src/store/appStore.ts`.

## Deployment notes (backend side, not the frontend's)

- `Jwt:SigningKey` (32+ bytes) and `ConnectionStrings:DefaultConnection` are required; the API
  seeds roles at startup, so it needs a reachable database to boot.
- The assistant chat needs the Gemini key and `AssistantAi` settings; without them
  `POST /conversations/{id}/messages` fails and the web app falls back to the offline guide.
- `Cors:AllowedOrigins` is empty. A web app on another origin needs its origin listed there, or
  the frontend must be served from the same origin as the API. The dev server avoids this by
  proxying `/api` to `http://localhost:5210`.
- The frontend takes the API URL from `VITE_API_BASE_URL` (see `.env.example`).
