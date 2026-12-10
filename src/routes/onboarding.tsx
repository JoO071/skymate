import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Img } from "@/components/ui-bits";
import { COUNTRIES, DESTINATIONS, type CountryCode } from "@/lib/data";
import { actions } from "@/lib/store";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: t("Welcome — SkyMate") },
    { name: "description", content: t("Choose your travel country to start your next chapter with SkyMate.") },
    { property: "og:title", content: t("Welcome to SkyMate") },
    { property: "og:description", content: t("Pick a country and start discovering.") },
  ] }),
  component: Onboarding,
});

function Onboarding() {
  const [country, setCountry] = useState<CountryCode>("IN");
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const hero = DESTINATIONS.find((d) => d.country === country)!;
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Img key={hero.id} src={hero.image} alt={t(hero.name)} gradient={hero.gradient} className="absolute inset-0" eager />
        <div className="absolute inset-0 bg-scrim" />
        <div className="absolute bottom-12 left-12 max-w-md text-on-image">
          <p className="text-sm uppercase tracking-[0.2em] opacity-85">{t(hero.region)}</p>
          <p className="font-display text-5xl font-semibold">{t(hero.name)}</p>
          <p className="mt-2 opacity-90">{t(hero.tagline)}</p>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <SkyMateLogo className="mb-8" />
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal">{t("Your next chapter")}</p>
        <h1 className="text-4xl font-semibold sm:text-5xl">{t("Where are you")}<br /><em className="text-teal">{t("exploring")}</em>{t("next?")}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{t("SkyMate keeps your plans and memories ready offline. Pick a country to tailor destinations, food and phrases — you can change it any time.")}</p>
        <fieldset className="mt-8 grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">{t("Country")}</legend>
          {COUNTRIES.map((c) => (
            <button key={c.code} type="button" aria-pressed={country === c.code} onClick={() => setCountry(c.code)}
              className={cn("relative rounded-3xl border-2 bg-card p-5 text-left transition-all", country === c.code ? "border-primary shadow-lift" : "border-transparent shadow-soft hover:border-border")}>
              <span className="text-3xl" aria-hidden>{c.flag}</span>
              <p className="mt-2 font-display text-xl font-semibold">{t(c.name)}{c.code === "EG" && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle font-sans text-xs text-accent-foreground">{t("Starter")}</span>}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t(c.blurb)}</p>
              {country === c.code && <Check className="absolute right-4 top-4 h-5 w-5 text-primary" />}
            </button>
          ))}
        </fieldset>
        <label className="mt-6 block max-w-sm text-sm font-medium">{t("What should we call you?")}
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Enter your name")} className="mt-2 h-11 rounded-full bg-card px-4" />
        </label>
        <Button size="lg" className="mt-8 w-full sm:w-fit" onClick={() => { actions.update({ onboarded: true, country, name: name.trim() || t("Traveller") }); void navigate({ to: "/" }); }}>{t("Start exploring")}
        </Button>
      </motion.div>
    </div>
  );
}
