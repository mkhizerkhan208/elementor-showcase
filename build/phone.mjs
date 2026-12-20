// Phone checks with touch input: node build/phone.mjs <outDir>
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs';
const out = process.argv[2], wait = (t) => new Promise((r) => setTimeout(r, t)); fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
const SOL = 'http://127.0.0.1:9411', PIP = 'http://127.0.0.1:9410';
const txt = (p, q) => p.$eval(q, (e) => e.textContent.trim().replace(/\s+/g, ' ')), becomes = (p, q, re, ms = 8000) => p.waitForFunction((q, re) => new RegExp(re).test(document.querySelector(q).textContent), { timeout: ms }, q, re);
const site = async (n, U, w, h, run) => {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.bringToFront();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(U + '/?clean=1', { waitUntil: 'load', timeout: 120000 }); await p.evaluate(() => document.fonts.ready); await wait(800);
  const at = async (y) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await wait(850); }; // the scene eases to its new hour
  const to = async (q) => at(await p.$eval(q, (e) => { const r = e.getBoundingClientRect(); return r.top + scrollY - Math.max(20, (innerHeight - r.height) / 2); }));
  const tap = async (q, i = 0) => (await p.$$(q))[i].tap();
  const info = await p.evaluate(() => {
    const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
    return {
      width: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth, height: document.body.scrollHeight,
      smallTargets: [...document.querySelectorAll('a,button,input,select,summary')].filter((e) => vis(e) && !e.matches('.hp,.skip,p a')).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 40 || r.width < 36)).map(([e, r]) => `${e.className || e.tagName}:${(e.textContent || e.name || '').trim().slice(0, 14)} ${Math.round(r.width)}x${Math.round(r.height)}`).slice(0, 8),
      smallText: [...new Set([...document.querySelectorAll('p,li,span,label,td,th,a,i,time')].filter((e) => vis(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.className || e.tagName))].slice(0, 6),
    };
  });
  console.log(n, JSON.stringify(info));
  if (run) {
    let k = 0; for (let y = 0; y < info.height - h * .4; y += n === 'pip' && y > 700 && y < 6200 ? h * 1.6 : h * .92) { await at(y); await p.screenshot({ path: path.join(out, `${n}_${String(k++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 60 }); }
    for (const [name, fn] of Object.entries(run(p, to, tap))) try { console.log(n, name, '->', await fn()); } catch (e) { console.log(n, 'FAIL', name, e.message.slice(0, 160)); }
  }
  console.log(n, w, 'errors', errs); await p.close();
};
const shot = (p, f) => p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 60 });

await site('sol', SOL, 390, 844, (p, to, tap) => ({
  slider: async () => { await to('.dial'); const r = await (await p.$('.dial input')).boundingBox(); await p.touchscreen.tap(r.x + r.width * .93, r.y + r.height / 2); return txt(p, '.dial output'); },
  shutter: async () => { await to('.shutter'); const r = await (await p.$('.shutter')).boundingBox(); await p.touchscreen.touchStart(r.x + r.width / 2, r.y + r.height / 2); await wait(3500); const held = await txt(p, '.shutter span'); await shot(p, 'sol_x_trails.jpg'); await p.touchscreen.touchEnd(); await becomes(p, '.shutter span', 'Hold'); return held + ' / then: ' + await txt(p, '.shutter span'); },
  calendar: async () => { await to('.moons'); await tap('.moon:not([disabled])', 8); await tap('.moon:not([disabled])', 11); return txt(p, '.picked'); },
  form: async () => { await to('.stay .row'); await tap('.stay [name=name]'); await p.keyboard.type('Phone Guest'); await tap('.stay [name=email]'); await p.keyboard.type('phone@example.com'); await to('.stay button[type=submit]'); await tap('.stay button[type=submit]'); await becomes(p, '.ask-msg', '^(?!Sending).+', 60000); return txt(p, '.ask-msg'); },
  headerButton: async () => { await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForFunction(() => !document.querySelector('.top').classList.contains('hide')); await wait(600); await tap('.cta a'); await p.waitForFunction(() => Math.abs(document.querySelector('#stay').getBoundingClientRect().top) < 5, { timeout: 8000 }); return 'lands on booking'; },
}));
await site('pip', PIP, 390, 844, (p, to, tap) => ({
  terminals: async () => { await to('.sizer'); const r = await (await p.$('.sizer input')).boundingBox(); await p.touchscreen.tap(r.x + r.width * .7, r.y + r.height / 2); await wait(300); return await txt(p, '.sizer output') + ' picks ' + await p.$$eval('.slip.on', (e) => e.map((x) => x.dataset.plan).join()); },
  faq: async () => { await to('#faq summary, #faq .elementor-tab-title'); await tap('#faq summary, #faq .elementor-tab-title', 2); await wait(600); await shot(p, 'pip_x_faq.jpg'); return 'see picture'; },
  form: async () => { const f = '#contact form'; await to(f + ' [name=name]'); await tap(f + ' [name=name]'); await p.keyboard.type('Phone Trader'); await tap(f + ' [name=email]'); await p.keyboard.type('phone@example.com'); await to(f + ' button[type=submit]'); await tap(f + ' button[type=submit]'); await becomes(p, '#contact [role=status]', '^(?!Sending).+', 60000); return txt(p, '#contact [role=status]'); },
}));
// Layout only, other sizes. Nothing here depends on timing, so they can share the machine.
await Promise.all([site('sol360', SOL, 360, 640), site('pip360', PIP, 360, 640), site('solTablet', SOL, 820, 1180), site('pipTablet', PIP, 820, 1180)]);
await b.close();
