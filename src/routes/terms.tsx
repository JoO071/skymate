import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: t("Terms of use — SkyMate") },
    { name: "description", content: t("The terms for using SkyMate guides, planning tools and accounts.") },
    { property: "og:title", content: t("Terms of use — SkyMate") },
    { property: "og:description", content: t("Clear rules for planning and sharing with SkyMate.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Terms,
});

function Terms() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label={t("SkyMate home")}><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t("Back to account")}</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("SkyMate · Legal")}</p><h1 className="mt-2 text-4xl">{t("Terms of use")}</h1><p className="mt-3 text-sm text-muted-foreground">{t("Last updated 4 December 2026.")}</p></header>
      <section><h2 className="text-xl">{t("Travel information")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("SkyMate helps you discover and organize travel. Guide prices, ratings, seasonal guidance and local itineraries are estimates, not live offers, and online results can be wrong. Confirm visas, tickets, opening times, weather, safety and availability with official providers before you travel or pay.")}</p></section>
      <section><h2 className="text-xl">{t("Your account")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Keep your sign-in credentials private and provide accurate information. You are responsible for activity in your account. You can stop using SkyMate or sign out at any time.")}</p></section>
      <section><h2 className="text-xl">{t("Acceptable use")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Do not attempt to bypass permissions, access another traveller's data, disrupt the service or use SkyMate for unlawful activity. External maps, booking sites and transport providers have their own terms.")}</p></section>
      <section><h2 className="text-xl">{t("Your device data")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Trips, visits, favorites, journal text and photos are stored primarily in your browser. Clearing browser data or using the clear-data control can permanently remove them, so keep your own backups.")}</p></section>
    </article>
  </main>;
}
