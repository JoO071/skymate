import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: "Terms of use — SkyMate" },
    { name: "description", content: "The terms for using SkyMate guides, planning tools, accounts and community features." },
    { property: "og:title", content: "Terms of use — SkyMate" },
    { property: "og:description", content: "Clear rules for planning and sharing with SkyMate." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Terms,
});

function Terms() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label="SkyMate home"><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />Back to account</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">SkyMate · Legal</p><h1 className="mt-2 text-4xl">Terms of use</h1><p className="mt-3 text-sm text-muted-foreground">Last updated 4 December 2026.</p></header>
      <section><h2 className="text-xl">Travel information</h2><p className="mt-2 leading-7 text-muted-foreground">SkyMate helps you discover and organize travel. Guide prices, ratings, seasonal guidance and local itineraries are estimates, not live offers. AI answers and online price results can be wrong. Confirm visas, tickets, opening times, weather, safety and availability with official providers before you travel or pay.</p></section>
      <section><h2 className="text-xl">Your account</h2><p className="mt-2 leading-7 text-muted-foreground">Keep your sign-in credentials private and provide accurate information. You are responsible for activity in your account. You can stop using SkyMate or sign out at any time.</p></section>
      <section><h2 className="text-xl">Community contributions</h2><p className="mt-2 leading-7 text-muted-foreground">Only share places and advice you may legally and safely share. Do not post private information, hate, harassment, spam, dangerous instructions or content that belongs to someone else. Submissions may be reviewed, edited, rejected or removed by moderators.</p></section>
      <section><h2 className="text-xl">Acceptable use</h2><p className="mt-2 leading-7 text-muted-foreground">Do not attempt to bypass permissions, access another traveller's data, disrupt the service or use SkyMate for unlawful activity. External maps, booking sites and transport providers have their own terms.</p></section>
      <section><h2 className="text-xl">Your device data</h2><p className="mt-2 leading-7 text-muted-foreground">Trips, visits, favorites, journal text and photos are stored primarily in your browser. Clearing browser data or using the clear-data control can permanently remove them, so keep your own backups.</p></section>
    </article>
  </main>;
}
