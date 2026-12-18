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

const SECTIONS: [string, string][] = [
  ["What stays on your device", "Your journal, saved places, visits, notes, photos, your chosen country and your language stay in this browser and on this device. They are not uploaded with your account."],
  ["What your account stores on the server", "When you sign in, the SkyMate server at skymate-api.runasp.net stores your name, your email address, your phone number if you add one, your travel preferences, your trips and your assistant conversations. Your password is stored only in hashed form, so nobody can read it back."],
  ["The SkyMate assistant", "When you send a message to the assistant, that message is sent to the SkyMate server so it can generate a reply. The conversation is saved with your account so you can continue it later. Your journal and photos are never sent with it."],
  ["Translation", "When you translate, your text and the two languages go to Google Translate. If Google cannot be reached, the same request goes to MyMemory, a free translation service. Nothing leaves this device while you use the offline phrases, and your saved translations stay here."],
  ["Signing in with Google", "If you choose Continue with Google, Google tells SkyMate your name, email address and profile picture. SkyMate never receives your Google password and does not read your mail, files or contacts."],
  ["No advertising, no selling", "SkyMate shows no advertising and does not sell or rent your data. Nothing you write is used to build an advertising profile."],
  ["Deleting your account", "Open the account page and choose Delete SkyMate account. That permanently removes the account and everything stored with it on the server. The journal on this device stays until you clear it yourself."],
  ["Asking for help", "SkyMate is a student graduation project, so there is no support desk. For anything about your data, the controls on the account page above are the fastest route; otherwise ask the person who invited you to try SkyMate."],
];

function Privacy() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label={t("SkyMate home")}><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t("Back to account")}</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("SkyMate · Your data")}</p><h1 className="mt-2 text-4xl">{t("Privacy, in plain language")}</h1><p className="mt-3 text-sm text-muted-foreground">{t("Last updated 18 December 2026.")}</p></header>
      {SECTIONS.map(([heading, body]) => <section key={heading}><h2 className="text-xl">{t(heading)}</h2><p className="mt-2 leading-7 text-muted-foreground">{t(body)}</p></section>)}
    </article>
  </main>;
}
