import { chromium } from "playwright";
const widths = [{ n: "desktop", w: 1440, h: 900 }, { n: "tablet", w: 820, h: 1180 }, { n: "mobile", w: 390, h: 844 }];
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
  await page.waitForTimeout(1600);
  const m = await page.evaluate(() => {
    const b = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; };
    const form = b(document.querySelector("form"));
    const nav = b([...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed" && n.getBoundingClientRect().bottom > window.innerHeight - 4));
    const quick = b([...document.querySelectorAll("div")].find((d) => getComputedStyle(d).position === "fixed" && (d.getAttribute("aria-label") || "").includes("Quick access")));
    const bubbles = [...document.querySelectorAll(".bg-primary")].map((el) => b(el)).filter(Boolean);
    const widest = bubbles.sort((x, y) => y.right - x.right)[0] || null;
    return { vh: window.innerHeight, form, nav, quick, widest, docW: document.documentElement.scrollWidth, vw: window.innerWidth };
  });
  const clearsNav = m.form && m.nav ? m.form.bottom <= m.nav.top : "n/a";
  const clearsQuick = m.form && m.quick ? m.form.bottom <= m.quick.top : "n/a";
  const bubbleClear = m.widest && m.quick ? (m.widest.bottom <= m.quick.top ? "above the button" : `overlaps vertically; right=${m.widest.right} vs quick.left=${m.quick.left}`) : "n/a";
  console.log(`${v.n}: composer.bottom=${m.form?.bottom} nav.top=${m.nav?.top ?? "-"} quick.top=${m.quick?.top ?? "-"} clearsNav=${clearsNav} clearsQuick=${clearsQuick} | widestBubble right=${m.widest?.right} bottom=${m.widest?.bottom} -> ${bubbleClear} | overflowX=${m.docW > m.vw}`);
  await ctx.close();
}
await browser.close();
