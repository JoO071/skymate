/** Weather for a destination from Open-Meteo (no key, CORS friendly). The only live call on this screen. */
export interface Weather {
  temp: number;
  feels: number;
  wind: number;
  code: number;
  daily: { date: string; max: number; min: number; rain: number }[];
}

export async function fetchWeather(point: { lat: number; lng: number }, signal?: AbortSignal): Promise<Weather> {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" + point.lat + "&longitude=" + point.lng +
    "&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=5";
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("weather " + response.status);
  const data = (await response.json()) as {
    current: Record<string, number>;
    daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] };
  };
  return {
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
  };
}
