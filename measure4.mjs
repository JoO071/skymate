import { chromium } from "playwright";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const v of [{ n: "mobile", w: 390, h: 844 }, { n: "tablet", w: 820, h: 1180 }, { n: "desktop", w: 1440, h: 900 }]) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h } });
  await ctx.addInitScript(() => {
    const K = "travel-explorer:v1";
    let st = {}; try { st = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
    st.onboarded = true; st.authLanguage = "en"; st.country = "IN";
    localStorage.setItem(K, JSON.stringify(st));
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3100/assistant/7", { waitUntil: "networkidle" });
  await page.waitForTimeout(1600);
  const m = await page.evaluate(() => {
    const b = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; };
    const quick = b([...document.querySelectorAll("div")].find((d) => getComputedStyle(d).position === "fixed" && (d.getAttribute("aria-label") || "").includes("Quick access")));
    const bubbles = [...document.querySelectorAll("div.rounded-2xl.bg-primary")].map(b).filter(Boolean);
    const widest = bubbles.sort((x, y) => y.right - x.right)[0] || null;
    const form = b(document.querySelector("form"));
    const nav = b([...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed" && n.getBoundingClientRect().bottom > window.innerHeight - 4));
    return { vh: window.innerHeight, form, nav, quick, widest, count: bubbles.length };
  });
  console.log(`${v.n}: bubbles=${m.count} widest right=${m.widest?.right} bottom=${m.widest?.bottom} | quick left=${m.quick?.left} top=${m.quick?.top} | composer.bottom=${m.form?.bottom} nav.top=${m.nav?.top ?? "-"} | bubble clears button: ${m.widest && m.quick ? (m.widest.bottom <= m.quick.top || m.widest.right <= m.quick.left) : "n/a"}`);
  await ctx.close();
}
await browser.close();
