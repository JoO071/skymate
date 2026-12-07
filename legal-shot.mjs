import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
async function shot(path, route, lang) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 2, locale: 'en-US' });
  const page = await ctx.newPage();
  if (lang === 'ar') await page.addInitScript(() => localStorage.setItem('travel-explorer:v1', JSON.stringify({ authLanguage: 'ar', onboarded: true, country: 'IN', theme: 'light' })));
  await page.goto('http://127.0.0.1:3100' + route, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path, fullPage: true });
  console.log(path, await page.title());
  await ctx.close();
}
await shot('/downloads/skymate-privacy-en.png', '/privacy', 'en');
await shot('/downloads/skymate-privacy-ar.png', '/privacy', 'ar');
await shot('/downloads/skymate-terms-en.png', '/terms', 'en');
await shot('/downloads/skymate-terms-ar.png', '/terms', 'ar');
await browser.close();
