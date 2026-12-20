// Static snapshot of the running WordPress + Elementor site, for a demo that opens at once.
// node static-demo/export.mjs <pipwire|sollaus> <base-url>
// A real browser scrolls the page and opens every accordion item, so files that Elementor loads on demand are caught too.
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const [slug, baseArg] = process.argv.slice(2), BASE = baseArg.replace(/\/$/, ''), host = new URL(BASE).host, LIVE = `https://${slug}.axelinksystems.com`;
const root = path.resolve(import.meta.dirname, '..'), OUT = path.join(import.meta.dirname, slug, 'public');
const COOKIE = 'playground_auto_login_already_happened=1'; // Playground logs first visits in as admin; this keeps pages logged out
fs.mkdirSync(OUT, { recursive: true });

const want = new Set(), local = (u) => { try { const x = new URL(u, BASE + '/'); return x.host === host && /^\/wp-(content|includes)\/.+\.\w+$/.test(x.pathname) ? x.pathname : null; } catch { return null; } };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
for (const [w, h] of [[1440, 810], [390, 844]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: w < 768, hasTouch: w < 768 }); await p.setCookie({ name: COOKIE.split('=')[0], value: '1', url: BASE });
  p.on('response', (r) => { const l = local(r.url()); if (l && r.status() < 400) want.add(l); });
  await p.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 120000 });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120)); } document.querySelectorAll('.elementor-tab-title').forEach((t) => t.click()); });
  await p.waitForNetworkIdle({ idleTime: 800, timeout: 30000 }).catch(() => {}); await p.close();
}
await b.close();

const get = async (u) => { const r = await fetch(BASE + u, { headers: { Cookie: COOKIE } }); return { ok: r.ok, status: r.status, buf: Buffer.from(await r.arrayBuffer()) }; };
const relative = (t) => t.replace(new RegExp(`https?:(?:\\\\?/){2}${host.replace(/\./g, '\\.')}`, 'g'), '');
const save = (u, data) => { const f = path.join(OUT, u); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

// The page itself.
let html = (await get('/')).buf.toString('utf8');
for (const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) { const l = local(m[1].replace(/&#038;|&amp;/g, '&')); if (l) want.add(l); }
const title = html.match(/<title>([^<]+)/)[1], desc = html.match(/name="description" content="([^"]+)/)[1];
html = relative(html)
  .replace(/<link rel=["'](?:EditURI|wlwmanifest|alternate|shortlink|canonical|https:\/\/api\.w\.org\/)["'][^>]*>\s*/g, '')
  .replace(/<script type="speculationrules">[\s\S]*?<\/script>\s*/g, '')
  .replace(/<link[^>]*design-system-sync[^>]*>\s*/g, '')
  .replace(/<link rel=['"]dns-prefetch['"][^>]*>\s*/g, '')
  .replace('</head>', `<link rel="canonical" href="${LIVE}/"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${LIVE}/"><meta property="og:image" content="${LIVE}/share.jpg"><meta name="twitter:card" content="summary_large_image">\n</head>`);
save('index.html', html);
save('404.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found</title><body style="font:18px/1.5 system-ui;margin:12vh 8vw"><h1>There is no page here.</h1><p><a href="/">Go to the home page</a></p></body></html>`);
fs.copyFileSync(path.join(root, 'previews', slug + '-share.jpg'), path.join(OUT, 'share.jpg'));

// Every file it uses; stylesheets are read again for the fonts and images they point to.
const done = new Set(); let bytes = 0;
while (done.size < want.size) for (const u of [...want]) {
  if (done.has(u)) continue; done.add(u); const r = await get(u); if (!r.ok) { console.warn('missing', r.status, u); continue; }
  let d = r.buf; if (/\.(css|js|json)$/.test(u)) { let t = d.toString('utf8'); if (u.endsWith('.css')) for (const m of t.matchAll(/url\(\s*['"]?([^'")]+)/g)) if (!/^(data:|#)/.test(m[1])) { const l = local(new URL(m[1], BASE + u).href); if (l) want.add(l); } t = relative(t); d = Buffer.from(t); }
  save(u, d); bytes += d.length;
}
const left = html.includes(host) || /127\.0\.0\.1|localhost/.test(html);
console.log(slug, done.size, 'files', (bytes / 1048576).toFixed(1), 'MB', left ? 'WARNING: local address left in page' : '');
