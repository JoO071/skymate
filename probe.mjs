import { chromium } from "playwright";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("request", (r) => {
  if (r.method() !== "GET" && r.url().includes("localhost:3100")) {
    console.log("REQ", r.method(), r.url().slice(0, 120), "| headers:", JSON.stringify(Object.keys(r.headers())), "| body:", (r.postData() || "").slice(0, 160));
  }
});
await page.goto("http://localhost:3100/assistant/7", { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
await browser.close();
