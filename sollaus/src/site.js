import { makeSky } from './sky.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const editing = () => document.body.classList.contains('elementor-editor-active');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t), smooth = (t) => t * t * (3 - 2 * t);
const root = document.documentElement, small = innerWidth < 768;
const night = { kp: 4, expo: 0, holding: false };

/* The night, hour by hour. Times after midnight continue past 24. */
const K = [
  { t: 15, eye: [2.5, 3.1, 18], look: [-9, 1.2, -12], zen: [.1, .14, .37], hor: [.82, .5, .5], glow: [.5, .22, .02], snowc: [.36, .42, .7], aur: 0, stars: .12, flakes: 1 },
  { t: 17.33, eye: [-5, 2, 8.6], look: [-1.6, 2.2, -4], zen: [.05, .075, .24], hor: [.24, .24, .47], glow: [.16, .06, .05], snowc: [.19, .24, .48], aur: 0, stars: .6, flakes: 1 },
  { t: 19, eye: [.15, 1.95, 2.15], look: [.35, 1.6, -4], zen: [.026, .04, .145], hor: [.1, .13, .3], glow: [0, 0, 0], snowc: [.12, .16, .35], aur: .25, stars: .9, flakes: 0 },
  { t: 22.5, eye: [0, 2.1, -6.4], look: [-1.5, 8.2, -24], zen: [.014, .026, .1], hor: [.05, .09, .2], glow: [0, 0, 0], snowc: [.09, .13, .28], aur: 1, stars: 1, flakes: 0 },
  { t: 24.5, eye: [0, 2.1, -6.4], look: [-1, 9, -24], zen: [.014, .026, .1], hor: [.05, .09, .2], glow: [0, 0, 0], snowc: [.09, .13, .28], aur: 1, stars: 1, flakes: 0 },
  { t: 26.67, eye: [0, 2.3, -7], look: [0, 26, -18.5], zen: [.012, .02, .085], hor: [.035, .06, .16], glow: [0, 0, 0], snowc: [.08, .11, .25], aur: 0, stars: 1.25, flakes: 0 },
  { t: 32, eye: [-7, 5.5, 20], look: [4, 2.4, -14], zen: [.04, .07, .27], hor: [.17, .26, .56], glow: [.1, .05, .08], snowc: [.14, .2, .46], aur: 0, stars: .35, flakes: 0 },
  { t: 34.5, eye: [-2, 7, 23], look: [1, 8.6, -14], zen: [.55, .62, .9], hor: [1, .8, .76], glow: [.3, .12, .02], snowc: [.82, .8, .95], aur: 0, stars: 0, flakes: .35 },
];
const at = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], f = smooth(clamp((t - a.t) / (b.t - a.t))), o = {}; for (const k in a) o[k] = mix(a[k], b[k], f); return o; };

function sky(el) {
  let S; try { S = makeSky($('canvas', el), small); } catch (e) { document.body.classList.add('no-gl'); console.warn(e); return; }
  night.kp = +el.dataset.kp; const box = $('.clock', el), clock = $('b', box); document.body.append(box); const secs = $$('.hour').map((s) => { const m = s.className.match(/(?:^|\s)t-(\d\d)(\d\d)(?:\s|$)/); let t = m ? +m[1] + m[2] / 60 : 15; return { s, t: t < 12 ? t + 24 : t }; });
  let pts = []; const measure = () => { pts = secs.map(({ s, t }) => { const b = s.getBoundingClientRect(), top = b.top + scrollY, hold = Math.max(0, (b.height - innerHeight) / 2) * .8, mid = top + b.height / 2; return [mid - hold, mid + hold, t]; }); };
  const hourAt = () => { const y = scrollY + innerHeight / 2; if (!pts.length || y <= pts[0][1]) return pts[0]?.[2] || 15; for (let i = 0; i < pts.length; i++) { if (y <= pts[i][1]) { if (y >= pts[i][0]) return pts[i][2]; const a = pts[i - 1]; return mix(a[2], pts[i][2], (y - a[1]) / (pts[i][0] - a[1])); } } return pts.at(-1)[2]; };
  measure(); new ResizeObserver(measure).observe(document.body);
  let now = hourAt(), mx = 0, my = 0, cx = 0, cy = 0, kp = night.kp, last = performance.now(), dark = null, ring = -1, label = '', idle = 0, prev = -1;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const draw = (time) => {
    requestAnimationFrame(draw); if (document.hidden) { last = time; return; }
    const dt = Math.min(.25, (time - last) / 1000); last = time;
    now = calm ? hourAt() : now + (hourAt() - now) * (1 - Math.exp(-dt * 5)); cx += (mx - cx) * .05; cy += (my - cy) * .05; kp += (night.kp - kp) * .08;
    night.expo = night.holding ? Math.min(2.2, night.expo + dt * .42) : Math.max(0, night.expo - dt * 1.1); const rk = Math.round(night.expo / .022); if (rk !== ring) { ring = rk; $('.shutter')?.style.setProperty('--k', rk / 100); }
    const s = at(now); if (!calm) { s.look[0] += cx * 2.2; s.look[1] -= cy * 1.1; s.eye[0] += cx * .5; }
    if (small) { if (now < 16) { s.look[0] += 9.5; s.look[1] += 1.5; } else if (now > 33) s.look[0] -= 17 * clamp(now - 33); else if (now < 18) { s.look[0] += 2; s.look[1] -= 1.2; } }
    S.U.t.value = calm ? 40 : S.U.t.value + dt; S.U.kp.value = kp; S.U.expo.value = night.expo; S.U.spin.value = S.U.t.value * .004;
    if (calm) { if (Math.abs(prev - now - kp - night.expo) < 1e-4 && ++idle > 5) return; idle = Math.abs(prev - now - kp - night.expo) < 1e-4 ? idle : 0; prev = now + kp + night.expo; }
    S.frame(s, dt);
    const d = now > 33.6; if (d !== dark) { dark = d; document.body.classList.toggle('is-day', d); root.style.setProperty('--fg', d ? 'var(--night)' : 'var(--snow)'); }
    const m = Math.round(now * 12) * 5, l = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; if (l !== label) clock.textContent = label = l;
  };
  requestAnimationFrame(draw);
}

function dial(el) {
  const i = $('input', el), o = $('output', el), p = $('p', el), notes = JSON.parse(el.dataset.notes).sort((a, b) => a[0] - b[0]);
  const set = () => { night.kp = +i.value; o.textContent = Math.round(+i.value); const n = notes.filter((x) => x[0] <= Math.round(+i.value)).at(-1)?.[1] || ''; if (p.textContent !== n) p.textContent = n; };
  i.addEventListener('input', set); set();
}

function shutter(b) {
  const t = $('span', b), idle = t.textContent; const on = (e) => { if (e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) return; if (e.type === 'keydown') e.preventDefault(); night.holding = true; b.classList.add('held'); document.body.classList.add('exposing'); t.textContent = b.dataset.held; };
  const off = () => { if (!night.holding) return; night.holding = false; b.classList.remove('held'); document.body.classList.remove('exposing'); t.textContent = idle; };
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); on(e); }); b.addEventListener('keydown', on); for (const n of ['pointerup', 'pointercancel', 'keyup', 'blur']) b.addEventListener(n, off); b.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* Night picker: every night in the season, drawn with its real moon phase. */
function stay(f) {
  const DAY = 864e5, day = (s) => Date.parse(s + 'T12:00:00Z'), min = +f.dataset.min, box = $('.moons', f), say = $('.picked', f), msg = $('.ask-msg', f), btn = $('button[type=submit]', f);
  let a = new Date(day(f.dataset.from)), z = new Date(day(f.dataset.to)); const today = Date.now() - DAY / 2;
  while (+z < today) { a.setUTCFullYear(a.getUTCFullYear() + 1); z.setUTCFullYear(z.getUTCFullYear() + 1); }
  const fmt = (d, o = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(d);
  const phase = (d) => { const p = ((d - Date.UTC(2000, 0, 6, 18, 14)) / DAY / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
  const moon = (p) => { const k = Math.cos(2 * Math.PI * p), r = 10, rx = Math.abs(k) * r, right = p < .5; // lit limb on the right while waxing
    return `<svg viewBox="-11 -11 22 22" aria-hidden="true"><circle class="dk" r="10" fill="#0B1030"/><path fill="#fff6dc" d="M0,-${r}A${r},${r} 0 0 ${right ? 1 : 0} 0,${r}A${rx},${r} 0 0 ${(k > 0) === right ? 0 : 1} 0,-${r}Z"/></svg>`; };
  const name = (p) => ['new moon', 'waxing crescent', 'first quarter', 'waxing moon', 'full moon', 'waning moon', 'last quarter', 'waning crescent'][Math.round(p * 8) % 8];
  const days = []; for (let t = +a; t <= +z; t += DAY) days.push(t);
  box.innerHTML = days.map((t, i) => { const d = new Date(t), p = phase(t), n = d.getUTCDate(); return `<button type="button" class="moon" data-i="${i}"${t < today ? ' disabled' : ''} aria-pressed="false" aria-label="${fmt(d)}, ${name(p)}"><i>${n}</i>${moon(p)}</button>`; }).join('');
  const b = [...box.children], intro = say.textContent; let s = null, e = null;
  const paint = () => {
    b.forEach((x, i) => { const on = s !== null && (i === s || (e !== null && i >= s && i <= e)); x.classList.toggle('in', on); x.classList.toggle('end', i === s || i === e); x.setAttribute('aria-pressed', on); });
    f.elements.Nights.value = e !== null ? `${fmt(days[s])} to ${fmt(days[e])}` : '';
    if (s === null) { say.textContent = intro; return; }
    if (e === null) { say.textContent = `First night: ${fmt(days[s])}. Now pick your last night.`; return; }
    const lit = days.slice(s, e + 1).map((t) => (1 - Math.cos(2 * Math.PI * phase(t))) / 2), avg = lit.reduce((x, y) => x + y) / lit.length, n = e - s + 1;
    say.textContent = `${fmt(days[s])} to ${fmt(days[e])}, ${n} nights. ${avg < .25 ? 'Almost no moon, so the sky will be as dark as it gets.' : avg < .65 ? 'Some moonlight, enough to walk without a torch.' : 'A bright moon. The snow will glow and faint stars will fade.'}`;
  };
  box.addEventListener('click', (ev) => { const x = ev.target.closest('.moon'); if (!x) return; const i = +x.dataset.i; if (s === null || e !== null || i < s) { s = i; e = null; } else if (i - s + 1 < min) { say.textContent = `The shortest stay is ${min} nights. Pick a later night.`; return; } else e = i; paint(); });
  box.addEventListener('keydown', (ev) => { const m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: getComputedStyle(box).gridTemplateColumns.split(' ').length, ArrowUp: -getComputedStyle(box).gridTemplateColumns.split(' ').length }[ev.key]; if (m) { ev.preventDefault(); b[clamp(+document.activeElement.dataset.i + m, 0, b.length - 1)].focus(); } });
  const tell = (t, err) => { msg.textContent = t; msg.classList.toggle('err', !!err); };
  f.addEventListener('input', (ev) => ev.target.removeAttribute('aria-invalid'));
  f.onsubmit = async (ev) => {
    ev.preventDefault(); const { name: nm, email, company_site, ...fields } = Object.fromEntries(new FormData(f)), bn = !nm.trim(), bm = !/^\S+@\S+\.\S+$/.test(email);
    if (e === null) { tell('Pick your first and last night above.', 1); return; }
    f.elements.name.setAttribute('aria-invalid', bn); f.elements.email.setAttribute('aria-invalid', bm);
    if (bn) { tell('Enter your name.', 1); return f.elements.name.focus(); } if (bm) { tell('Enter an email address we can reply to.', 1); return f.elements.email.focus(); }
    btn.disabled = true; tell('Sending…');
    try { const r = await fetch(window.SITE.rest + 'enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: nm, email, company_site, fields }) }), j = await r.json(); if (r.ok) { tell(f.dataset.done); f.reset(); s = e = null; paint(); } else tell(j.message, 1); } catch { tell('Your request did not send. Check your connection and try again.', 1); }
    btn.disabled = false;
  };
}

/* First visit only: the browser prepares each new kind of shape the first time it is painted, which shows up as a
   tiny stall while scrolling. Painting a thumbnail-size, invisible copy of the page right after load gets that done early. */
function warmUp() {
  const box = document.createElement('div'); box.inert = true; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:0;opacity:.011;pointer-events:none;z-index:1;transform:scale(.04);transform-origin:0 0;will-change:transform';
  $$('section').slice(1).forEach((s) => { const c = s.cloneNode(true); c.querySelectorAll('canvas,script,iframe').forEach((x) => x.remove()); [c, ...c.querySelectorAll('[id]')].forEach((x) => x.removeAttribute('id')); box.append(c); });
  document.body.append(box); setTimeout(() => box.remove(), 1200);
}

const map = { '.sky': sky, '.dial': dial, '.shutter': shutter, '.stay': stay };
const boot = (scope = document) => { for (const [q, fn] of Object.entries(map)) $$(q, scope).forEach((el) => { if (el._on) return; el._on = 1; try { fn(el); } catch (e) { console.error(q, e); } }); };
function start() {
  boot(); if (editing()) return;
  document.fonts.ready.then(() => setTimeout(warmUp, 300));
  const top = $('.top'); let y0 = 0; addEventListener('scroll', () => { const y = scrollY; top?.classList.toggle('hide', y > y0 && y > 300); y0 = y; }, { passive: true });
}
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
addEventListener('elementor/frontend/init', () => window.elementorFrontend?.hooks.addAction('frontend/element_ready/global', ($el) => boot($el[0])));
