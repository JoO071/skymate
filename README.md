# Skymate (Travel Explorer) - frontend

React + TypeScript + Vite + Tailwind CSS v4. Frontend only: there is no backend in this repo.
All data that would come from a server is mock data, and every server call goes through one file: `src/api/client.ts`.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Features

- Pages: onboarding, home, explore, regions, destination, place, trips (list, new, detail), map, my travels (journal), translator, food, notifications, profile, account (sign in / register), community.
- Language switch: English (US flag) and Arabic (Saudi flag), with right-to-left layout for Arabic. The choice is saved on the device.
- After sign in or register, the home page greets the user by name ("Welcome, Yousef" / "مرحبا يوسف").
- Mobile first: bottom navigation on phones, sidebar on desktop, works on tablet and PC.
- Dark theme, and data (saved places, trips, journal) kept in localStorage.

## Folder structure

```
src/
  api/          client.ts - the only place that talks to a backend (mock now)
  components/
    layout/     AppShell, language switch, navigation items
    ui/         Button, fields, cards, photo, flag, stars
  data/         mock content (JSON) + types + phrasebook
  hooks/        useAuth
  i18n/         en.ts, ar.ts, provider (language + direction)
  lib/          small helpers (class names, trip maths)
  pages/        one file per route
  store/        appStore.ts - app state saved in localStorage
  styles/       index.css - design tokens and Tailwind setup
```

## Connecting your backend

The web app now talks to `Backend/SkyMate.API` (the .NET API in this repo). The calls live in
`src/lib/api/`, one module per area, and `src/api/client.ts` decides between the API and the
copy saved on the device, so the app keeps working when the API is unreachable.

Where it points: `VITE_API_BASE_URL` (see `.env.example`). Empty means `/api/v1` on the same
origin, which the Vite dev server proxies to `http://localhost:5210` (the API's `http` launch
profile). A backend on another host needs `Cors:AllowedOrigins` set in its appsettings.

Wired today:

| Area | Endpoints |
| --- | --- |
| Accounts | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` |
| Assistant chat | `GET/POST /api/v1/conversations`, `GET /api/v1/conversations/{id}`, `GET/POST /api/v1/conversations/{id}/messages`, `DELETE /api/v1/conversations/{id}` |
| Trips (read only) | `GET /api/v1/trips`, `GET /api/v1/trips/{id}` |

Still on the device because the API has no endpoint for them: Google sign-in, the emailed
6-digit code, password reset, community spots, translation, and creating or editing trips.
`src/lib/api/README.md` keeps the list with what each missing endpoint would need.

Saved places, journal entries and trip day plans still live in `src/store/appStore.ts`
(localStorage), since the API has no endpoint for them yet.

## Adding the files to an existing repo

Do not delete the old repo. Copy this project's files in on a new branch, review, then merge. See the steps in the chat message that came with this repo.
