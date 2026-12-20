// End-to-end checks of both local sites: node build/test.mjs <outDir> [site|editor]
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs';
const [out, part = 'site'] = process.argv.slice(2), A = 'http://127.0.0.1:9410', B = 'http://127.0.0.1:9411', wait = (t) => new Promise((r) => setTimeout(r, t));
fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
const open = async (u, red) => {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 810 }); if (red) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text()));
  await p.goto(u, { waitUntil: 'load', timeout: 120000 }); await p.evaluate(() => document.fonts.ready); await wait(1200); return p;
};
const go = async (p, q) => { await p.$eval(q, (e) => { const y = e.getBoundingClientRect(), t = y.top + scrollY - Math.max(0, (innerHeight - y.height) / 2); scrollTo({ top: t, behavior: 'instant' }); }); await wait(1200); };
const snap = (p, n) => p.screenshot({ path: path.join(out, `t_${n}.jpg`), type: 'jpeg', quality: 75 }), txt = (p, q) => p.$eval(q, (e) => e.textContent.trim().replace(/\s+/g, ' '));
const fps = (p) => p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = (x) => { n++; x - t > 2500 ? r(Math.round(n / 2.5)) : requestAnimationFrame(f); }; requestAnimationFrame(f); }));
const sent = (p, q) => p.waitForFunction((q) => !/Sending/.test(document.querySelector(q).textContent), { timeout: 60000 }, q);
const step = async (n, fn) => { try { await fn(); } catch (e) { console.log('FAIL', n, e.message.slice(0, 200)); } };

if (part === 'site') {
  let p = await open(B + '/?clean=1');
  console.log('gpu', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
  console.log('fps hero', await fps(p)); await snap(p, 'sol_hero'); await go(p, '#cabin .col'); await snap(p, 'sol_arrive'); await go(p, '.inside .col'); await snap(p, 'sol_inside');
  for (const v of [9, 0]) await step('kp' + v, async () => { await go(p, '.dial'); await p.$eval('.dial input', (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, v); await wait(1200); console.log('kp', await txt(p, '.dial output'), await txt(p, '.dial p')); if (v) console.log('fps aurora', await fps(p)); await snap(p, 'sol_kp' + v); });
  await step('shutter', async () => { await go(p, '.shutter'); const r = await (await p.$('.shutter')).boundingBox(); await p.mouse.move(r.x + 80, r.y + 80); await p.mouse.down(); await wait(4500); console.log('held:', await txt(p, '.shutter span')); await snap(p, 'sol_trails'); await p.mouse.up(); await wait(100); console.log('released:', await txt(p, '.shutter span')); });
  await step('stay', async () => {
    await go(p, '.stay'); const btn = '.stay button[type=submit]'; await p.click(btn); console.log('no nights:', await txt(p, '.ask-msg'));
    const free = await p.$$('.moon:not([disabled])'); await free[5].click(); await free[5].click(); console.log('one night:', await txt(p, '.picked')); await free[9].click(); console.log('picked:', await txt(p, '.picked'));
    await p.click(btn); console.log('no name:', await txt(p, '.ask-msg')); await p.type('.stay [name=name]', 'Test Guest'); await p.type('.stay [name=email]', 'guest@example.com'); await snap(p, 'sol_stay'); await p.click(btn); await sent(p, '.ask-msg'); console.log('sent:', await txt(p, '.ask-msg'));
  });
  console.log('SOL errors', p.errs); await p.close();
  p = await open(B + '/?clean=1', true); await go(p, '#aurora .col'); await snap(p, 'sol_reduced'); console.log('reduced clock', await txt(p, '.clock b'), p.errs); await p.close();
  p = await open(A + '/?clean=1'); console.log('PIP fps', await fps(p));
  await step('race', async () => { const sel = await p.$$('.ticket select'), was = await txt(p, '.r-home'), o = await sel[0].$$eval('option', (o) => o.map((x) => [x.value, x.selected])); console.log('default', o.find((x) => x[1])[0]); await sel[0].select(o.find((x) => /sydney|tokyo|lagos/.test(x[0]))[0]); await wait(4000); console.log('race', was, '->', await txt(p, '.r-home')); await snap(p, 'pip_hero'); });
  await step('faq', async () => { await go(p, '#faq'); const h = await p.$$('#faq summary, #faq .elementor-tab-title'); await h[1].click(); await wait(700); await snap(p, 'pip_faq'); });
  await step('pip form', async () => { const f = '#contact form', m = '#contact [role=status]', s = f + ' button[type=submit]'; await go(p, f); await p.click(s); console.log('empty:', await txt(p, m)); await p.type(f + ' [name=name]', 'Test Trader'); await p.type(f + ' [name=email]', 'trader@example.com'); await p.evaluate(() => document.querySelectorAll('#contact form input:not([type=hidden]):not(.hp)').forEach((i) => { if (!i.value) i.value = 'Broker-Live01'; })); await p.click(s); await sent(p, m); console.log('sent:', await txt(p, m)); });
  console.log('PIP errors', p.errs); await p.close();
} else {
  await Promise.all([['pip', A], ['sol', B]].map(([n, U]) => step(n + ' editor', async () => {
    const p = await open(U + '/'), id = await p.evaluate(() => document.body.className.match(/page-id-(\d+)/)?.[1]);
    await p.goto(U + '/wp-admin/post.php?post=' + id + '&action=elementor', { waitUntil: 'load', timeout: 180000 }); console.log(n, p.url());
    const f = await p.waitForFrame((x) => /elementor-preview/.test(x.url()), { timeout: 120000 }); await f.waitForSelector('.elementor-widget', { timeout: 120000 }); await p.waitForSelector('#elementor-panel .elementor-element-wrapper, #elementor-panel-inner', { timeout: 120000 }); await p.waitForFunction(() => { const l = document.querySelector('#elementor-loading'); return !l || getComputedStyle(l).display === 'none' || l.offsetParent === null && l.getClientRects().length === 0; }, { timeout: 150000 }).catch(() => console.log(n, 'loader still visible')); await wait(1500);
    console.log(n, 'widgets in editor:', await f.evaluate(() => [...new Set([...document.querySelectorAll('.elementor-widget')].map((e) => e.dataset.widget_type))].join(' ')));
    const r = await p.evaluate(() => { const m = window.elementor.documents.getCurrent().container; const all = []; const walk = (c) => { all.push(c); (c.children || []).forEach(walk); }; walk(m); const c = all.find((x) => /^(sol|pip)-/.test(x.settings?.get('widgetType') || x.model?.get('widgetType') || '')); window.$e.run('document/elements/select', { container: c }); return c?.model.get('widgetType'); }); await wait(2500); console.log(n, 'selected', r, 'controls:', await p.$$eval('#elementor-panel .elementor-control-title', (e) => e.map((x) => x.textContent.trim()).slice(0, 8).join(' | ')));
    await p.bringToFront(); await snap(p, n + '_editor'); console.log(n, [...new Set(p.errs)].slice(0, 4)); await p.close();
  })));
}
await b.close();
