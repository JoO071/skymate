import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: t("Terms — SkyMate") },
    { name: "description", content: t("The short terms of use for the SkyMate travel app.") },
    { property: "og:title", content: t("Terms — SkyMate") },
    { property: "og:description", content: t("Acceptable use for SkyMate.") },
    { property: "og:type", content: "website" }, { property: "twitter:card", content: "summary" },
  ] }),
  component: Terms,
});

const SECTIONS: [string, string][] = [
  ["Using SkyMate", "SkyMate is a travel app for planning trips, saving places and keeping a private journal. Use it for yourself, with your own account."],
  ["Your account", "Keep your sign-in details private and give accurate information. You are responsible for what happens in your account. You can sign out or delete the account at any time."],
  ["The SkyMate assistant", "Ask the assistant anything travel related, but do not use it to send spam, abuse, threats or unlawful content, and do not try to break, overload or work around it. Its replies are generated automatically and can be wrong, so check anything important before you rely on it."],
  ["Acceptable use", "Do not attempt to reach another traveller's data, bypass permissions, disrupt the service or use SkyMate for anything unlawful. Travel information, prices and opening times are guidance, not a booking or a guarantee."],
  ["Provided as it is", "SkyMate is a student graduation project, offered free and as it is, with no warranty. Features may change or stop. Do not rely on it for anything where being wrong would cost you money, health or safety."],
  ["Changes", "If these terms change, the updated version appears on this page. Continuing to use SkyMate after a change means you accept it."],
];

function Terms() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
    <div className="flex items-center justify-between"><Link to="/" aria-label={t("SkyMate home")}><SkyMateLogo /></Link><Link to="/auth" className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-teal"><ArrowLeft className="h-4 w-4" />{t("Back to account")}</Link></div>
    <article className="mt-12 space-y-8 rounded-3xl bg-card p-6 shadow-soft sm:p-10">
      <header><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("SkyMate · Legal")}</p><h1 className="mt-2 text-4xl">{t("Terms of use")}</h1><p className="mt-3 text-sm text-muted-foreground">{t("Last updated 7 December 2026.")}</p></header>
      {SECTIONS.map(([heading, body]) => <section key={heading}><h2 className="text-xl">{t(heading)}</h2><p className="mt-2 leading-7 text-muted-foreground">{t(body)}</p></section>)}
    </article>
  </main>;
}
