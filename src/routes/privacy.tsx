import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: t("Privacy — SkyMate") },
    { name: "description", content: t("How SkyMate stores account details, travel plans and journal photos.") },
    { property: "og:title", content: t("Privacy — SkyMate") },
    { property: "og:description", content: t("A plain-language guide to your SkyMate data.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Privacy,
});

function Privacy() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label={t("SkyMate home")}><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t("Back to account")}</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("SkyMate · Your data")}</p><h1 className="mt-2 text-4xl">{t("Privacy, in plain language")}</h1><p className="mt-3 text-sm text-muted-foreground">{t("Last updated 5 December 2026.")}</p></header>
      <section><h2 className="text-xl">{t("Stored on your device")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Your trips, visits, favorites, notes, translation history, food lists, settings and journal entries stay in this browser. Journal and profile photos use device storage. They are not uploaded with your account and do not automatically move between devices.")}</p></section>
      <section><h2 className="text-xl">{t("Stored with your account")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("When you sign in, the SkyMate server stores your name, email address, phone number if you add one and your travel preferences. Your trips, journal, favorites and notes stay in this browser.")}</p></section>
      <section><h2 className="text-xl">{t("External services")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Guide images come from their listed image hosts. OpenStreetMap receives the map area you open. Weather and currency tools send the requested location or currency to their public data providers. Translation sends your text to Google Translate. Do not enter passwords, payment details or sensitive documents in any field on the site.")}</p></section>
      <section><h2 className="text-xl">{t("Translation")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Online translation sends the text and selected languages to Google Translate only when you translate. History and saved phrases stay on this device. Offline phrases use a limited built-in phrasebook. Voice input may be processed by your browser's speech service. No image translation or OCR is offered.")}</p></section>
      <section><h2 className="text-xl">{t("Your SkyMate account")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Signing in sends your email and password to the SkyMate server at skymate-api.runasp.net. The access token for that session is held in a protected HttpOnly cookie, not local storage, and never reaches page scripts. Signing out removes this browser's session cookie; use the account page to sign out on every device.")}</p></section>
      <section><h2 className="text-xl">{t("Your choices")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("You can change privacy settings, sign out and clear device data from Profile, and change your password, email or phone number from the account page. Clearing device data cannot be undone.")}</p></section>
      <section><h2 className="text-xl">{t("Security")}</h2><p className="mt-2 leading-7 text-muted-foreground">{t("Passwords are handled by the account service and are never stored as readable text in SkyMate. Account permissions protect cloud records. No online service can guarantee absolute security, so use a unique password and keep your browser updated.")}</p></section>
    </article>
  </main>;
}
