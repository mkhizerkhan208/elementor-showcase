// Checks the live previews: node build/live.mjs <outDir>
import fs from 'node:fs'; import puppeteer from 'puppeteer-core';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars', ...(process.env.CHROME_ARGS ? [process.env.CHROME_ARGS] : [])] });
for (const s of ['sollaus', 'pipwire']) for (const [w, h] of [[1440, 810], [390, 844]]) {
  const p = await b.newPage(), bad = []; await p.setViewport({ width: w, height: h, isMobile: w < 768, hasTouch: w < 768 });
  p.on('console', (m) => { if (['error', 'warn'].includes(m.type())) bad.push(m.text().slice(0, 140)); }); p.on('pageerror', (e) => bad.push('JS ' + e.message)); p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await p.goto(`https://${s}.axelinksystems.com/`, { waitUntil: 'networkidle2', timeout: 90000 });
  const t = await p.evaluate(() => ({ load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime), over: document.documentElement.scrollWidth - innerWidth, admin: !!document.querySelector('#wpadminbar') }));
  await new Promise((r) => setTimeout(r, 2500)); await p.screenshot({ path: `${out}/${s}_${w}.jpg`, type: 'jpeg', quality: 80 });
  const faq = await p.evaluate(async () => { const q = [...document.querySelectorAll('.elementor-tab-title')].find((e) => !e.classList.contains('elementor-active')); if (!q) return 'none'; q.scrollIntoView({ block: 'center', behavior: 'instant' }); q.click(); await new Promise((r) => setTimeout(r, 900)); return q.classList.contains('elementor-active'); });
  const form = await p.evaluate(async (s) => { const r = await fetch(`/wp-json/${s}/v1/enquiry`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Test', email: 'test@example.com' }) }); return r.status; }, s);
  console.log(s, w, JSON.stringify(t), 'faq', faq, 'form', form, 'problems', JSON.stringify(bad)); await p.close();
}
await b.close();
