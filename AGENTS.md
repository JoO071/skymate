<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- App state persists via `src/lib/store.ts` (localStorage + useSyncExternalStore) — one offline store, SSR-safe defaults.
- Photo blobs go to IndexedDB via `src/lib/photos.ts`; only keys live in app state (localStorage is too small).
- Translation goes through the `TranslationService` interface in `src/lib/translator.ts` so a server-backed version can replace the demo.
- Leaflet is imported dynamically inside `MapCanvas` behind ClientOnly because it touches `window` at import.
- Local analytics and achievements are derived from the offline store; never persist computed counters that can drift from visits, photos, food or trips.
- Journal entries retain backward-compatible single-photo keys while new entries use IndexedDB key arrays; all photo viewers release object URLs.
- Itinerary suggestions, discovery filters and seasonal guidance are pure local rules with tests; estimates are not live prices or weather.
- Personal places share the place-detail UI and map with guide places; resolve browser-only entries after hydration rather than in server loaders.
- Desktop rail visibility uses an accessible persistent header control, a fixed sliding rail and synchronized content spacing; content fills the remaining width without a fixed maximum so closing the rail expands the page; phone navigation is separate.
- The shared header account shortcut follows Cloud auth state and signs out through the existing client; external linked accounts remain independently managed.
- Floating quick access lives outside the animated page wrapper and reuses the shell navigation catalog for its all-sections sheet, so it stays fixed and links stay consistent.
- Guide catalog extends hand-written data with `src/lib/catalog.generated.ts` (converted from the Flutter app's mock data); regenerate rather than hand-edit so sources stay traceable.
- Uploaded public snapshots are converted by `scripts/import-skymate-catalog.py` into `catalog-source` and CDN image mappings; merge through the pure catalog importer without changing existing IDs, and never treat absent prices, ratings or seasons as known facts.
- Catalog photos render only from the explicit visual-review associations in `catalog-source/image-review.json`; regeneration applies that allowlist and never restores unverified stock fallbacks, because nearby places and similarly named dishes are not interchangeable subjects.
- External SkyMate accounts connect through server-only HttpOnly cookies and explicit separate login; never send Cloud tokens to that issuer or merge identities without verified mapping.
- Personal data stays in the offline store; only community spots, roles and the AI planner use Lovable Cloud, so the app still works signed out.
- Roles live in `user_roles` with `has_role()`; the first account becomes admin and a trigger forces non-admin spot writes back to pending.
- The AI planner runs in a protected server function and may only return place ids from the bundled catalog; the local planner remains the fallback.
- All AI calls go through `src/lib/ai.server.ts` (`@lovable.dev/ai-gateway` streamResponse with web_search) so planner and assistant share error handling.
- AI planner returns web-searched per-person costs per stop and per day (stay/food/transport) with sources; the local planner stays the signed-out fallback.
- Assistant chats are threads in `chat_threads`/`chat_messages` (owner-only RLS), one URL per thread at /assistant/$threadId; the server function verifies thread ownership before saving.
- Assistant UI uses a custom markdown chat rather than AI Elements to match the editorial style with minimal dependencies.
- Live weather (Open-Meteo) and exchange rates (open.er-api.com) are keyless and fetched in server functions returning typed fallbacks.
- Remote MCP uses OAuth client-claim verification and caller-scoped RLS clients; browser trip tools remain page-local so offline personal data is never moved to Cloud for integrations.
- Auth return paths are canonical same-origin paths preserved through password, signup and social login so OAuth consent requests survive authentication.
- Signup and password reset require 12-character passwords; the remembered-session preference uses localStorage plus a tab marker so tab-only sessions end after the browser tab closes.
- Authentication language is scoped to account and recovery pages and persisted through the offline store; translate presentation and validation errors without changing account rules or providers.
- Phrasebook records share the offline store. Online translation calls keyless Google gtx from the browser like the Flutter app (Google blocks it server-side), falling back to the protected server AI, then local phrases.
- Personal place edits preserve stable IDs and linked visits; deletion removes linked local records and photo bytes after explicit confirmation, preventing orphaned memories.
- Bucket list resolves both place and destination IDs from the existing saved list; seasonal discovery and analytics derive their results from catalog rules and local visits without stored counters.
- SkyMate backend calls go through one `skyMateCall` server function with a validated action union (`src/lib/skymate-actions.ts`); access and refresh tokens stay in HttpOnly cookies with one automatic refresh.
