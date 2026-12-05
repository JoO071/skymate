import { RATE_TO_USD, bestMonths, countries, destinations, dishes, formatMoney, getCountry, places, placeCost } from "../data";
import type { Destination } from "../data/types";
import { phraseLanguages } from "../data/phrases";
import type { Messages } from "../i18n/en";

type Strings = Messages["assistant"];

export interface GuideStats {
  saved: number;
  visited: number;
  trips: number;
  phrases: number;
}

export interface GuideContext {
  home: string;
  lastDestinationId?: string;
  stats: GuideStats;
}

export interface GuideReply {
  text: string;
  /** Set when the answer is about one destination, so the next question can carry it over. */
  destinationId?: string;
}

const norm = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\u064b-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();

const has = (text: string, pattern: RegExp) => pattern.test(text);

const byName = (a: Destination, b: Destination) => b.name.length - a.name.length;

/** Destinations whose name, region or country appears in the question, longest match first. */
function destinationsIn(text: string): Destination[] {
  const hits: Destination[] = [];
  for (const destination of [...destinations].sort(byName)) {
    const name = norm(destination.name);
    const bare = name.startsWith("ال") ? name.slice(2) : name;
    if ((name.length > 2 && text.includes(name)) || (bare.length >= 4 && text.includes(bare))) hits.push(destination);
  }
  const unique = hits.filter((destination, index) => hits.findIndex((other) => other.id === destination.id) === index);
  if (unique.length) return unique;
  // Fall back to a region ("Rajasthan") or a country ("Japan") named in the question.
  const region = destinations.find((destination) => destination.region && norm(destination.region).length > 3 && text.includes(norm(destination.region)));
  if (region) return [region];
  const country = countries.find((c) => norm(c.name).length > 2 && text.includes(norm(c.name)));
  if (country) return destinations.filter((destination) => destination.country === country.code).slice(0, 3);
  return [];
}

const topPlaces = (destinationId: string, count = 4) =>
  places.filter((place) => place.destinationId === destinationId).sort((a, b) => b.rating - a.rating).slice(0, count);

const dishesOf = (destinationId: string, count = 4) => dishes.filter((dish) => dish.destinationId === destinationId).slice(0, count);

const listNames = (items: { name: string }[], fallback: string) => (items.length ? items.map((item) => item.name).join(", ") : fallback);

const monthNames = (months: number[], strings: Strings) => months.map((month) => strings.months[month - 1] ?? month).join(", ");

const monthsText = (destination: Destination, strings: Strings) => {
  const months = bestMonths[destination.id];
  return destination.bestTime || (months ? monthNames(months, strings) : strings.noSeason);
};

const COUNTRY_NAME: Record<string, string> = { USD: "US dollar", EUR: "euro", GBP: "pound", EGP: "Egyptian pound", INR: "rupee", JPY: "yen", IDR: "rupiah", SAR: "riyal", AED: "dirham" };

/** Codes the guide can convert between, in the order it lists them. */
const CODES = Object.keys(RATE_TO_USD);

function currencyAnswer(text: string, strings: Strings): GuideReply | null {
  if (!has(text, /convert|exchange|rate|كم يساوي|حوّل|حول|سعر الدولار|سعر اليورو|بالجنيه|بالدولار|بالريال/)) return null;
  const amountMatch = text.match(/(\d+(?:[.,]\d+)?)/);
  const amount = amountMatch ? Number(amountMatch[1].replace(",", ".")) : 100;
  const found = CODES.filter((code) => new RegExp(`\\b${code.toLowerCase()}\\b`).test(text));
  const named: Record<string, string> = { dollar: "USD", دولار: "USD", euro: "EUR", يورو: "EUR", pound: "GBP", جنيه: "EGP", "جنيه مصري": "EGP", rupee: "INR", روبية: "INR", yen: "JPY", ين: "JPY", riyal: "SAR", ريال: "SAR", dirham: "AED", درهم: "AED", rupiah: "IDR" };
  for (const [word, code] of Object.entries(named)) if (text.includes(norm(word)) && !found.includes(code)) found.push(code);
  const from = found[0];
  const to = found[1] ?? (from === "USD" ? (getCountry(destinations[0].country)?.currency ?? "EGP") : "USD");
  if (!from) return null;
  const value = (amount * (RATE_TO_USD[from] ?? 1)) / (RATE_TO_USD[to] ?? 1);
  return { text: strings.currency.replace("{amount}", String(amount)).replace("{from}", from).replace("{to}", to).replace("{value}", value < 10 ? value.toFixed(2) : Math.round(value).toLocaleString("en-US")) };
}

const INTERESTS: { pattern: RegExp; tags: string[]; label: keyof Strings["interests"] }[] = [
  { pattern: /beach|sea|island|شاطي|شاطئ|بحر|جزير/, tags: ["Beach", "Island", "Coast", "Lagoon", "Snorkelling"], label: "beaches" },
  { pattern: /mountain|hill|cold|snow|جبل|جبال|برد|تلج/, tags: ["Mountain", "Hills", "Himalaya", "Alps", "Trek"], label: "mountains" },
  { pattern: /history|historic|ancient|heritage|temple|fort|تاريخ|اثار|معبد|قلعه|حضاره|pyramid|اهرام/, tags: ["Heritage", "History", "Temple", "Fort", "Palace", "Ancient"], label: "history" },
  { pattern: /nature|waterfall|lake|forest|wildlife|طبيعه|شلال|بحيره|غابه|حياه بريه/, tags: ["Nature", "Lake", "Waterfall", "Forest", "Wildlife", "Garden"], label: "nature" },
  { pattern: /food|eat|cuisine|street food|اكل|مطعم|طبخ/, tags: ["Food", "Street food", "Market"], label: "food" },
  { pattern: /city|shopping|market|nightlife|مدينه|سوق|تسوق/, tags: ["City", "Market", "Bazaar", "Shopping"], label: "cities" },
  { pattern: /desert|صحرا/, tags: ["Desert", "Dunes"], label: "desert" },
  { pattern: /romantic|honeymoon|رومانسي|شهر عسل/, tags: ["Romantic", "Lakes", "Sunset"], label: "romantic" },
];

function interestAnswer(text: string, strings: Strings): GuideReply | null {
  if (!has(text, /where should i go|suggest|recommend|ideas|اروح فين|ترشح|اقترح|فين اروح|احسن مكان/)) return null;
  const interest = INTERESTS.find((entry) => entry.pattern.test(text));
  const pool = destinations
    .map((destination) => {
      const tags = destination.tags.map((tag) => tag.toLowerCase());
      const prose = (destination.tagline + " " + destination.description).toLowerCase();
      const score = interest
        ? interest.tags.filter((tag) => tags.some((value) => value.includes(tag.toLowerCase())) || prose.includes(tag.toLowerCase())).length
        : 0;
      const top = topPlaces(destination.id, 1)[0];
      return { destination, score, rating: top?.rating ?? 0 };
    })
    .filter((row) => (interest ? row.score > 0 : true))
    .sort((a, b) => b.score - a.score || b.rating - a.rating);
  // One pick per country first, so a suggestion list never reads as a single country's list.
  const picked: typeof pool = [];
  for (const row of pool) {
    if (picked.length === 4) break;
    if (!picked.some((other) => other.destination.country === row.destination.country)) picked.push(row);
  }
  for (const row of pool) {
    if (picked.length === 4) break;
    if (!picked.includes(row)) picked.push(row);
  }
  pool.length = 0;
  pool.push(...picked);
  if (!pool.length) return { text: strings.noInterest };
  const lines = pool.map((row) => {
    const budget = row.destination.dailyBudget > 0 ? ` (${formatMoney(row.destination.dailyBudget)}/${strings.perDay})` : "";
    return `• ${row.destination.name}, ${getCountry(row.destination.country)?.name ?? ""} — ${row.destination.tagline || monthsText(row.destination, strings)}${budget}`;
  });
  return { text: `${interest ? strings.forInterest.replace("{interest}", strings.interests[interest.label]) : strings.topPicks}\n${lines.join("\n")}` };
}

function compareAnswer(text: string, strings: Strings): GuideReply | null {
  if (!has(text, /compare|versus|\bvs\b|ولا|مقارن|افضل بين|احسن بين|قارن/)) return null;
  const found = destinationsIn(text);
  if (found.length < 2) return null;
  const [a, b] = found;
  const line = (destination: Destination) => {
    const top = topPlaces(destination.id, 2);
    const dish = dishesOf(destination.id, 1)[0];
    return strings.compareRow
      .replace("{city}", destination.name)
      .replace("{country}", getCountry(destination.country)?.name ?? "")
      .replace("{budget}", destination.dailyBudget > 0 ? `${formatMoney(destination.dailyBudget)}/${strings.perDay}` : strings.noBudgetShort)
      .replace("{best}", monthsText(destination, strings))
      .replace("{places}", listNames(top, strings.none))
      .replace("{dish}", dish?.name ?? strings.none);
  };
  const cheaper = (a.dailyBudget || Infinity) <= (b.dailyBudget || Infinity) ? a : b;
  return { text: `${line(a)}\n\n${line(b)}\n\n${strings.compareVerdict.replace("{city}", cheaper.name)}`, destinationId: a.id };
}

const LANGUAGE_ALIASES: Record<string, string[]> = {
  hi: ["hindi", "الهندية", "هندي"],
  ja: ["japanese", "اليابانية", "ياباني"],
  id: ["indonesian", "الاندونيسية", "اندونيسي"],
  ar: ["arabic", "العربية", "عربي"],
  de: ["german", "الالمانية", "الماني"],
};

const PHRASE_ALIASES: Record<string, string[]> = {
  Hello: ["hello", "مرحبا", "اهلا", "سلام"],
  "Thank you": ["thank you", "thanks", "شكرا"],
  "How much is this?": ["how much", "بكام", "كم سعر"],
  "Where is the toilet?": ["toilet", "الحمام", "حمام"],
  "No spice, please": ["no spice", "من غير حار", "بدون حار", "مش حار"],
};

function phraseAnswer(text: string, strings: Strings): GuideReply | null {
  if (!has(text, /how do i say|how to say|say .* in|بالعربي|بالانجليزي|ازاي اقول|كيف اقول|اقول/)) return null;
  const language = phraseLanguages.find((entry) => (LANGUAGE_ALIASES[entry.code] ?? [entry.name]).some((alias) => text.includes(norm(alias))) || text.includes(entry.code));
  const phrase = language?.phrases.find((entry) => (PHRASE_ALIASES[entry.en] ?? [entry.en]).some((alias) => text.includes(norm(alias).replace(/\?/g, ""))));
  if (language && phrase) {
    const name = strings.languageNames[language.code as keyof Strings["languageNames"]] ?? language.name;
    return { text: strings.phraseSay.replace("{en}", phrase.en).replace("{language}", name).replace("{text}", phrase.text) };
  }
  const names = phraseLanguages.map((entry) => entry.name).join(", ");
  return { text: strings.phraseList.replace("{languages}", names) };
}

export function answerGuide(question: string, context: GuideContext, strings: Strings): GuideReply {
  const text = norm(question);
  if (!text) return { text: strings.help };

  const home = destinations.find((destination) => destination.country === context.home) ?? destinations[0];
  const carried = context.lastDestinationId ? destinations.find((destination) => destination.id === context.lastDestinationId) : undefined;
  const found = destinationsIn(text);
  const destination = found[0] ?? carried ?? home;

  if (has(text, /^(hi|hey|hello|salam|سلام|هاي|اهلا|أهلا|ازيك)/)) return { text: strings.greet.replace("{city}", destination.name), destinationId: destination.id };

  if (has(text, /what can you|who are you|help me|بتعمل ايه|تقدر تعمل ايه|مين انت|مساعده|ساعدني/)) return { text: strings.help };

  const stats = context.stats;
  if (has(text, /what did i save|my saved|bucket|قايمتي|المحفوظ|قايمه الامنيات/)) return { text: strings.stats.replace("{saved}", String(stats.saved)).replace("{visited}", String(stats.visited)).replace("{trips}", String(stats.trips)).replace("{phrases}", String(stats.phrases)) };

  if (has(text, /weather|forecast|حاله الجو|الطقس|الجو/)) return { text: strings.weatherOffline };

  const compare = compareAnswer(text, strings);
  if (compare) return compare;

  const currency = currencyAnswer(text, strings);
  if (currency) return currency;

  const phrase = phraseAnswer(text, strings);
  if (phrase) return phrase;

  const interest = interestAnswer(text, strings);
  if (interest) return interest;

  if (has(text, /cheap|budget|affordable|رخيص|ارخص|اقتصادي/) && !found.length) {
    const sorted = destinations.filter((destination) => destination.dailyBudget > 0).sort((a, b) => a.dailyBudget - b.dailyBudget);
    const cheapest: Destination[] = [];
    for (const destination of sorted) {
      if (cheapest.length === 5) break;
      if (!cheapest.some((other) => other.country === destination.country)) cheapest.push(destination);
    }
    return { text: strings.cheapest + "\n" + cheapest.map((destination) => `• ${destination.name}, ${getCountry(destination.country)?.name ?? ""} — ${formatMoney(destination.dailyBudget)}/${strings.perDay}`).join("\n") };
  }

  const food = has(text, /eat|food|dish|restaurant|اكل|أكل|مطعم|يطبخ/);
  const when = has(text, /best time|when to|season|month|افضل وقت|امتي|موسم|شهر/);
  const cost = has(text, /cost|budget|price|expensive|how much|per day|daily|بكام|تكلفه|ميزانيه|سعر/);
  const see = has(text, /see|visit|do|places|attractions|اشوف|ازور|اماكن|اعمل|جذب/);
  const where = has(text, /where is|which country|فين|بلد|دوله/);

  if (food) {
    const list = dishesOf(destination.id);
    if (!list.length) return { text: strings.noDishes.replace("{city}", destination.name), destinationId: destination.id };
    return { text: strings.food.replace("{city}", destination.name) + " " + list.map((dish) => `${dish.name}${dish.where ? ` (${dish.where})` : ""}`).join(", ") + ".", destinationId: destination.id };
  }
  if (when) {
    const months = bestMonths[destination.id];
    return { text: strings.bestTime.replace("{city}", destination.name).replace("{best}", monthsText(destination, strings)) + (months ? ` ${strings.bestMonthsHint.replace("{months}", monthNames(months, strings))}` : ""), destinationId: destination.id };
  }
  if (cost) {
    if (!destination.dailyBudget) return { text: strings.noBudget.replace("{city}", destination.name), destinationId: destination.id };
    return { text: strings.budget.replace("{city}", destination.name).replace("{budget}", formatMoney(destination.dailyBudget)), destinationId: destination.id };
  }
  if (where) {
    const country = getCountry(destination.country);
    return { text: strings.where.replace("{city}", destination.name).replace("{region}", destination.region || "—").replace("{country}", country?.name ?? ""), destinationId: destination.id };
  }
  if (see || found.length) {
    const list = topPlaces(destination.id);
    if (!list.length) return { text: strings.noPlaces.replace("{city}", destination.name), destinationId: destination.id };
    return { text: strings.topPlaces.replace("{city}", destination.name) + " " + list.map((place) => `${place.name} (${placeCost(place)}${place.hours >= 1 ? ", " + strings.hoursShort.replace("{hours}", String(place.hours)) : ""})`).join(", ") + ".", destinationId: destination.id };
  }

  // Nothing matched: name the destination we do have, and offer the ways to ask.
  const example = destinations[0]?.name ?? "";
  return { text: strings.unknown.replace("{example}", example) };
}
