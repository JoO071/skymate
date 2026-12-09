import { chromium } from "playwright";
const BASE = process.env.BASE || "https://skymate-taupe.vercel.app";
const tag = process.env.TAG || "before";
const widths = [
  { n: "desktop", w: 1440, h: 900 },
  { n: "tablet", w: 820, h: 1180 },
  { n: "mobile", w: 390, h: 844 },
];
const routes = (process.env.ROUTES || "/assistant").split(",");
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const r of routes) {
  for (const v of widths) {
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
    await ctx.addInitScript(() => {
      const K = "travel-explorer:v1";
      let s = {}; try { s = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
      s.onboarded = true; s.authLanguage = "en"; s.country = "IN";
      localStorage.setItem(K, JSON.stringify(s));
    });
    const page = await ctx.newPage();
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.scrollTo(0, 0));
    const overflow = await page.evaluate(() => ({
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      bodyOverflowX: document.documentElement.scrollWidth > window.innerWidth,
    }));
    const file = `/downloads/chat-${tag}/${r.replace(/\//g, "_") || "root"}-${v.n}.png`;
    await page.screenshot({ path: file });
    console.log(`${r} ${v.n}: overflowX=${overflow.bodyOverflowX} (doc ${overflow.docW} vs win ${overflow.winW}) -> ${file}`);
    await ctx.close();
  }
}
await browser.close();
