import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { d as countryOf, i as DESTINATIONS, r as COUNTRIES } from "./data-BMezslX1.mjs";
import { At as ArrowLeftRight, E as Phone, at as ExternalLink, lt as CloudSun, v as Siren } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-rGeMAp8f.mjs";
import { h as stringType, m as objectType, p as numberType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tools-lHBYgQhb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Live weather from Open-Meteo (free, no key). */
var getWeather = createServerFn({ method: "GET" }).inputValidator((d) => objectType({
	lat: numberType().min(-90).max(90),
	lng: numberType().min(-180).max(180)
}).parse(d)).handler(createSsrRpc("b5a2656f388b0059c0f9d3a4d8f32f35f0ed85dcbbce4736bd2d04c556f1553d"));
/** Live exchange rates (open.er-api.com, free, no key). */
var getRates = createServerFn({ method: "GET" }).inputValidator((d) => objectType({ base: stringType().regex(/^[A-Z]{3}$/) }).parse(d)).handler(createSsrRpc("07af12756b8d4ce8207fc9ea60fbc4d6de1c3454bcf7fb17e9d6cb22b6b03e3a"));
var WMO = {
	0: "Clear",
	1: "Mostly clear",
	2: "Partly cloudy",
	3: "Cloudy",
	45: "Fog",
	48: "Fog",
	51: "Drizzle",
	61: "Rain",
	63: "Rain",
	65: "Heavy rain",
	80: "Showers",
	81: "Showers",
	95: "Thunderstorm"
};
var EMERGENCY = {
	IN: [
		{
			label: "All emergencies",
			num: "112"
		},
		{
			label: "Police",
			num: "100"
		},
		{
			label: "Ambulance",
			num: "108"
		},
		{
			label: "Tourist helpline",
			num: "1363"
		}
	],
	EG: [
		{
			label: "Police",
			num: "122"
		},
		{
			label: "Ambulance",
			num: "123"
		},
		{
			label: "Fire",
			num: "180"
		},
		{
			label: "Tourist police",
			num: "126"
		}
	],
	JP: [
		{
			label: "Police",
			num: "110"
		},
		{
			label: "Ambulance / fire",
			num: "119"
		},
		{
			label: "Japan visitor hotline",
			num: "+81 50 3816 2787"
		}
	],
	ID: [
		{
			label: "All emergencies",
			num: "112"
		},
		{
			label: "Police",
			num: "110"
		},
		{
			label: "Ambulance",
			num: "118"
		}
	]
};
var CURRENCIES = [
	"USD",
	"EUR",
	"GBP",
	"EGP",
	"INR",
	"JPY",
	"IDR",
	"SAR",
	"AED"
];
function Tools() {
	const [destId, setDestId] = (0, import_react.useState)("udaipur");
	const d = DESTINATIONS.find((x) => x.id === destId) ?? DESTINATIONS[0];
	const country = countryOf(d.id);
	const weatherFn = useServerFn(getWeather);
	const ratesFn = useServerFn(getRates);
	const [from, setFrom] = (0, import_react.useState)("USD");
	const [to, setTo] = (0, import_react.useState)(country.currency);
	const [amount, setAmount] = (0, import_react.useState)(100);
	const weather = useQuery({
		queryKey: ["weather", d.id],
		queryFn: () => weatherFn({ data: {
			lat: d.lat,
			lng: d.lng
		} }),
		staleTime: 9e5
	});
	const rates = useQuery({
		queryKey: ["rates", from],
		queryFn: () => ratesFn({ data: { base: from } }),
		staleTime: 36e5
	});
	const rate = rates.data?.rates[to];
	const q = encodeURIComponent(`${d.name}, ${country.name}`);
	const links = [
		{
			label: "Google Maps",
			url: `https://www.google.com/maps/search/${q}`
		},
		{
			label: "Hotels on Booking.com",
			url: `https://www.booking.com/searchresults.html?ss=${q}`
		},
		{
			label: "Flights on Skyscanner",
			url: `https://www.skyscanner.net/`
		},
		{
			label: "Things to do (Tripadvisor)",
			url: `https://www.tripadvisor.com/Search?q=${q}`
		},
		{
			label: "Wikivoyage guide",
			url: `https://en.wikivoyage.org/wiki/${encodeURIComponent(d.name)}`
		},
		...country.code === "IN" ? [{
			label: "Indian trains (IRCTC)",
			url: "https://www.irctc.co.in/"
		}, {
			label: "India e-Visa",
			url: "https://indianvisaonline.gov.in/"
		}] : [],
		...country.code === "EG" ? [{
			label: "Egypt e-Visa",
			url: "https://visa2egypt.gov.eg/"
		}, {
			label: "Egyptian trains",
			url: "https://enr.gov.eg/"
		}] : [],
		{
			label: "Uber",
			url: "https://m.uber.com/"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "On the road",
				title: "Travel tools"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-medium",
				children: ["Destination", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: destId,
					onChange: (e) => {
						setDestId(e.target.value);
						setTo(countryOf(e.target.value).currency);
					},
					className: "ml-3 h-11 rounded-full border bg-card px-3",
					children: DESTINATIONS.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: x.id,
						children: x.name
					}, x.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "flex items-center gap-2 text-lg font-semibold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudSun, { className: "h-5 w-5 text-sun" }),
									"Live weather in ",
									d.name
								]
							}),
							weather.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted-foreground",
								children: "Loading weather…"
							}),
							weather.data?.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-destructive",
								children: "Weather is unavailable right now (are you offline?)."
							}),
							weather.data?.weather && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 font-display text-4xl",
									children: [
										Math.round(weather.data.weather.temp),
										"°C ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-base text-muted-foreground",
											children: [
												WMO[weather.data.weather.code] ?? "",
												" · feels ",
												Math.round(weather.data.weather.feels),
												"° · wind ",
												Math.round(weather.data.weather.wind),
												" km/h"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-3 grid grid-cols-5 gap-2 text-center text-xs",
									children: weather.data.weather.daily.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "rounded-xl bg-muted p-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold",
												children: new Date(x.date).toLocaleDateString(void 0, { weekday: "short" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
												Math.round(x.max),
												"° / ",
												Math.round(x.min),
												"°"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-muted-foreground",
												children: [x.rain, "% rain"]
											})
										]
									}, x.date))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground",
									children: "Source: Open-Meteo"
								})
							] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "flex items-center gap-2 text-lg font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, { className: "h-5 w-5 text-teal" }), "Currency converter"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										"aria-label": "Amount",
										min: 0,
										value: amount,
										onChange: (e) => setAmount(Number(e.target.value)),
										className: "h-11 rounded-full"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "From currency",
										value: from,
										onChange: (e) => setFrom(e.target.value),
										className: "h-11 rounded-full border bg-card px-2",
										children: [.../* @__PURE__ */ new Set([...CURRENCIES, ...COUNTRIES.map((c) => c.currency)])].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "To currency",
										value: to,
										onChange: (e) => setTo(e.target.value),
										className: "h-11 rounded-full border bg-card px-2",
										children: [.../* @__PURE__ */ new Set([...CURRENCIES, ...COUNTRIES.map((c) => c.currency)])].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
									})
								]
							}),
							rates.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted-foreground",
								children: "Loading live rates…"
							}),
							rates.data?.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-destructive",
								children: "Exchange rates are unavailable right now."
							}),
							rate !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 font-display text-3xl",
								children: [
									(amount * rate).toLocaleString(void 0, { maximumFractionDigits: 2 }),
									" ",
									to
								]
							}),
							rates.data?.updated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									"Rate updated ",
									rates.data.updated,
									" · open.er-api.com"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2 text-lg font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "h-5 w-5 text-destructive" }),
								"Emergency numbers — ",
								country.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: (EMERGENCY[country.code] ?? []).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `tel:${e.num.replace(/\s/g, "")}`,
								className: "flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }), e.num]
								})]
							}) }, e.label))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-3xl bg-card p-5 shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2 text-lg font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-5 w-5 text-ocean" }), "Book & navigate"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid grid-cols-2 gap-2",
							children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: l.url,
								target: "_blank",
								rel: "noreferrer",
								className: "block rounded-2xl border px-3 py-2.5 text-sm hover:bg-muted",
								children: [l.label, " ↗"]
							}) }, l.label))
						})]
					})
				]
			})
		]
	});
}
//#endregion
export { Tools as component };
