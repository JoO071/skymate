# API seam

Every network call the app makes lives in this folder, one module per provider, behind a
small typed function. Screens import these functions and never call `fetch` themselves.

When the team's backend is ready, this is the only folder that has to change:

- `weather.ts` / `rates.ts` point at public endpoints today. Swap the base URL for the
  backend route and keep the return types the same.
- Add `trips.ts`, `accounts.ts`, `assistant.ts` next to them for backend-only features
  (real accounts, saved trips in the cloud, web-search answers) and export them from
  `index.ts`. The pages already have loading and error states for a missing answer.

Nothing here holds a key or a secret. There is no backend call in this build: the app is
frontend only, and everything except weather and exchange rates works offline from local data.
