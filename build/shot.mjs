// node build/shot.mjs <url> <outDir> <width> <height> <scroll positions: px or #id or #id+0.5 (viewport heights)> ...
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const [url, out, w, h, ...pts] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 768, hasTouch: +w < 768 });
await p.setCookie({ name: 'playground_auto_login_already_happened', value: '1', url });
const errs = []; p.on('console', (m) => ['error', 'warn'].includes(m.type()) && errs.push(m.type() + ' ' + m.text().slice(0, 300))); p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
await p.goto(url, { waitUntil: 'load', timeout: 120000 }); await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 2500));
console.log(JSON.stringify(await p.evaluate(() => ({ title: document.title, h: document.body.scrollHeight, over: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 2 && r.width && !e.closest('.ruler,.tbl,.wordmark'); }).slice(0, 5).map((e) => e.className) }))));
for (const s of pts) {
  await p.evaluate((s) => { let y = +s; if (isNaN(y)) { const [id, k] = s.split('+'); y = document.querySelector(id).getBoundingClientRect().top + scrollY + (+k || 0) * innerHeight; } scrollTo({ top: y, behavior: 'instant' }); }, s);
  await new Promise((r) => setTimeout(r, 1500)); await p.screenshot({ path: path.join(out, `${w}_${s.replace(/[#+.]/g, '_')}.jpg`), type: 'jpeg', quality: 72 });
}
console.log('errors:', [...new Set(errs)].join('\n') || 'none'); await b.close();
