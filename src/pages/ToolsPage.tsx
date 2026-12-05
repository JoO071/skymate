import { useEffect, useState } from "react";
import { ArrowLeftRight, CloudSun, ExternalLink, Phone, Siren } from "lucide-react";
import { countries, destinations, getCountry, getDestination } from "../data";
import { useI18n } from "../i18n";
import { useAppState } from "../store/appStore";
import { Input, Select } from "../components/ui/fields";
import { Card } from "../components/ui/Section";
import { PageHeader } from "../components/ui/PageHeader";
import { fetchRates, fetchWeather, type Weather } from "../lib/api";

type EmergencyKey = "all" | "police" | "ambulance" | "touristHelpline" | "fire" | "touristPolice" | "ambulanceFire" | "japanHotline";

const EMERGENCY: Record<string, { label: EmergencyKey; num: string }[]> = {
  IN: [{ label: "all", num: "112" }, { label: "police", num: "100" }, { label: "ambulance", num: "108" }, { label: "touristHelpline", num: "1363" }],
  EG: [{ label: "police", num: "122" }, { label: "ambulance", num: "123" }, { label: "fire", num: "180" }, { label: "touristPolice", num: "126" }],
  JP: [{ label: "police", num: "110" }, { label: "ambulanceFire", num: "119" }, { label: "japanHotline", num: "+81 50 3816 2787" }],
  ID: [{ label: "all", num: "112" }, { label: "police", num: "110" }, { label: "ambulance", num: "118" }],
};

const CURRENCIES = ["USD", "EUR", "GBP", "EGP", "INR", "JPY", "IDR", "SAR", "AED"];

/** Arabic uses Latin digits on purpose (Egyptians read them), with Arabic month and day names. */
const numberLocale = (lang: string) => (lang === "ar" ? "ar-EG-u-nu-latn" : "en-US");

/** The rate API returns an RFC-1123 stamp; show it in the reader's language. */
function formatRateDate(raw: string, lang: string) {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString(numberLocale(lang), { day: "numeric", month: "short", year: "numeric" });
}

export function ToolsPage() {
  const { m, fill, lang } = useI18n();
  const home = useAppState((state) => state.country);
  const [destinationId, setDestinationId] = useState(() => (destinations.find((d) => d.country === home) ?? destinations[0])?.id ?? "");
  const destination = getDestination(destinationId) ?? destinations[0];
  const country = getCountry(destination?.country ?? "") ?? countries[0];
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState(country?.currency ?? "USD");
  const [amount, setAmount] = useState(100);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherError, setWeatherError] = useState(false);
  const [rates, setRates] = useState<{ rates: Record<string, number>; updated: string } | null>(null);
  const [ratesError, setRatesError] = useState(false);

  useEffect(() => {
    if (!destination) return;
    const controller = new AbortController();
    setWeather(null);
    setWeatherError(false);
    fetchWeather(destination, controller.signal)
      .then((data) => setWeather(data))
      .catch(() => {
        if (!controller.signal.aborted) setWeatherError(true);
      });
    return () => controller.abort();
  }, [destination]);

  useEffect(() => {
    const controller = new AbortController();
    setRates(null);
    setRatesError(false);
    fetchRates(from, controller.signal)
      .then((data) => setRates(data))
      .catch(() => {
        if (!controller.signal.aborted) setRatesError(true);
      });
    return () => controller.abort();
  }, [from]);

  const rate = rates?.rates[to];
  const place = (destination?.name ?? "") + ", " + (country?.name ?? "");
  const query = encodeURIComponent(place);
  const links = [
    { label: m.tools.links.maps, url: "https://www.google.com/maps/search/" + query },
    { label: m.tools.links.hotels, url: "https://www.booking.com/searchresults.html?ss=" + query },
    { label: m.tools.links.flights, url: "https://www.skyscanner.net/" },
    { label: m.tools.links.things, url: "https://www.tripadvisor.com/Search?q=" + query },
    { label: m.tools.links.wikivoyage, url: "https://en.wikivoyage.org/wiki/" + encodeURIComponent(destination?.name ?? "") },
    ...(country?.code === "IN" ? [{ label: m.tools.links.irctc, url: "https://www.irctc.co.in/" }, { label: m.tools.links.indiaVisa, url: "https://indianvisaonline.gov.in/" }] : []),
    ...(country?.code === "EG" ? [{ label: m.tools.links.egyptVisa, url: "https://visa2egypt.gov.eg/" }, { label: m.tools.links.egyptTrains, url: "https://enr.gov.eg/" }] : []),
    { label: m.tools.links.uber, url: "https://m.uber.com/" },
  ];

  const currencyOptions = [...new Set([...CURRENCIES, ...countries.map((c) => c.currency)])];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader eyebrow={m.tools.eyebrow} title={m.tools.title} />

      <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
        {m.tools.destination}
        <Select
          aria-label={m.tools.destination}
          value={destinationId}
          onChange={(e) => {
            setDestinationId(e.target.value);
            const next = getDestination(e.target.value);
            setTo(getCountry(next?.country ?? "")?.currency ?? "USD");
          }}
        >
          {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <CloudSun className="h-5 w-5 text-sun" /> {fill(m.tools.weather, { name: destination?.name ?? "" })}
          </h2>
          {!weather && !weatherError && <p className="mt-3 text-sm text-muted-foreground">{m.tools.loadingWeather}</p>}
          {weatherError && <p className="mt-3 text-sm text-destructive">{m.tools.weatherError}</p>}
          {weather && (
            <>
              <p className="mt-3 font-display text-4xl">
                {Math.round(weather.temp)}°C{" "}
                <span className="text-base text-muted-foreground">
                  {m.tools.wmo[weather.code] ?? ""} · {fill(m.tools.feels, { n: Math.round(weather.feels) })} · {fill(m.tools.wind, { n: Math.round(weather.wind) })}
                </span>
              </p>
              <ul className="mt-3 grid grid-cols-5 gap-2 text-center text-xs">
                {weather.daily.map((day) => (
                  <li key={day.date} className="rounded-xl bg-muted p-2">
                    <p className="font-semibold">{new Date(day.date).toLocaleDateString(numberLocale(lang), { weekday: "short" })}</p>
                    <p>{Math.round(day.max)}° / {Math.round(day.min)}°</p>
                    <p className="text-muted-foreground">{fill(m.tools.rain, { n: day.rain })}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">{m.tools.source}</p>
            </>
          )}
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ArrowLeftRight className="h-5 w-5 text-teal" /> {m.tools.currency}
          </h2>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
            <Input type="number" aria-label={m.tools.amount} min={0} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            <Select aria-label={m.tools.from} value={from} onChange={(e) => setFrom(e.target.value)}>
              {currencyOptions.map((code) => <option key={code}>{code}</option>)}
            </Select>
            <Select aria-label={m.tools.to} value={to} onChange={(e) => setTo(e.target.value)}>
              {currencyOptions.map((code) => <option key={code}>{code}</option>)}
            </Select>
          </div>
          {!rates && !ratesError && <p className="mt-3 text-sm text-muted-foreground">{m.tools.loadingRates}</p>}
          {ratesError && <p className="mt-3 text-sm text-destructive">{m.tools.ratesError}</p>}
          {rate !== undefined && <p className="mt-3 font-display text-3xl">{(amount * rate).toLocaleString(numberLocale(lang), { maximumFractionDigits: 2 })} {to}</p>}
          {rates?.updated && <p className="mt-1 text-xs text-muted-foreground">{fill(m.tools.rateUpdated, { date: formatRateDate(rates.updated, lang) })}</p>}
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Siren className="h-5 w-5 text-destructive" /> {fill(m.tools.emergency, { country: country?.name ?? "" })}
          </h2>
          <ul className="mt-3 space-y-2">
            {(EMERGENCY[country?.code ?? ""] ?? []).map((entry) => (
              <li key={entry.label}>
                <a href={"tel:" + entry.num.replace(/\s/g, "")} className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm">
                  <span>{m.tools.emergencyLabels[entry.label]}</span>
                  <span className="flex items-center gap-2 font-semibold"><Phone className="h-4 w-4" />{entry.num}</span>
                </a>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ExternalLink className="h-5 w-5 text-ocean" /> {m.tools.book}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.url} target="_blank" rel="noreferrer" className="block rounded-2xl border px-3 py-2.5 text-sm hover:bg-muted">
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
