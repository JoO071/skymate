import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => { const K="travel-explorer:v1"; let s={}; try{s=JSON.parse(localStorage.getItem(K)||"{}")}catch{}; s.onboarded=true; s.authLanguage="en"; s.country="IN"; localStorage.setItem(K, JSON.stringify(s)); });
const p = await ctx.newPage();
await p.goto("http://localhost:3100/map", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
const res = await p.evaluate(() => {
  const clipped = (el) => { let n = el.parentElement; while (n) { if (getComputedStyle(n).overflowX !== "visible") return true; n = n.parentElement; } return false; };
  const bad = [...document.querySelectorAll("body *")].filter((el) => { const r = el.getBoundingClientRect(); return r.right > 392 && r.width > 0 && !clipped(el); });
  const chain = [];
  let n = bad[0];
  for (let i = 0; i < 5 && n; i++) { const r = n.getBoundingClientRect(); chain.push(`${n.tagName}.${(n.className||"").toString().slice(0,50)} [${Math.round(r.left)}..${Math.round(r.right)}]`); n = n.parentElement; }
  return { count: bad.length, chain, bodyW: document.body.scrollWidth };
});
console.log(JSON.stringify(res, null, 1));
await b.close();
