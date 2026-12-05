// Shared translation contract and deterministic offline phrase fallback.
// Online requests use translation.functions.ts; no external keys or requests here.
export interface TranslateRequest { text: string; from: string; to: string }
export interface TranslateResult { text: string; mode: "demo" | "live"; detected?: string }
export interface TranslationService { translate(req: TranslateRequest): Promise<TranslateResult> }

const PHRASES: Record<string, Record<string, string>> = {
  "hello": { ar: "مرحبا", hi: "नमस्ते", fr: "Bonjour", es: "Hola", de: "Hallo" },
  "thank you": { ar: "شكرا", hi: "धन्यवाद", fr: "Merci", es: "Gracias", de: "Danke" },
  "how much is this?": { ar: "بكم هذا؟", hi: "यह कितने का है?", fr: "Combien ça coûte ?", es: "¿Cuánto cuesta?", de: "Wie viel kostet das?" },
  "where is the train station?": { ar: "أين محطة القطار؟", hi: "रेलवे स्टेशन कहाँ है?", fr: "Où est la gare ?", es: "¿Dónde está la estación de tren?", de: "Wo ist der Bahnhof?" },
  "i am vegetarian": { ar: "أنا نباتي", hi: "मैं शाकाहारी हूँ", fr: "Je suis végétarien", es: "Soy vegetariano", de: "Ich bin Vegetarier" },
  "the bill, please": { ar: "الحساب من فضلك", hi: "बिल दीजिए", fr: "L'addition, s'il vous plaît", es: "La cuenta, por favor", de: "Die Rechnung, bitte" },
};
const REVERSE: Record<string, string> = {};
for (const [en, map] of Object.entries(PHRASES)) for (const v of Object.values(map)) REVERSE[v.toLowerCase()] = en;

export const PHRASE_SUGGESTIONS = Object.keys(PHRASES).map((p) => (p[0] ?? "").toUpperCase() + p.slice(1));

export const demoTranslator: TranslationService = {
  async translate({ text, from, to }) {
    await new Promise((r) => setTimeout(r, 350));
    const key = text.trim().toLowerCase();
    if (!key) return { text: "", mode: "demo" };
    if (from === to) return { text, mode: "demo" };
    const english = from === "en" ? key : REVERSE[key];
    if (english) {
      if (to === "en") return { text: (english[0] ?? "").toUpperCase() + english.slice(1), mode: "demo" };
      const hit = PHRASES[english]?.[to];
      if (hit) return { text: hit, mode: "demo" };
    }
    if (key === "fail") throw new Error("Demo translation failed");
    throw new Error("Phrase not in the offline demo phrasebook. Live translation is not configured.");
  },
};

const RAW = "af Afrikaans|sq Albanian|am Amharic|ar Arabic|hy Armenian|as Assamese|ay Aymara|az Azerbaijani|bm Bambara|eu Basque|be Belarusian|bn Bengali|bho Bhojpuri|bs Bosnian|bg Bulgarian|ca Catalan|ceb Cebuano|ny Chichewa|zh Chinese (Simplified)|zh-TW Chinese (Traditional)|co Corsican|hr Croatian|cs Czech|da Danish|dv Dhivehi|doi Dogri|nl Dutch|en English|eo Esperanto|et Estonian|ee Ewe|tl Filipino|fi Finnish|fr French|fy Frisian|gl Galician|ka Georgian|de German|el Greek|gn Guarani|gu Gujarati|ht Haitian Creole|ha Hausa|haw Hawaiian|he Hebrew|hi Hindi|hmn Hmong|hu Hungarian|is Icelandic|ig Igbo|ilo Ilocano|id Indonesian|ga Irish|it Italian|ja Japanese|jv Javanese|kn Kannada|kk Kazakh|km Khmer|rw Kinyarwanda|gom Konkani|ko Korean|kri Krio|ku Kurdish|ckb Kurdish (Sorani)|ky Kyrgyz|lo Lao|la Latin|lv Latvian|ln Lingala|lt Lithuanian|lg Luganda|lb Luxembourgish|mk Macedonian|mai Maithili|mg Malagasy|ms Malay|ml Malayalam|mt Maltese|mi Maori|mr Marathi|mni Meiteilon|lus Mizo|mn Mongolian|my Myanmar (Burmese)|ne Nepali|no Norwegian|or Odia|om Oromo|ps Pashto|fa Persian|pl Polish|pt Portuguese|pa Punjabi|qu Quechua|ro Romanian|ru Russian|sm Samoan|sa Sanskrit|gd Scots Gaelic|nso Sepedi|sr Serbian|st Sesotho|sn Shona|sd Sindhi|si Sinhala|sk Slovak|sl Slovenian|so Somali|es Spanish|su Sundanese|sw Swahili|sv Swedish|tg Tajik|ta Tamil|tt Tatar|te Telugu|th Thai|ti Tigrinya|ts Tsonga|tr Turkish|tk Turkmen|ak Twi|uk Ukrainian|ur Urdu|ug Uyghur|uz Uzbek|vi Vietnamese|cy Welsh|xh Xhosa|yi Yiddish|yo Yoruba|zu Zulu";
export const LANGUAGES = RAW.split("|").map((s) => { const i = s.indexOf(" "); return { code: s.slice(0, i), name: s.slice(i + 1) }; });
export const languageName = (code: string) => code === "auto" ? "Detect language" : LANGUAGES.find((l) => l.code === code)?.name ?? code;
export const RTL = new Set(["ar", "he", "fa", "ur", "ps", "sd", "ug", "yi", "ckb", "dv"]);
