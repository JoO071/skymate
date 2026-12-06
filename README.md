# SkyMate

A responsive travel companion for the web: destination guides, trip itineraries with per-person budgets, a private photo journal, an interactive map, food lists, translation tools and the SkyMate AI travel assistant.

## Stack

- React 19 + TanStack Start (SSR) + TanStack Router and Query
- Tailwind CSS 4, Radix UI primitives, framer-motion, Leaflet
- Built for Vercel through Nitro (`vercel.json`)

## Run it

```sh
npm install --legacy-peer-deps
npm run dev      # http://localhost:8080
npm run build    # production build
npm test         # unit tests
```

## How it is put together

| Path | What lives there |
| --- | --- |
| `src/routes/` | Pages, one file per route. `assistant/` holds the SkyMate AI chat. |
| `src/components/` | Shared UI, including `AppShell` (navigation) and `SkyMateLogo`. |
| `src/lib/` | Data, store (on-device state), API calls and helpers. |
| `src/lib/translations.ts` | Every Arabic string, keyed by its English original. |
| `src/lib/skymate-actions.ts` | The one list of SkyMate API operations the browser may request. |
| `public/catalog/` | Destination and place photos. |
| `public/brand/` | Brand images. |
| `Backend/` | The team's .NET API project. Read-only from this app's side. |

## Where data lives

- Trips, saved places, visits, notes, journal photos and settings stay in the browser (`src/lib/store.ts`).
- Accounts, trips synced to the account, preferences and the AI assistant conversations go through the team API at `https://skymate-api.runasp.net/api/v1`. The session token is kept in an HttpOnly cookie and never reaches page JavaScript.

## The assistant

`/assistant` lists the signed-in user's conversations and `/assistant/:id` is one chat. Both call the team API (`/conversations`, `/conversations/{id}/messages`) through `src/lib/chat.ts`; no third-party AI or database service is involved.
