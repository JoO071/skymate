import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const TAG = process.env.TAG || "after";
const convos = [
  { id: 7, title: "Visa for India as an Egyptian", createdAtUtc: "2026-12-07T10:00:00Z" },
  { id: 6, title: "Cairo to Luxor on a budget", createdAtUtc: "2026-12-06T10:00:00Z" },
  { id: 5, title: "Packing for Munnar in December", createdAtUtc: "2026-12-05T10:00:00Z" },
  { id: 4, title: null, createdAtUtc: "2026-12-04T10:00:00Z" },
];
const messages = [
  { id: 1, role: "user", content: "I am Egyptian and flying to Delhi next week. Do I need a visa before I land?", createdAtUtc: "2026-12-07T10:01:00Z" },
  { id: 2, role: "assistant", content: "Yes. Egyptian passport holders need a visa **before** travelling to India, and the tourist e-visa is the usual route.\n\n- Apply at the official Indian e-visa site, not through an agent.\n- Standard processing is about 3 working days, so apply today if you fly next week.\n- You need a passport photo, your passport data page and a return ticket.\n\nCarry a printed copy of the approval with your passport; airline staff in Cairo often ask for it at check-in.", createdAtUtc: "2026-12-07T10:01:20Z" },
  { id: 3, role: "user", content: "What does it cost?", createdAtUtc: "2026-12-07T10:02:00Z" },
  { id: 4, role: "assistant", content: "The 30-day tourist e-visa fee is around 25 USD for most nationalities, plus the card processing fee. Pay only on the official government site, and keep the receipt PDF with your documents.", createdAtUtc: "2026-12-07T10:02:15Z" },
];
const envelope = (data) => ({ ok: true, data: JSON.stringify(data), connected: true });
const widths = [
  { n: "desktop", w: 1440, h: 900 },
  { n: "tablet", w: 820, h: 1180 },
  { n: "mobile", w: 390, h: 844 },
];
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const v of widths) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
  await ctx.addInitScript(() => {
    const K = "travel-explorer:v1";
    let s = {}; try { s = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
    s.onboarded = true; s.authLanguage = "en"; s.country = "IN";
    localStorage.setItem(K, JSON.stringify(s));
  });
  const page = await ctx.newPage();
  await page.route("**/*", async (route) => {
    const req = route.request();
    if (req.method() !== "POST") return route.continue();
    const body = req.postData() || "";
    if (!body.includes('"op"')) return route.continue();
    let op = "", payload = {};
    try { const parsed = JSON.parse(body); payload = parsed.data ?? parsed; op = payload.op ?? ""; } catch {}
    let data = null;
    if (op === "session") data = { user: { id: 12, firstName: "Joo", lastName: "Joo", email: "yousefibraheam5@gmail.com" }, roles: ["User"] };
    else if (op === "conversations") data = convos;
    else if (op === "conversationMessages") data = messages;
    else if (op === "sendChatMessage") data = { userMessage: messages[0], assistantMessage: messages[1] };
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(op === "session" ? envelope(data) : envelope(data)) });
  });
  for (const path of ["/assistant/7", "/assistant"]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(1800);
    const file = `/downloads/chat-${TAG}/${path.replace(/\//g, "_")}-${v.n}.png`;
    await page.screenshot({ path: file });
    const m = await page.evaluate(() => ({ docW: document.documentElement.scrollWidth, winW: window.innerWidth, docH: document.documentElement.scrollHeight, winH: window.innerHeight }));
    console.log(`${path} ${v.n}: overflowX=${m.docW > m.winW} pageScroll=${m.docH > m.winH} -> ${file}`);
  }
  await ctx.close();
}
await browser.close();
