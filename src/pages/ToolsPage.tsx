import { useEffect, useState } from "react";
import { ArrowLeftRight, CloudSun, ExternalLink, Phone, Siren } from "lucide-react";
import { countries, destinations, getCountry, getDestination } from "../data";
import { useI18n } from "../i18n";
import { useAppState } from "../store/appStore";
import { Input, Select } from "../components/ui/fields";
import { Card, PageTitle } from "../components/ui/Section";

const WMO: Record<number, string> = {
  0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog",
  51: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 80: "Showers", 81: "Showers", 95: "Thunderstorm",
};

const EMERGENCY: Record<string, { label: string; num: string }[]> = {
  IN: [{ label: "All emergencies", num: "112" }, { label: "Police", num: "100" }, { label: "Ambulance", num: "108" }, { label: "Tourist helpline", num: "1363" }],
  EG: [{ label: "Police", num: "122" }, { label: "Ambulance", num: "123" }, { label: "Fire", num: "180" }, { label: "Tourist police", num: "126" }],
  JP: [{ label: "Police", num: "110" }, { label: "Ambulance / fire", num: "119" }, { label: "Japan visitor hotline", num: "+81 50 3816 2787" }],
  ID: [{ label: "All emergencies", num: "112" }, { label: "Police", num: "110" }, { label: "Ambulance", num: "118" }],
};

const CURRENCIES = ["USD", "EUR", "GBP", "EGP", "INR", "JPY", "IDR", "SAR", "AED"];

interface Weather {
  temp: number;
  feels: number;
  wind: number;
  code: number;
  daily: { date: string; max: number; min: number; rain: number }[];
}

export function ToolsPage() {
  const { m, fill } = useI18n();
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
    let cancelled = false;
    setWeather(null);
    setWeatherError(false);
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + destination.lat + "&longitude=" + destination.lng +
      "&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=5";
    fetch(url)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: {
        current: Record<string, number>;
        daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] };
      }) => {
        if (cancelled) return;
        setWeather({
          temp: data.current["temperature_2m"] ?? 0,
          feels: data.current["apparent_temperature"] ?? 0,
          wind: data.current["wind_speed_10m"] ?? 0,
          code: data.current["weather_code"] ?? 0,
          daily: data.daily.time.map((date, index) => ({
            date,
            max: data.daily.temperature_2m_max[index] ?? 0,
            min: data.daily.temperature_2m_min[index] ?? 0,
            rain: data.daily.precipitation_probability_max[index] ?? 0,
          })),
        });
      })
      .catch(() => {
        if (!cancelled) setWeatherError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  useEffect(() => {
    let cancelled = false;
    setRates(null);
    setRatesError(false);
    fetch("https://open.er-api.com/v6/latest/" + from)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { rates: Record<string, number>; time_last_update_utc: string }) => {
        if (!cancelled) setRates({ rates: data.rates, updated: data.time_last_update_utc });
      })
      .catch(() => {
        if (!cancelled) setRatesError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [from]);

  const rate = rates?.rates[to];
  const place = (destination?.name ?? "") + ", " + (country?.name ?? "");
  const query = encodeURIComponent(place);
  const links = [
    { label: "Google Maps", url: "https://www.google.com/maps/search/" + query },
    { label: "Hotels on Booking.com", url: "https://www.booking.com/searchresults.html?ss=" + query },
    { label: "Flights on Skyscanner", url: "https://www.skyscanner.net/" },
    { label: "Things to do (Tripadvisor)", url: "https://www.tripadvisor.com/Search?q=" + query },
    { label: "Wikivoyage guide", url: "https://en.wikivoyage.org/wiki/" + encodeURIComponent(destination?.name ?? "") },
    ...(country?.code === "IN" ? [{ label: "Indian trains (IRCTC)", url: "https://www.irctc.co.in/" }, { label: "India e-Visa", url: "https://indianvisaonline.gov.in/" }] : []),
    ...(country?.code === "EG" ? [{ label: "Egypt e-Visa", url: "https://visa2egypt.gov.eg/" }, { label: "Egyptian trains", url: "https://enr.gov.eg/" }] : []),
    { label: "Uber", url: "https://m.uber.com/" },
  ];

  const currencyOptions = [...new Set([...CURRENCIES, ...countries.map((c) => c.currency)])];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageTitle title={m.tools.title} subtitle={m.tools.eyebrow} />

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
                  {WMO[weather.code] ?? ""} · {fill(m.tools.feels, { n: Math.round(weather.feels) })} · {fill(m.tools.wind, { n: Math.round(weather.wind) })}
                </span>
              </p>
              <ul className="mt-3 grid grid-cols-5 gap-2 text-center text-xs">
                {weather.daily.map((day) => (
                  <li key={day.date} className="rounded-2xl bg-muted p-2">
                    <p className="font-semibold">{new Date(day.date).toLocaleDateString(undefined, { weekday: "short" })}</p>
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
          {rate !== undefined && <p className="mt-3 font-display text-3xl">{(amount * rate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}</p>}
          {rates?.updated && <p className="mt-1 text-xs text-muted-foreground">{fill(m.tools.rateUpdated, { date: rates.updated })}</p>}
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Siren className="h-5 w-5 text-destructive" /> {fill(m.tools.emergency, { country: country?.name ?? "" })}
          </h2>
          <ul className="mt-3 space-y-2">
            {(EMERGENCY[country?.code ?? ""] ?? []).map((entry) => (
              <li key={entry.label}>
                <a href={"tel:" + entry.num.replace(/\s/g, "")} className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm">
                  <span>{entry.label}</span>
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
