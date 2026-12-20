import * as T from 'three';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const editing = () => document.body.classList.contains('elementor-editor-active');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const visible = (el, cb) => new IntersectionObserver((e) => cb(e[0].isIntersecting), { rootMargin: '80px' }).observe(el);
const loops = new Set(), every = (fn) => loops.add(fn);
requestAnimationFrame(function all() { requestAnimationFrame(all); if (!document.hidden) for (const fn of loops) fn(); });
const gl = (canvas) => { try { const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); return r; } catch { return null; } };

/* Order race: the cable from home gets longer and more tangled the further you are from the broker. */
function race(root) {
  const o = JSON.parse(root.dataset.opts), hero = root.closest('.hero') || root;
  const city = $('[name=city]', root), venue = $('[name=venue]', root), out = $('.r-home', root), us = $('.r-us', root), note = $('.tk-note', root);
  const nodes = { you: $('.n-you', root), us: $('.n-us', root), broker: $('.n-broker', root) };
  const R = gl($('canvas', root));
  const scene = new T.Scene(), cam = new T.OrthographicCamera(0, 1, 0, -1, .1, 2000);
  cam.position.z = 900;
  const mat = () => new T.ShaderMaterial({
    uniforms: { p: { value: -1 }, len: { value: 1 }, grow: { value: 1 } },
    vertexShader: 'varying vec2 u;varying vec3 n;varying float z;void main(){u=uv;n=normalize(normalMatrix*normal);z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 n;varying float z;uniform float p,len,grow;
      void main(){ if(u.x>grow)discard; vec3 base=vec3(.11,.2,.96); float f=clamp(n.z,0.,1.); float spec=pow(clamp(dot(normalize(n),normalize(vec3(-.45,.65,.62))),0.,1.),26.);
      vec3 c=mix(base*.42,base,smoothstep(.05,.75,f)); c=mix(c,vec3(.62,.72,1.),smoothstep(.86,1.,f)*.5)+spec*.75; c*=mix(.72,1.1,smoothstep(-70.,70.,z));
      float d=(p-u.x)*len; float tail=d>0.?exp(-d/230.):exp(d/9.); c=mix(c,vec3(1.,.95,.69),clamp(tail*1.3,0.,1.)); gl_FragColor=vec4(c,1.); }`,
  });
  const mHome = mat(), mUs = mat(), group = new T.Group();
  let W = 0, H = 0, ms = 0, t0 = 0, on = true, intro = calm ? 1 : 0;
  const pulse = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: '#FFD43A', transparent: true })); pulse.scale.setScalar(.001);
  scene.add(group, pulse);
  const measure = () => {
    const a = o.places[city.value], b = o.venues[venue.value], r = Math.PI / 180;
    const x = Math.sin((b[1] - a[1]) * r / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin((b[2] - a[2]) * r / 2) ** 2;
    const km = 12742 * Math.asin(Math.sqrt(x)); ms = 2 * km * o.route / 204 + o.lastmile;
    note.textContent = `${a[0]} to ${b[0]} is about ${(Math.round(km / 10) * 10).toLocaleString('en-US')} km in a straight line. Estimated from distance and shown ${o.slow} times slower. Your real figure depends on your provider.`;
  };
  const draw = () => R && R.render(scene, cam);
  const build = () => {
    const b = hero.getBoundingClientRect(); W = b.width; H = b.height; if (!W) return;
    const small = W < 768, base = $('.ticket', root).getBoundingClientRect().top - b.top;
    const you = [small ? 34 : W * .06 + 10, base - 48], br = [W * (small ? .84 : .9), base - (small ? 70 : 110)], ours = [br[0] - (small ? 112 : 190), br[1] + (small ? 22 : 48)];
    if (R) { R.setSize(W, H, false); cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix(); }
    const put = (k, p, dx, dy) => { nodes[k].style.transform = `translate(${p[0]}px,${p[1]}px) translate(${dx},${dy})`; };
    put('you', you, '-30%', '12px'); put('us', ours, '-60%', '14px'); put('broker', br, '-25%', '-160%');
    group.children.forEach((m) => m.geometry.dispose()); group.clear();
    let s = Math.round(ms * 31) + 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); rnd(); rnd();
    // whole turns plus a fixed phase, so the cable always leaves the coil heading down to the broker
    const loops = (Math.max(1, Math.round(clamp(ms / 21, .8, 10) * .9 + .45)) - .45) / .9, N = Math.round(loops * 14) + 8, w0 = rnd() * 6, w1 = rnd() * 6, w2 = rnd() * 6;
    const cx = small ? W * .55 : W * .765, cy = small ? base - 150 : base * .56, RX = small ? W * .34 : Math.min(W * .165, 360), RY = small ? 78 : Math.min(base * .29, 260);
    const mids = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N * .9, k = t < .5 ? Math.sin(Math.PI * t) ** .45 : 1, a = Math.PI * .9 + t * loops * Math.PI * 2, rr = lerp(.5 + .5 * Math.sin(a * .37 + w0) * Math.sin(a * .21 + w1), .9, ease(clamp((t - .62) / .2)));
      const e = ease(clamp(t * 6));
      let x = cx + Math.cos(a) * RX * (.45 + .62 * rr) * k + Math.sin(a * .43 + w2) * RX * .28 * k, y = cy + Math.sin(a) * RY * (.5 + .55 * rr) * k + Math.cos(a * .31 + w0) * RY * .25 * k;
      x = lerp(you[0] + W * .25 * clamp(t * 6) + 12, x, e); y = lerp(you[1] - 4, y, e);
      mids.push([x, y, Math.sin(a * 1.31 + w1) * 70 * k]);
    }
    const tube = (pts, r, m, seg) => { const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(q[0], -q[1], q[2] || 0)), false, 'centripetal'); m.uniforms.len.value = c.getLength(); const g = new T.Mesh(new T.TubeGeometry(c, seg, r, 10), m); g.frustumCulled = false; group.add(g); };
    const rad = small ? 4 : 6.5, all = [you, ...mids.slice(1), br];
    for (let n = -1; n <= (small ? 0 : 1); n++) tube(all.map((q, i) => { const e = Math.sin(Math.PI * i / (all.length - 1)) ** .5; return [q[0] + n * rad * 1.6 * e * Math.cos(i * .8 + n), q[1] + n * rad * 1.8 * e, (q[2] || 0) + n * 4]; }), rad, mHome, Math.round(160 + loops * 80));
    tube([ours, [(ours[0] + br[0]) / 2, (ours[1] + br[1]) / 2 + 12], br], rad * 1.5, mUs, 40);
    pulse.position.set(br[0], -br[1], -200); draw();
  };
  const fmt = (x) => (x < 10 ? x.toFixed(1) : String(Math.round(x)));
  const final = () => { us.textContent = fmt(o.ours); out.textContent = fmt(ms); };
  const send = () => { t0 = performance.now(); intro = 1; mHome.uniforms.grow.value = 1; if (calm || !R) { final(); mHome.uniforms.p.value = 1; draw(); } };
  const tick = () => {
    if (!on || calm || !R || !W) return; const now = performance.now();
    if (intro < 1) { intro = Math.min(1, intro + .016); mHome.uniforms.grow.value = ease(intro); if (intro === 1) send(); else final(); draw(); return; }
    const e = (now - t0) / o.slow, k = [o.ours, ms].map((m) => (now - t0 - m * o.slow) / 900).find((x) => x > 0 && x < 1) || 0;
    mUs.uniforms.p.value = e / Math.max(o.ours, 14); us.textContent = fmt(Math.min(e, o.ours));
    mHome.uniforms.p.value = e < ms ? e / ms : 1 + (e - ms) / 60; out.textContent = e < ms ? String(Math.round(e)) : fmt(ms);
    pulse.scale.setScalar(k ? 10 + 110 * (1 - (1 - k) ** 3) : .001); pulse.material.opacity = 1 - k;
    draw(); if (e > ms + 170) send();
  };
  city.onchange = venue.onchange = () => { measure(); mHome.uniforms.p.value = mUs.uniforms.p.value = -1; build(); if (calm) send(); else intro = .2; };
  $('.again', root).onclick = send;
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 120); }).observe(hero);
  visible(hero, (v) => { on = v; }); measure(); final();
  document.fonts.ready.then(() => { build(); if (calm) send(); every(tick); });
}

/* Horizontal tape, to scale. */
function ruler(root) {
  const pin = $('.ruler-pin', root), track = $('.ruler-track', root), now = $('.ruler-now b', root), bead = $('.ruler-bead', root), t = $('.ruler-t', root), max = +root.dataset.max;
  let u = 100;
  const set = (p) => {
    u = innerWidth * (innerWidth < 768 ? .34 : .13); const at = p * max, lead = innerWidth * (innerWidth < 768 ? .06 : .04) + Math.min(innerWidth * .3, at * u);
    track.style.transform = `translate3d(${lead - at * u}px,0,0)`; bead.style.transform = `translate3d(${at * u}px,0,0)`; bead.firstElementChild.style.transform = `scaleX(${at * u})`; now.textContent = at.toFixed(1); t.style.opacity = innerWidth < 768 ? 1 : clamp(1.6 - p * 9);
  };
  bead.append(document.createElement('i')); set(0); if (editing()) return; root.classList.add('run');
  let on = false, cur = -1; visible(root, (x) => { on = x; });
  every(() => { if (!on) return; const b = root.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight || 1)), n = calm || cur < 0 ? p : cur + (p - cur) * .2; if (Math.abs(n - cur) > 1e-5) set(cur = n); });
  addEventListener('resize', () => set(Math.max(cur, 0)));
}

/* Exploded 1U server, built from primitives. */
function rack(root) {
  const stage = $('.rack-stage', root), steps = $$('.step', root), R = gl($('canvas', root));
  if (!R) return;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 100), world = new T.Group(); scene.add(world);
  scene.add(new T.HemisphereLight('#fff6f0', '#4a58ff', 2.2)); const key = new T.DirectionalLight('#fff', 2.4); key.position.set(-4, 8, 5); scene.add(key);
  const line = new T.LineBasicMaterial({ color: '#12142B' }), INK = '#12142B', S = '#F7BFA9', L = '#FFF4EE', D = '#FFD9CB';
  const parts = {}, get = (k) => (parts[k] ||= { g: new T.Group(), mats: [] });
  const add = (k, geo, c, pos, edge, rx = 0) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .62 }), o = new T.Mesh(geo, m), q = get(k); o.position.set(...pos); o.rotation.x = rx; if (edge) o.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), line)); q.g.add(o); q.mats.push([m, new T.Color(c), c !== INK]); };
  const B = (k, w, h, d, x, y, z, c = L, edge = true) => add(k, new T.BoxGeometry(w, h, d), c, [x, y, z], edge);
  const Cy = (k, r, h, x, y, z, c = INK) => add(k, new T.CylinderGeometry(r, r, h, 28), c, [x, y, z], true, Math.PI / 2);
  B('tray', 4.5, .05, 6.4, 0, -.28, 0, S); B('tray', .05, .56, 6.4, -2.25, 0, 0, S); B('tray', .05, .56, 6.4, 2.25, 0, 0, S); B('tray', 4.5, .56, .05, 0, 0, -3.2, S);
  B('tray', .3, .56, .12, -2.42, 0, 3.2, S); B('tray', .3, .56, .12, 2.42, 0, 3.2, S);
  B('lid', 4.54, .05, 6.4, 0, .3, 0, S); for (let i = 0; i < 9; i++) B('lid', 2.4, .012, .07, 0, .335, -2.5 + i * .16, '#E79F86', false);
  B('board', 4.2, .04, 3.7, 0, -.22, -.95, '#E79F86');
  for (const x of [-.95, .95]) { B('cpu', 1.05, .08, 1.05, x, -.16, -.5); for (let i = 0; i < 11; i++) B('cpu', .045, .3, 1, x - .47 + i * .094, .03, -.5, L, i % 5 === 0); }
  for (const x of [-1.85, -.1, 1.72]) for (let i = 0; i < 4; i++) B('ram', .035, .26, 1.25, x + i * .085, -.05, -.5, i % 2 ? D : L, false);
  for (let i = 0; i < 6; i++) { B('fans', .6, .46, .28, -1.75 + i * .7, -.02, 1.05, D); Cy('fans', .2, .3, -1.75 + i * .7, -.02, 1.05); }
  for (let i = 0; i < 8; i++) { const x = -1.87 + i * .535; B('drives', .5, .46, 1.35, x, -.02, 2.5); B('drives', .34, .05, .03, x, -.12, 3.19, INK, false); B('drives', .07, .07, .03, x - .14, .12, 3.19, INK, false); }
  for (const x of [-1.7, -.98]) { B('power', .64, .44, 1.2, x, -.02, -2.5); Cy('power', .16, .03, x - .08, -.02, -3.11); }
  B('nic', 1.2, .04, .95, 1.35, .05, -2.6); B('nic', .3, .12, .3, 1.3, .12, -2.45, INK); for (const x of [1.1, 1.6]) B('nic', .32, .17, .42, x, .12, -3, D);
  for (const k in parts) world.add(parts[k].g);
  const off = { lid: [0, 7.5, -1], cpu: [0, 1.15, 0], ram: [0, .62, 0], fans: [0, .5, .2], drives: [0, .1, 1.3], power: [0, .7, -1.1], nic: [0, 1.1, -.9], board: [0, .12, 0], tray: [0, -.45, 0] };
  const views = { lid: [.62, .5], cpu: [.5, .72], drives: [.25, .42], power: [2.5, .55], nic: [3.75, .5] };
  const hot = new T.Color('#FFD43A'), v = new T.Vector3(), cur = { ry: .62, rx: .5, ex: 0 }, goal = { ...cur }; let act = 'lid', on = false, mx = 0;
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight, s = w < 768; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.position.z = s ? 41 : Math.max(21, 34 / cam.aspect); cam.setViewOffset(w, h, s ? 0 : -w * .19, s ? h * .2 : 0, w, h); cam.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(stage);
  const read = () => {
    const b = root.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight || 1)) * (steps.length - 1), i = Math.min(steps.length - 1, Math.floor(p)), j = Math.min(steps.length - 1, i + 1), f = ease(clamp((p - i - .2) / .6));
    const a = views[steps[i].dataset.part], c = views[steps[j].dataset.part]; goal.ry = lerp(a[0], c[0], f); goal.rx = lerp(a[1], c[1], f);
    goal.ex = ease(clamp((p - .15) / .8)); act = steps[Math.round(p)].dataset.part;
    steps.forEach((s, k) => { s.firstElementChild.style.opacity = clamp(innerWidth < 768 ? 1.7 - Math.abs(p - k) * 6 : 1.5 - Math.abs(p - k) * 2.4); });
  };
  R.compile(scene, cam); R.render(scene, cam); // warm up while the visitor is still on the first screen
  every(() => {
    if (!on) return; read(); const k = calm ? 1 : .12; for (const q in cur) cur[q] = lerp(cur[q], goal[q], k);
    world.rotation.set(cur.rx + (calm ? 0 : Math.sin(performance.now() / 2600) * .015), cur.ry + mx * .12, 0);
    for (const n in parts) { const [x, y, z] = off[n]; parts[n].g.position.lerp(v.set(x, y * (act === n ? 1.18 : 1), z).multiplyScalar(cur.ex), calm ? 1 : .16); for (const [m, c, tint] of parts[n].mats) m.color.lerp(n === act && n !== 'lid' && tint ? hot : c, .1); }
    world.position.y = -cur.ex * .55; R.render(scene, cam);
  });
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; }, { passive: true });
  visible(root, (x) => { on = x; });
}

/* 08:00 to 17:00 local time for each session, drawn on the visitor's own clock. */
function sessions(root) {
  const rows = $$('.s-row', root), axis = $('.s-axis', root), now = $('.s-now', root), two = (n) => String(n).padStart(2, '0');
  const local = (tz, d) => { const q = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value])); return { h: +q.hour + q.minute / 60, txt: `${q.hour}:${q.minute}`, off: /Sat|Sun/.test(q.weekday) }; };
  axis.innerHTML = [0, 6, 12, 18, 24].map((h) => `<i style="left:${h / .24}%">${two(h % 24)}:00</i>`).join('');
  const draw = () => {
    const d = new Date(), me = d.getHours() + d.getMinutes() / 60; now.style.left = me / .24 + '%'; axis.dataset.now = $('span', now).textContent = `Now ${two(d.getHours())}:${two(d.getMinutes())}`;
    [...axis.children].forEach((i, k) => { i.style.opacity = Math.abs(k * 6 - me) < (innerWidth < 768 ? 0 : 1.9) ? 0 : 1; });
    for (const r of rows) {
      const l = local(r.dataset.tz, d), start = ((8 - l.h + me) % 24 + 24) % 24, bar = $('.s-bar', r); $$('.blk', bar).forEach((b) => b.remove());
      const blocks = start + 9 > 24 ? [[start, 24], [0, start - 15]] : [[start, start + 9]];
      for (const [a, b] of blocks) bar.insertAdjacentHTML('afterbegin', `<span class="blk" style="left:${a / .24}%;width:${(b - a) / .24}%"></span>`);
      $('.s-lab', r).style.left = blocks.sort((a, b) => b[1] - b[0] - a[1] + a[0])[0][0] / .24 + '%';
      const open = l.h >= 8 && l.h < 17 && !l.off; r.classList.toggle('open', open);
      $('.s-time', r).textContent = `${l.txt} there`; $('.s-state', r).textContent = open ? 'Open now' : l.off ? 'Weekend' : 'Closed';
    }
  };
  draw(); setInterval(draw, 20000);
}

function sizer(root) {
  const i = $('input', root), o = $('output', root);
  const set = () => { o.textContent = i.value; $$('.slip').forEach((s) => s.classList.toggle('on', +i.value >= +s.dataset.from && +i.value <= +s.dataset.to)); };
  i.oninput = set; set();
}

function slip(root) { $('.slip-b', root).addEventListener('click', () => { const s = $('.ask [name=Plan]'); if (s) s.value = root.dataset.plan; }); }

function form(f) {
  const msg = $('.ask-msg', f), b = $('button', f), say = (t, err) => { msg.textContent = t; msg.classList.toggle('err', !!err); };
  f.onsubmit = async (e) => {
    e.preventDefault(); const { name, email, company_site, ...fields } = Object.fromEntries(new FormData(f)), n = f.elements.name, m = f.elements.email, badN = !name.trim(), badM = !/^\S+@\S+\.\S+$/.test(email);
    n.setAttribute('aria-invalid', badN); m.setAttribute('aria-invalid', badM);
    if (badN) { say('Enter your name.', 1); return n.focus(); }
    if (badM) { say('Enter an email address we can reply to.', 1); return m.focus(); }
    b.disabled = true; say('Sending…');
    try {
      const r = await fetch(window.SITE.rest + 'enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, company_site, fields }) }), j = await r.json();
      if (r.ok) { say(f.dataset.done); f.reset(); } else say(j.message, 1);
    } catch { say('Your message did not send. Check your connection and try again.', 1); }
    b.disabled = false;
  };
}

/* On phones each comparison row becomes a small list, labelled with its column heading. */
function table(root) { const h = $$('thead th', root).map((x) => x.textContent); $$('tbody tr', root).forEach((r) => $$('td', r).forEach((c, i) => { c.dataset.label = h[i + 1]; })); }

/* First visit only: the browser prepares each new kind of shape the first time it is painted, which shows up as a
   tiny stall while scrolling. Painting a thumbnail-size, invisible copy of the page right after load gets that done early. */
function warmUp() {
  const box = document.createElement('div'); box.inert = true; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:0;opacity:.011;pointer-events:none;z-index:1;transform:scale(.04);transform-origin:0 0;will-change:transform';
  $$('section').slice(1).forEach((s) => { const c = s.cloneNode(true); c.querySelectorAll('canvas,script,iframe').forEach((x) => x.remove()); [c, ...c.querySelectorAll('[id]')].forEach((x) => x.removeAttribute('id')); box.append(c); });
  document.body.append(box); setTimeout(() => box.remove(), 1200);
}

const map = { '.tbl': table, '.race': race, '.ruler': ruler, '.rack': rack, '.sessions': sessions, '.sizer': sizer, '.slip': slip, '.ask': form };
const boot = (scope = document) => { for (const [s, fn] of Object.entries(map)) $$(s, scope).forEach((el) => { if (el._on) return; el._on = 1; try { fn(el); } catch (e) { console.error(s, e); } }); };
function start() {
  boot(); if (editing()) return;
  document.fonts.ready.then(() => setTimeout(warmUp, 300));
  const top = $('.top'); let last = 0;
  addEventListener('scroll', () => { const y = scrollY; top?.classList.toggle('hide', y > last && y > 300); top?.classList.toggle('solid', y > 300); last = y; }, { passive: true });
}
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
addEventListener('elementor/frontend/init', () => window.elementorFrontend?.hooks.addAction('frontend/element_ready/global', ($el) => boot($el[0])));
