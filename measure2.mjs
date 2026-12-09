import { chromium } from "playwright";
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
    let st = {};
    try { st = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
    st.onboarded = true; st.authLanguage = "en"; st.country = "IN";
    localStorage.setItem(K, JSON.stringify(st));
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3100/assistant/7", { waitUntil: "networkidle" });
  await page.waitForTimeout(1600);
  const m = await page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) };
    };
    const form = box(document.querySelector("form"));
    const bottomNav = box([...document.querySelectorAll("nav")].find((n) => {
      const s = getComputedStyle(n);
      return s.position === "fixed" && n.getBoundingClientRect().bottom > window.innerHeight - 4;
    }));
    const quick = box([...document.querySelectorAll("div")].find((d) => {
      const s = getComputedStyle(d);
      return s.position === "fixed" && (d.getAttribute("aria-label") || "").includes("Quick access");
    }));
    return {
      vh: window.innerHeight,
      vw: window.innerWidth,
      form,
      bottomNav,
      quick,
      docH: document.documentElement.scrollHeight,
      docW: document.documentElement.scrollWidth,
    };
  });
  const clearNav = m.form && m.bottomNav ? m.form.bottom <= m.bottomNav.top : "n/a";
  const clearQuick = m.form && m.quick ? m.form.bottom <= m.quick.top : "n/a";
  console.log(
    `${v.n}: composer bottom=${m.form?.bottom} height=${m.form?.height} | bottom nav top=${m.bottomNav?.top} | quick-access top=${m.quick?.top} | clears nav=${clearNav} clears quick=${clearQuick} | overflowX=${m.docW > m.vw}`,
  );
  await ctx.close();
}
await browser.close();
