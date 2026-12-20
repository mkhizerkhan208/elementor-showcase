// Scroll smoothness: node build/perf.mjs <url> [width] [height] [cpuSlowdown]
// Scrolls the whole page with real wheel/touch input and reports frame times per stretch of the page.
import puppeteer from 'puppeteer-core';
const [url, w = 1440, h = 810, slow = 1] = process.argv.slice(2), phone = +w < 768;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2.5 : 1 });
const c = await p.createCDPSession(); await p.goto(url, { waitUntil: 'load', timeout: 120000 }); await new Promise((r) => setTimeout(r, 3000)); if (+slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: +slow });
await p.evaluate(() => { window.F = []; window.L = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => L.push([Math.round(e.duration), Math.round(scrollY)]))).observe({ entryTypes: ['longtask'] }); let a = performance.now(); const f = (t) => { F.push([t - a, scrollY]); a = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await c.send('Performance.enable'); const m0 = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
if (phone) await p.evaluate((H) => new Promise((r) => { const f = () => { scrollBy({ top: 18, behavior: 'instant' }); scrollY < H - 2 ? requestAnimationFrame(f) : r(); }; f(); }), H);
else for (let y = 0, d = phone ? 500 : 420; y < H; y += d) await c.send('Input.synthesizeScrollGesture', { x: w / 2, y: h * .7, yDistance: -d, speed: 1600, gestureSourceType: phone ? 'touch' : 'mouse', preventFling: true });
const m1 = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
const r = await p.evaluate(() => ({ F, L })), seg = {}; for (const [d, y] of r.F) (seg[Math.min(9, Math.floor(y / H * 10))] ??= []).push(d);
const q = (a, k) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)], all = r.F.map((x) => x[0]), T = all.reduce((x, y) => x + y);
console.log(url, w, 'x' + slow, '| fps', Math.round(all.length / T * 1000), '| p95 ms', Math.round(q(all, .95)), '| worst', Math.round(Math.max(...all)), '| frames >34ms', (all.filter((x) => x > 34).length / all.length * 100).toFixed(1) + '%', '| long tasks', r.L.length, r.L.sort((x, y) => y[0] - x[0]).slice(0, 4).join(' / '));
console.log('  fps by tenth of page:', Object.keys(seg).map((k) => Math.round(1000 / (seg[k].reduce((x, y) => x + y) / seg[k].length))).join(' '), '| script s', (m1.ScriptDuration - m0.ScriptDuration).toFixed(1), 'layout', (m1.LayoutDuration - m0.LayoutDuration).toFixed(1), 'style', (m1.RecalcStyleDuration - m0.RecalcStyleDuration).toFixed(1), 'of', (T / 1000).toFixed(0));
console.log('  worst frames (ms@scrollY):', r.F.filter((x) => x[0] > 40).sort((x, y) => y[0] - x[0]).slice(0, 8).map((x) => Math.round(x[0]) + '@' + Math.round(x[1])).join(' '), '| sections', await p.evaluate(() => [...document.querySelectorAll('section')].map((s) => (s.id || s.className.match(/t-\d{4}/)?.[0]) + ':' + Math.round(s.getBoundingClientRect().top + scrollY)).join(' ')));
await b.close();
