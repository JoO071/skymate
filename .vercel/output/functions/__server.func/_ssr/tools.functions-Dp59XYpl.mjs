import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { h as stringType, m as objectType, p as numberType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tools.functions-Dp59XYpl.js
var getWeather_createServerFn_handler = createServerRpc({
	id: "b5a2656f388b0059c0f9d3a4d8f32f35f0ed85dcbbce4736bd2d04c556f1553d",
	name: "getWeather",
	filename: "src/lib/tools.functions.ts"
}, (opts) => getWeather.__executeServer(opts));
var getWeather = createServerFn({ method: "GET" }).inputValidator((d) => objectType({
	lat: numberType().min(-90).max(90),
	lng: numberType().min(-180).max(180)
}).parse(d)).handler(getWeather_createServerFn_handler, async ({ data }) => {
	try {
		const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data.lat}&longitude=${data.lng}&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=5`);
		if (!r.ok) throw new Error(`${r.status}`);
		const j = await r.json();
		return { weather: {
			temp: j.current["temperature_2m"] ?? 0,
			feels: j.current["apparent_temperature"] ?? 0,
			wind: j.current["wind_speed_10m"] ?? 0,
			code: j.current["weather_code"] ?? 0,
			daily: j.daily.time.map((t, i) => ({
				date: t,
				max: j.daily.temperature_2m_max[i] ?? 0,
				min: j.daily.temperature_2m_min[i] ?? 0,
				rain: j.daily.precipitation_probability_max[i] ?? 0,
				code: j.daily.weather_code[i] ?? 0
			}))
		} };
	} catch (e) {
		console.error("weather", e);
		return {
			weather: null,
			error: "Weather service unavailable"
		};
	}
});
var getRates_createServerFn_handler = createServerRpc({
	id: "07af12756b8d4ce8207fc9ea60fbc4d6de1c3454bcf7fb17e9d6cb22b6b03e3a",
	name: "getRates",
	filename: "src/lib/tools.functions.ts"
}, (opts) => getRates.__executeServer(opts));
var getRates = createServerFn({ method: "GET" }).inputValidator((d) => objectType({ base: stringType().regex(/^[A-Z]{3}$/) }).parse(d)).handler(getRates_createServerFn_handler, async ({ data }) => {
	try {
		const r = await fetch(`https://open.er-api.com/v6/latest/${data.base}`);
		if (!r.ok) throw new Error(`${r.status}`);
		const j = await r.json();
		return {
			rates: j.rates,
			updated: j.time_last_update_utc
		};
	} catch (e) {
		console.error("rates", e);
		return {
			rates: {},
			updated: "",
			error: "Exchange rates unavailable"
		};
	}
});
//#endregion
export { getRates_createServerFn_handler, getWeather_createServerFn_handler };
