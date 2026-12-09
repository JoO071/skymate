import { chromium } from "playwright";
const widths = [{ n: "tablet", w: 820, h: 1180 }, { n: "mobile", w: 390, h: 844 }];
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const v of widths) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
  await ctx.addInitScript(() => {
    const K = "travel-explorer:v1";
    let st = {}; try { st = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
    st.onboarded = true; st.authLanguage = "en"; st.country = "IN";
    localStorage.setItem(K, JSON.stringify(st));
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3100/assistant/7", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => {
    const q = (sel) => document.querySelector(sel)?.getBoundingClientRect() ?? null;
    const form = document.querySelector("form");
    const dock = [...document.querySelectorAll("div,nav")].find((el) => {
      const s = getComputedStyle(el);
      return s.position === "fixed" && el.getBoundingClientRect().bottom >= window.innerHeight - 2 && el.getBoundingClientRect().height > 40 && el.getBoundingClientRect().width > window.innerWidth * 0.5;
    });
    const r = (x) => x ? { top: Math.round(x.top), bottom: Math.round(x.bottom), height: Math.round(x.height), left: Math.round(x.left), right: Math.round(x.right) } : null;
    return { vw: window.innerWidth, vh: window.innerHeight, form: r(form), dock: r(dock?.getBoundingClientRect()), panel: r(q("main > div > div:last-child > div")), docH: document.documentElement.scrollHeight };
  });
  console.log(v.n, JSON.stringify(m));
  await ctx.close();
}
await browser.close();
