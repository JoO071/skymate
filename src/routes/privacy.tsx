import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy — SkyMate" },
    { name: "description", content: "How SkyMate stores account details, travel plans, journal photos, community spots and assistant chats." },
    { property: "og:title", content: "Privacy — SkyMate" },
    { property: "og:description", content: "A plain-language guide to your SkyMate data." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Privacy,
});

function Privacy() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label="SkyMate home"><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />Back to account</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">SkyMate · Your data</p><h1 className="mt-2 text-4xl">Privacy, in plain language</h1><p className="mt-3 text-sm text-muted-foreground">Last updated 5 December 2026.</p></header>
      <section><h2 className="text-xl">Stored on your device</h2><p className="mt-2 leading-7 text-muted-foreground">Your trips, visits, favorites, notes, translation history, food lists, settings and journal entries stay in this browser. Journal and profile photos use device storage. They are not uploaded with your account and do not automatically move between devices.</p></section>
      <section><h2 className="text-xl">Stored with your account</h2><p className="mt-2 leading-7 text-muted-foreground">When you sign in, SkyMate stores your account identity and role. Community spots and moderation decisions are stored so they can be reviewed and shared. AI planner requests and assistant conversations are processed and saved to provide those features; your chats are visible only to your account.</p></section>
      <section><h2 className="text-xl">External services</h2><p className="mt-2 leading-7 text-muted-foreground">Guide images come from their listed image hosts. OpenStreetMap receives the map area you open. Weather and currency tools send the requested location or currency to their public data providers. AI features process the travel questions and planning details you submit. Do not enter passwords, payment details or sensitive documents in chat.</p></section>
      <section><h2 className="text-xl">Translation</h2><p className="mt-2 leading-7 text-muted-foreground">Online translation sends the text and selected languages to the AI service only when you translate. History and saved phrases stay on this device. Offline phrases use a limited built-in phrasebook. Voice input may be processed by your browser's speech service. No image translation or OCR is offered.</p></section>
      <section><h2 className="text-xl">Connected mobile account</h2><p className="mt-2 leading-7 text-muted-foreground">Connecting SkyMate sends the email and password you enter to skymate-api.runasp.net for a separate login. Your external access token is held in a protected HttpOnly session cookie, not local storage. Trips and conversations shown there belong to that external account; new messages are stored by that backend. Your existing web account and local journal are not migrated. Disconnect removes this browser's external session cookie; it does not sign you out on other devices.</p></section>
      <section><h2 className="text-xl">Your choices</h2><p className="mt-2 leading-7 text-muted-foreground">You can change privacy settings, sign out, delete your own community submissions and clear device data from Profile. Clearing device data cannot be undone. Account deletion is not currently self-service.</p></section>
      <section><h2 className="text-xl">Security</h2><p className="mt-2 leading-7 text-muted-foreground">Passwords are handled by the account service and are never stored as readable text in SkyMate. Account permissions protect cloud records. No online service can guarantee absolute security, so use a unique password and keep your browser updated.</p></section>
    </article>
  </main>;
}
