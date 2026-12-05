/** Live exchange rates from open.er-api.com (no key). Falls back to the bundled offline table. */
export interface Rates {
  rates: Record<string, number>;
  updated: string;
}

export async function fetchRates(base: string, signal?: AbortSignal): Promise<Rates> {
  const response = await fetch("https://open.er-api.com/v6/latest/" + base, { signal });
  if (!response.ok) throw new Error("rates " + response.status);
  const data = (await response.json()) as { rates: Record<string, number>; time_last_update_utc: string };
  return { rates: data.rates, updated: data.time_last_update_utc };
}
