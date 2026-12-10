import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeftRight, CloudSun, ExternalLink, Phone, Siren } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui-bits";
import { COUNTRIES, DESTINATIONS, countryOf } from "@/lib/data";
import { getRates, getWeather } from "@/lib/tools.functions";
import { t, useText, useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/tools")({
  head: () => ({ meta: [
    { title: t("Travel tools — SkyMate") }, { name: "description", content: t("Live weather, exchange rates, emergency numbers and booking links for your destination.") },
    { property: "og:title", content: t("Travel tools — SkyMate") }, { property: "og:description", content: t("Practical live tools for the road ahead.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Tools,
});

const WMO: Record<number, string> = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog", 51: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 80: "Showers", 81: "Showers", 95: "Thunderstorm" };
const EMERGENCY: Record<string, { label: string; num: string }[]> = {
  IN: [{ label: t("All emergencies"), num: "112" }, { label: t("Police"), num: "100" }, { label: t("Ambulance"), num: "108" }, { label: t("Tourist helpline"), num: "1363" }],
  EG: [{ label: t("Police"), num: "122" }, { label: t("Ambulance"), num: "123" }, { label: t("Fire"), num: "180" }, { label: t("Tourist police"), num: "126" }],
  JP: [{ label: t("Police"), num: "110" }, { label: t("Ambulance / fire"), num: "119" }, { label: t("Japan visitor hotline"), num: "+81 50 3816 2787" }],
  ID: [{ label: t("All emergencies"), num: "112" }, { label: t("Police"), num: "110" }, { label: t("Ambulance"), num: "118" }],
};
const CURRENCIES = ["USD", "EUR", "GBP", "EGP", "INR", "JPY", "IDR", "SAR", "AED"];

function Tools() {
  const text = useText();
  const { language } = useLanguage();
  const [destId, setDestId] = useState("udaipur");
  const d = DESTINATIONS.find((x) => x.id === destId) ?? DESTINATIONS[0]!;
  const country = countryOf(d.id);
  const weatherFn = useServerFn(getWeather);
  const ratesFn = useServerFn(getRates);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState(country.currency);
  const [amount, setAmount] = useState(100);
  const weather = useQuery({ queryKey: ["weather", d.id], queryFn: () => weatherFn({ data: { lat: d.lat, lng: d.lng } }), staleTime: 15 * 60e3 });
  const rates = useQuery({ queryKey: ["rates", from], queryFn: () => ratesFn({ data: { base: from } }), staleTime: 60 * 60e3 });
  const rate = rates.data?.rates[to];
  const q = encodeURIComponent(`${t(d.name)}, ${t(country.name)}`);
  const links = [
    { label: t("Google Maps"), url: `https://www.google.com/maps/search/${q}` },
    { label: t("Hotels on Booking.com"), url: `https://www.booking.com/searchresults.html?ss=${q}` },
    { label: t("Flights on Skyscanner"), url: `https://www.skyscanner.net/` },
    { label: t("Things to do (Tripadvisor)"), url: `https://www.tripadvisor.com/Search?q=${q}` },
    { label: t("Wikivoyage guide"), url: `https://en.wikivoyage.org/wiki/${encodeURIComponent(d.name)}` },
    ...(country.code === "IN" ? [{ label: t("Indian trains (IRCTC)"), url: "https://www.irctc.co.in/" }, { label: t("India e-Visa"), url: "https://indianvisaonline.gov.in/" }] : []),
    ...(country.code === "EG" ? [{ label: t("Egypt e-Visa"), url: "https://visa2egypt.gov.eg/" }, { label: t("Egyptian trains"), url: "https://enr.gov.eg/" }] : []),
    { label: t("Uber"), url: "https://m.uber.com/" },
  ];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader eyebrow={t("On the road")} title={t("Travel tools")} />
      <label className="block text-sm font-medium">{t("Destination")}
        <select value={destId} onChange={(e) => { setDestId(e.target.value); setTo(countryOf(e.target.value).currency); }} className="ml-3 h-11 rounded-full border bg-card px-3">
          {DESTINATIONS.map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><CloudSun className="h-5 w-5 text-sun" />{t("Live weather in")} {t(d.name)}</h2>
          {weather.isLoading && <p className="mt-3 text-sm text-muted-foreground">{t("Loading weather…")}</p>}
          {weather.data?.error && <p className="mt-3 text-sm text-destructive">{t("Weather is unavailable right now (are you offline?).")}</p>}
          {weather.data?.weather && (<>
            <p className="mt-3 font-display text-4xl">{Math.round(weather.data.weather.temp)}°C <span className="text-base text-muted-foreground">{t(WMO[weather.data.weather.code] ?? "")}{t("· feels")} {Math.round(weather.data.weather.feels)}{t("° · wind")} {Math.round(weather.data.weather.wind)}{t("km/h")}</span></p>
            <ul className="mt-3 grid grid-cols-5 gap-2 text-center text-xs">{weather.data.weather.daily.map((x) => <li key={x.date} className="rounded-xl bg-muted p-2"><p className="font-semibold">{text(new Date(x.date).toLocaleDateString(undefined, { weekday: "short" }))}</p><p>{Math.round(x.max)}° / {Math.round(x.min)}°</p><p className="text-muted-foreground">{x.rain}{t("% rain")}</p></li>)}</ul>
            <p className="mt-2 text-xs text-muted-foreground">{t("Source: Open-Meteo")}</p>
          </>)}
        </section>
        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><ArrowLeftRight className="h-5 w-5 text-teal" />{t("Currency converter")}</h2>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
            <Input type="number" aria-label={t("Amount")} min={0} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-11 rounded-full" />
            <select aria-label={t("From currency")} value={from} onChange={(e) => setFrom(e.target.value)} className="h-11 rounded-full border bg-card px-2">{[...new Set([...CURRENCIES, ...COUNTRIES.map((c) => c.currency)])].map((c) => <option key={c}>{c}</option>)}</select>
            <select aria-label={t("To currency")} value={to} onChange={(e) => setTo(e.target.value)} className="h-11 rounded-full border bg-card px-2">{[...new Set([...CURRENCIES, ...COUNTRIES.map((c) => c.currency)])].map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          {rates.isLoading && <p className="mt-3 text-sm text-muted-foreground">{t("Loading live rates…")}</p>}
          {rates.data?.error && <p className="mt-3 text-sm text-destructive">{t("Exchange rates are unavailable right now.")}</p>}
          {rate !== undefined && <p className="mt-3 font-display text-3xl">{(amount * rate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}</p>}
          {rates.data?.updated && <p className="mt-1 text-xs text-muted-foreground">{t("Rate updated")} {new Date(rates.data.updated).toLocaleString(language === "ar" ? "ar-EG" : undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}{t("· open.er-api.com")}</p>}
        </section>
        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Siren className="h-5 w-5 text-destructive" />{t("Emergency numbers —")} {t(country.name)}</h2>
          <ul className="mt-3 space-y-2">{(EMERGENCY[country.code] ?? []).map((e) => <li key={e.label}><a href={`tel:${e.num.replace(/\s/g, "")}`} className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm"><span>{e.label}</span><span className="flex items-center gap-2 font-semibold"><Phone className="h-4 w-4" />{e.num}</span></a></li>)}</ul>
        </section>
        <section className="rounded-3xl bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><ExternalLink className="h-5 w-5 text-ocean" />{t("Book & navigate")}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2">{links.map((l) => <li key={l.label}><a href={l.url} target="_blank" rel="noreferrer" className="block rounded-2xl border px-3 py-2.5 text-sm hover:bg-muted">{l.label} ↗</a></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
