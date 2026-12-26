import { COUNTRY_NAMES_AR } from "./country-names-ar";
import { GEN_DESTINATIONS, GEN_DISHES, GEN_PLACES } from "./catalog.generated";
import { COUNTRY_CODES, importOpenCatalog, isCountryCode } from "./catalog-import";
import openEntries from "./catalog-source/entries.json";
import sourceCountries from "./catalog-source/countries.json";
import egyptDestinations from "./catalog-source/egypt-destinations.json";
import egyptPlaces from "./catalog-source/egypt-places.json";
import egyptDishes from "./catalog-source/egypt-dishes.json";
import { CATALOG_IMAGES } from "./catalog-images.generated";
export type CountryCode = typeof COUNTRY_CODES[number];
export type Category = "heritage" | "nature" | "food" | "market" | "spiritual" | "experience";

export interface Country { code: CountryCode; name: string; flag: string; currency: string; symbol: string; blurb: string; language: string }
export interface Destination {
  id: string; name: string; country: CountryCode; region: string; tagline: string; description: string;
  image: string; gradient: string; lat: number; lng: number; bestTime: string; dailyBudget: number; tags: string[];
  guideOnly?: boolean; sourceId?: string; sourceUrl?: string; sourceLicense?: string; nameAr?: string;
}
export interface Place {
  id: string; destinationId: string; name: string; category: Category; description: string; image: string;
  lat: number; lng: number; rating: number; hours: number; cost: number; tip: string;
  guideOnly?: boolean; sourceId?: string; sourceUrl?: string; sourceLicense?: string; nameAr?: string;
}
export interface Dish { id: string; name: string; destinationId: string; description: string; price: number; veg: boolean; where: string; image: string; spice: 0 | 1 | 2 | 3; guideOnly?: boolean }

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;

const BASE_COUNTRIES: Country[] = [
  { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", symbol: "₹", language: "Hindi", blurb: "Palaces, tea hills, spice markets and a thousand festivals." },
  { code: "JP", name: "Japan", flag: "🇯🇵", currency: "JPY", symbol: "¥", language: "Japanese", blurb: "Temples, gardens and seasonal beauty." },
  { code: "ID", name: "Indonesia", flag: "🇮🇩", currency: "IDR", symbol: "Rp", language: "Indonesian", blurb: "Volcanoes, rice terraces and island life." },
  { code: "EG", name: "Egypt", flag: "🇪🇬", currency: "EGP", symbol: "E£", language: "Arabic", blurb: "A starter guide to the Nile, the pyramids and old Cairo." },
];

export const COUNTRIES: Country[] = [...BASE_COUNTRIES, ...sourceCountries.flatMap((country) => isCountryCode(country.code) && !BASE_COUNTRIES.some((c) => c.code === country.code) ? [{ ...country, code: country.code }] : [])];

export const CATEGORIES: { id: Category; label: string; emoji: string }[] = [
  { id: "heritage", label: "Heritage", emoji: "🏛️" },
  { id: "nature", label: "Nature", emoji: "🌿" },
  { id: "food", label: "Food", emoji: "🍛" },
  { id: "market", label: "Markets", emoji: "🧺" },
  { id: "spiritual", label: "Spiritual", emoji: "🕯️" },
  { id: "experience", label: "Experiences", emoji: "✨" },
];

const BASE_DESTINATIONS: Destination[] = [
  { id: "udaipur", name: "Udaipur", country: "IN", region: "Rajasthan", tagline: "The city of lakes", description: "Whitewashed palaces rise from Lake Pichola, rooftop cafés glow at sunset, and narrow lanes hide miniature-painting studios. Udaipur is Rajasthan at its most romantic and unhurried.", image: u("photo-1615836245337-f5b9b2303f10"), gradient: "linear-gradient(150deg, oklch(0.55 0.1 230), oklch(0.75 0.12 60))", lat: 24.5854, lng: 73.7125, bestTime: "Oct – Mar", dailyBudget: 3500, tags: ["Lakes", "Palaces", "Romantic"] },
  { id: "jaipur", name: "Jaipur", country: "IN", region: "Rajasthan", tagline: "The pink city", description: "Terracotta façades, hilltop forts and bazaars piled with block-printed cotton. Jaipur is bold, busy and deeply rewarding for heritage lovers.", image: u("photo-1477587458883-47145ed94245"), gradient: "linear-gradient(150deg, oklch(0.62 0.13 30), oklch(0.78 0.12 70))", lat: 26.9124, lng: 75.7873, bestTime: "Nov – Feb", dailyBudget: 3000, tags: ["Forts", "Bazaars", "Heritage"] },
  { id: "munnar", name: "Munnar", country: "IN", region: "Kerala", tagline: "Tea hills in the clouds", description: "Rolling emerald tea estates, misty mornings and waterfalls in the Western Ghats. Munnar is where you slow down with a cup of something freshly plucked.", image: u("photo-1593693397690-362cb9666fc2"), gradient: "linear-gradient(150deg, oklch(0.5 0.1 160), oklch(0.72 0.1 130))", lat: 10.0889, lng: 77.0595, bestTime: "Sep – May", dailyBudget: 2800, tags: ["Tea", "Hills", "Slow travel"] },
  { id: "cairo", name: "Cairo", country: "EG", region: "Cairo Governorate", tagline: "A thousand minarets", description: "Fatimid gates, Coptic churches and the roar of a megacity on the Nile. Start with Khan el-Khalili and the Egyptian Museum, end with koshari at midnight.", image: u("photo-1572252009286-268acec5ca0a"), gradient: "linear-gradient(150deg, oklch(0.5 0.07 70), oklch(0.72 0.12 60))", lat: 30.0444, lng: 31.2357, bestTime: "Oct – Apr", dailyBudget: 2200, tags: ["History", "Markets", "City"] },
  { id: "giza", name: "Giza", country: "EG", region: "Giza Governorate", tagline: "Where the pyramids stand", description: "The last surviving wonder of the ancient world sits at the edge of the city. Come early for quiet sand and soft light on the Great Pyramid and the Sphinx.", image: u("photo-1503177119275-0aa32b3a9368"), gradient: "linear-gradient(150deg, oklch(0.6 0.1 70), oklch(0.8 0.12 85))", lat: 29.9792, lng: 31.1342, bestTime: "Nov – Feb", dailyBudget: 2000, tags: ["Pyramids", "Desert", "Iconic"] },
  { id: "luxor", name: "Luxor", country: "EG", region: "Upper Egypt", tagline: "The world's greatest open-air museum", description: "Karnak's forest of columns on the east bank, royal tombs on the west, and hot-air balloons drifting over both at dawn.", image: u("photo-1568322445389-f64ac2515020"), gradient: "linear-gradient(150deg, oklch(0.55 0.1 50), oklch(0.75 0.13 75))", lat: 25.6872, lng: 32.6396, bestTime: "Oct – Mar", dailyBudget: 1800, tags: ["Temples", "Nile", "Tombs"] },
];

const p = (o: Place) => o;
const BASE_PLACES: Place[] = [
  p({ id: "hathi-pol", destinationId: "udaipur", name: "Hathi Pol Bazaar", category: "market", description: "Miniature paintings, silver and textiles near the old elephant gate.", image: u("photo-1601961405399-801fb1f34581"), lat: 24.5834, lng: 73.6887, rating: 4.2, hours: 2, cost: 0, tip: "Ask to see artists at work before you buy." }),
  p({ id: "johari-bazaar", destinationId: "jaipur", name: "Johari Bazaar", category: "market", description: "Gemstones, lac bangles and block-printed textiles under pink arcades.", image: u("photo-1524492412937-b28074a5d7da"), lat: 26.9196, lng: 75.8263, rating: 4.3, hours: 2, cost: 0, tip: "Bargain with a smile; start at half the first price." }),
  p({ id: "galta-ji", destinationId: "jaipur", name: "Galta Ji Monkey Temple", category: "spiritual", description: "Temples and sacred tanks tucked into a ravine east of the city.", image: u("photo-1587474260584-136574528ed5"), lat: 26.9167, lng: 75.8589, rating: 4.4, hours: 2, cost: 0, tip: "Keep snacks out of sight — the macaques are quick." }),
  p({ id: "tea-museum", destinationId: "munnar", name: "Tata Tea Museum", category: "experience", description: "See orthodox tea processing and taste fresh brews at a working factory.", image: u("photo-1564890369478-c89ca6d9cde9"), lat: 10.0995, lng: 77.0615, rating: 4.3, hours: 1.5, cost: 200, tip: "The tasting room sells loose-leaf at estate prices." }),
  p({ id: "attukal", destinationId: "munnar", name: "Attukal Waterfalls", category: "nature", description: "A forest trek ending at a tiered monsoon-fed waterfall.", image: u("photo-1544735716-392fe2489ffa"), lat: 10.0647, lng: 77.0442, rating: 4.2, hours: 2, cost: 0, tip: "Wear grippy shoes — the rocks are slick." }),
  p({ id: "al-azhar", destinationId: "cairo", name: "Al-Azhar Mosque", category: "spiritual", description: "Over a thousand years of prayer and scholarship in Fatimid Cairo.", image: u("photo-1572252009286-268acec5ca0a"), lat: 30.0457, lng: 31.2627, rating: 4.7, hours: 1, cost: 0, tip: "Dress modestly; scarves are lent at the door." }),
  p({ id: "great-pyramid", destinationId: "giza", name: "Great Pyramid of Khufu", category: "heritage", description: "4,500 years old and still astonishing up close.", image: u("photo-1503177119275-0aa32b3a9368"), lat: 29.9792, lng: 31.1342, rating: 4.9, hours: 3, cost: 700, tip: "Enter at 8am when the gates open for the coolest air." }),
  p({ id: "sphinx", destinationId: "giza", name: "Great Sphinx", category: "heritage", description: "The enigmatic guardian of the plateau, carved from a single ridge.", image: u("photo-1539650116574-8efeb43e2750"), lat: 29.9753, lng: 31.1376, rating: 4.7, hours: 1, cost: 0, tip: "Included with the plateau ticket." }),
  p({ id: "camel-ride", destinationId: "giza", name: "Desert camel ride", category: "experience", description: "Ride to the panoramic point for the classic nine-pyramid view.", image: u("photo-1600521853186-93b88b3a07b0"), lat: 29.9725, lng: 31.1279, rating: 4.1, hours: 1, cost: 500, tip: "Agree the price and duration before mounting." }),
  p({ id: "karnak", destinationId: "luxor", name: "Karnak Temple", category: "heritage", description: "Ram-headed sphinxes line the approach to Karnak's temple complex; inside, the Great Hypostyle Hall rises with 134 monumental columns.", image: "", lat: 25.7188, lng: 32.6573, rating: 4.9, hours: 3, cost: 600, tip: "Return for the evening sound-and-light show." }),
  p({ id: "balloon", destinationId: "luxor", name: "Sunrise hot-air balloon", category: "experience", description: "Drift over temples, sugarcane fields and the Nile as the sun comes up.", image: u("photo-1507608616759-54f48f0af0ee"), lat: 25.7285, lng: 32.6105, rating: 4.9, hours: 3, cost: 3500, tip: "Flights are cancelled in high wind — keep a spare morning." }),
];

const BASE_DISHES: Dish[] = [
  { id: "dal-baati", name: "Dal baati churma", destinationId: "udaipur", description: "Baked wheat dumplings, five-lentil dal and sweet crumbled churma.", price: 250, veg: true, where: "Natraj Dining Hall", image: u("photo-1585937421612-70a008356fbe"), spice: 2 },
  { id: "laal-maas", name: "Laal maas", destinationId: "jaipur", description: "Fiery mutton curry coloured by Mathania chillies.", price: 450, veg: false, where: "Handi Restaurant", image: u("photo-1631452180519-c014fe946bc7"), spice: 3 },
  { id: "pyaaz-kachori", name: "Pyaaz kachori", destinationId: "jaipur", description: "Flaky fried pastry stuffed with spiced onion — the Jaipur breakfast.", price: 40, veg: true, where: "Rawat Mishthan Bhandar", image: u("photo-1601050690597-df0568f70950"), spice: 2 },
  { id: "kerala-sadya", name: "Kerala sadya", destinationId: "munnar", description: "A banana-leaf feast of rice, sambar, avial and payasam.", price: 300, veg: true, where: "Saravana Bhavan Munnar", image: u("photo-1610192244261-3f33de3f55e4"), spice: 1 },
  { id: "appam-stew", name: "Appam & stew", destinationId: "munnar", description: "Lacy rice pancakes with a coconut-milk vegetable stew.", price: 180, veg: true, where: "Rapsy Restaurant", image: u("photo-1630383249896-424e482df921"), spice: 1 },
  { id: "koshari", name: "Koshari", destinationId: "cairo", description: "Rice, lentils, pasta and chickpeas under tangy tomato and crispy onions.", price: 60, veg: true, where: "Abou Tarek", image: u("photo-1590759668628-05b0fc34bb70"), spice: 2 },
  { id: "ful", name: "Ful medames", destinationId: "giza", description: "Slow-cooked fava beans with cumin, olive oil and baladi bread.", price: 35, veg: true, where: "Felfela", image: u("photo-1547496502-affa22d38842"), spice: 1 },
  { id: "molokhia", name: "Molokhia", destinationId: "luxor", description: "Silky jute-leaf soup with garlic and coriander, served with rice.", price: 120, veg: false, where: "Sofra Restaurant", image: u("photo-1547592180-85f173990554"), spice: 1 },
];

const merge = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
const curatedDestinations = merge(merge(BASE_DESTINATIONS, GEN_DESTINATIONS), egyptDestinations.flatMap((d): Destination[] => isCountryCode(d.country) && !BASE_DESTINATIONS.some((base) => base.name === d.name) ? [{ ...d, country: d.country, image: CATALOG_IMAGES[d.id]?.image ?? d.image }] : []));
const curatedPlaces = merge(merge(BASE_PLACES, GEN_PLACES), egyptPlaces.flatMap((p): Place[] => CATEGORIES.some((c) => c.id === p.category) ? [{ ...p, category: CATEGORIES.find((c) => c.id === p.category)?.id ?? "experience", image: CATALOG_IMAGES[p.id]?.image ?? p.image }] : []));
const imported = importOpenCatalog(curatedDestinations, curatedPlaces, openEntries, COUNTRIES, CATALOG_IMAGES);

/**
 * One place, one card. These eight places were written by hand here and the imported catalogue
 * already carries the same place under its city-prefixed id, so each pair showed up twice in the
 * catalogue. The imported entry stays (it carries the photo's source and licence); the planning
 * details and the wording that only the hand-written copy had are folded into it here, and the
 * hand-written copy is gone.
 */
const DUPLICATE_PLACES: Record<string, { description: string; tip: string; rating: number; hours: number; cost: number }> = {
  "jaipur.amber-fort": { description: "A hilltop fort-palace of red sandstone and marble above Maota Lake, with the glittering Sheesh Mahal.", tip: "Walk up the cobbled path in the cool of the morning.", rating: 4.8, hours: 3, cost: 500 },
  "udaipur.city-palace": { description: "A vast palace complex above Lake Pichola, with courtyards, mirrored halls, balconies and museums.", tip: "Arrive at opening to have the Mor Chowk peacock courtyard to yourself.", rating: 4.7, hours: 3, cost: 300 },
  "munnar.eravikulam": { description: "Protected grassland and shola forest that shelters the endangered Nilgiri tahr, with views to Anamudi peak. The tourism zone at Rajamalai is reached by park buses.", tip: "Closed Feb–Mar for the tahr calving season.", rating: 4.6, hours: 3, cost: 250 },
  "giza.grand-egyptian-museum": { description: "Tutankhamun's treasures and a colossal Ramses II in a vast modern hall near the Giza pyramids. Verify current opening and ticket availability.", tip: "Book a timed ticket online to skip the queue.", rating: 4.8, hours: 4, cost: 1200 },
  "jaipur.hawa-mahal": { description: "The honeycomb Palace of Winds, 953 latticed windows built so royal women could watch street life unseen.", tip: "Best photographed from the café rooftops opposite at sunrise.", rating: 4.6, hours: 1, cost: 200 },
  "cairo.khan-el-khalili": { description: "A medieval souk of brass lamps, spices and perfume bottles, and a good walk through workshops, cafés and busy market lanes.", tip: "Stop for mint tea at El Fishawy café.", rating: 4.5, hours: 2, cost: 0 },
  "munnar.top-station": { description: "The highest point on the Munnar–Kodaikanal road, on the Kerala–Tamil Nadu border, with sweeping views over the Western Ghats and Theni valley on clear days.", tip: "Go before 9am, before the mist rolls in.", rating: 4.5, hours: 2, cost: 0 },
  "udaipur.lake-pichola": { description: "A gentle hour on the water past Jag Mandir as the palaces turn gold.", tip: "Take the last boat before sunset from Rameshwar Ghat.", rating: 4.8, hours: 1, cost: 700 },
  "luxor.valley-of-kings": { description: "Painted royal tombs cut deep into the Theban hills on Luxor's west bank; tomb access depends on current ticket rules.", tip: "Ticket includes three tombs; Seti I is extra and worth it.", rating: 4.8, hours: 4, cost: 750 },
};

export const DESTINATIONS = imported.destinations;
export const PLACES = imported.places
  .filter((place) => place.id !== "wikidata-q26732") // a bare Wikidata stub for Hampi, which the Hampi destination already covers
  .map((place) => {
    const folded = DUPLICATE_PLACES[place.id];
    if (!folded) return place;
    return { ...place, description: folded.description, tip: folded.tip, rating: folded.rating, hours: folded.hours, cost: folded.cost };
  });
export const DISHES: Dish[] = merge(merge(BASE_DISHES, GEN_DISHES), egyptDishes.map((dish): Dish => ({ ...dish, spice: 0 }))).map((dish) => ({ ...dish, image: CATALOG_IMAGES[dish.id]?.image ?? "" }));
export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;
export const countryNameAr = (code: string) => COUNTRY_NAMES_AR[code] ?? countryName(code);
export const destinationById = (id: string) => DESTINATIONS.find((d) => d.id === id);
export const placeById = (id: string) => PLACES.find((p) => p.id === id);
export const placesFor = (destId: string) => PLACES.filter((p) => p.destinationId === destId);
export const countryOf = (destId: string): Country => COUNTRIES.find((c) => c.code === destinationById(destId)?.country) ?? { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", symbol: "₹", language: "Hindi", blurb: "" };

/**
 * US dollars per one unit of each currency in the catalogue. The guide's prices and daily budgets
 * are written in the local currency, so every amount is turned into dollars before it is shown.
 * The rates are fixed on purpose: a price must not drift between two visits to the same page.
 * Taken from open.er-api.com on 26 Dec 2026.
 */
const USD_PER_UNIT: Record<string, number> = {
  USD: 1, EUR: 1.0703521, GBP: 1.27822644, CHF: 1.15847336,
  EGP: 0.0185582, INR: 0.01075793, JPY: 0.00617532, IDR: 0.00005426,
  LKR: 0.00300154, NPR: 0.00672372, THB: 0.02949953, VND: 0.00003848,
  AED: 0.27229408, MVR: 0.06481057, SGD: 0.76975302, AUD: 0.65169591, NZD: 0.53911233,
};

/** A local amount in dollars. Unknown currencies pass through unchanged. */
export const toUsd = (amount: number, currency?: string | null) => amount * (USD_PER_UNIT[(currency ?? "USD").toUpperCase()] ?? 1);

/** A destination's local price in dollars. */
export const usdFor = (amount: number, destId: string) => toUsd(amount, countryOf(destId).currency);

/** Dollars, always with the $ sign and English digit grouping. Small amounts keep their cents. */
export const formatUsd = (amount: number) => {
  const value = Math.abs(amount) >= 100 ? Math.round(amount) : Math.round(amount * 100) / 100;
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

/** Every price on the site is shown in US dollars, whatever the destination's own currency is. */
export const formatMoney = (amount: number, destId: string) => formatUsd(usdFor(amount, destId));
