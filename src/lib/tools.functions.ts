import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export interface Weather { temp: number; feels: number; wind: number; code: number; daily: { date: string; max: number; min: number; rain: number; code: number }[] }

/** Live weather from Open-Meteo (free, no key). */
export const getWeather = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).parse(d))
  .handler(async ({ data }): Promise<{ weather: Weather | null; error?: string }> => {
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data.lat}&longitude=${data.lng}&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=5`);
      if (!r.ok) throw new Error(`${r.status}`);
      const j = await r.json() as { current: Record<string, number>; daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[]; weather_code: number[] } };
      return { weather: { temp: j.current["temperature_2m"] ?? 0, feels: j.current["apparent_temperature"] ?? 0, wind: j.current["wind_speed_10m"] ?? 0, code: j.current["weather_code"] ?? 0,
        daily: j.daily.time.map((t, i) => ({ date: t, max: j.daily.temperature_2m_max[i] ?? 0, min: j.daily.temperature_2m_min[i] ?? 0, rain: j.daily.precipitation_probability_max[i] ?? 0, code: j.daily.weather_code[i] ?? 0 })) } };
    } catch (e) { console.error("weather", e); return { weather: null, error: "Weather service unavailable" }; }
  });

/** Live exchange rates (open.er-api.com, free, no key). */
export const getRates = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ base: z.string().regex(/^[A-Z]{3}$/) }).parse(d))
  .handler(async ({ data }): Promise<{ rates: Record<string, number>; updated: string; error?: string }> => {
    try {
      const r = await fetch(`https://open.er-api.com/v6/latest/${data.base}`);
      if (!r.ok) throw new Error(`${r.status}`);
      const j = await r.json() as { rates: Record<string, number>; time_last_update_utc: string };
      return { rates: j.rates, updated: j.time_last_update_utc };
    } catch (e) { console.error("rates", e); return { rates: {}, updated: "", error: "Exchange rates unavailable" }; }
  });
