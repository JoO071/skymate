# SkyMate

SkyMate is a responsive, offline-first travel companion rebuilt for the web from the SkyMate Flutter concept. It combines curated destination guides, editable trip itineraries, AI planning and chat, an interactive map, a private photo journal, food lists, translation tools, weather, currency conversion and a moderated traveler community.

## Product principles

- Personal trips, favorites, visits, notes, settings and journal content stay in the browser.
- Account identity, community contributions and AI conversations use the connected Lovable Cloud backend.
- Local itinerary suggestions remain available when AI is unavailable or the traveler is signed out.
- The interface supports desktop navigation, mobile bottom navigation, reduced motion and screens down to 360px.

## Development strategically

```sh
bun install
bun run dev
```

Run the rule and routing tests with:

```sh
bunx vitest run
```

## Built with

TanStack Start, React, TypeScript, Tailwind CSS, Framer Motion, Leaflet and Lovable Cloud.
