import { maker, template } from '../../build/el.mjs';
const { box, sz, con, w, rep, h, p, btn, gap } = maker('pipwire');
export const brand = {
  name: 'Pipwire', font: 'Schibsted Grotesk', theme: '#F7BFA9',
  fontSrc: '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2',
  tagline: 'Servers next door to your broker',
  desc: 'Windows servers for forex traders, hosted in the same metro area as the broker. A concept site built with Elementor.',
};
const c = (size) => ({ unit: 'custom', size, sizes: [] });
const ty = (id, title, size, weight, lh, ls) => ({ _id: id, title, typography_typography: 'custom', typography_font_family: brand.font, typography_font_size: c(size), typography_font_weight: String(weight), typography_line_height: sz(lh, 'em'), typography_letter_spacing: sz(ls, 'em') });
const col = (id, title, color) => ({ _id: id, title, color });
const kit = {
  system_colors: [col('primary', 'Ink', '#12142B'), col('secondary', 'Cobalt', '#1C33F5'), col('text', 'Body ink', '#2A2C44'), col('accent', 'Tape yellow', '#FFD43A')],
  custom_colors: [col('salmon', 'Salmon paper', '#F7BFA9'), col('slip', 'Slip white', '#FFF4EE'), col('mist', 'Text on cobalt', '#D5DAFF')],
  system_typography: [ty('primary', 'Display', 'clamp(3.9rem, min(11vw, 22vh), 12rem)', 800, .82, -.055), ty('secondary', 'Section title', 'clamp(2.5rem, 6.2vw, 6.2rem)', 800, .92, -.042), ty('text', 'Body', 'clamp(1.05rem, 1.25vw, 1.25rem)', 400, 1.5, 0), ty('accent', 'Label', '1rem', 600, 1.3, 0)],
  custom_typography: [ty('third', 'Small title', 'clamp(1.35rem, 1.9vw, 1.9rem)', 700, 1.12, -.02)],
  body_background_background: 'classic', body_background_color: '#F7BFA9',
  container_width: sz(1360), default_generic_fonts: 'Arial, sans-serif',
};
const X = 'clamp(1.15rem, 4vw, 4rem)';
const P = (t, b = t) => ({ unit: 'custom', top: t, right: X, bottom: b, left: X, isLinked: false });
const sec = (cls, id, bg, pad, ...k) => con({ html_tag: 'section', css_classes: cls, _element_id: id, background_background: 'classic', background_color: bg, padding: pad }, ...k);

const header = [con({ html_tag: 'header', css_classes: 'top', flex_direction: 'row', flex_direction_mobile: 'row', flex_align_items: 'center', flex_justify_content: 'space-between', padding: P('1.1rem') },
  h('<a href="#main">Pipwire</a>', 'div', '@primary', '$third', { _css_classes: 'logo' }),
  con({ inner: 1, html_tag: 'nav', css_classes: 'nav', flex_direction: 'row', flex_direction_mobile: 'row', flex_align_items: 'center', flex_gap: gap(0, 28) },
    p('<p><a href="#distance">Distance</a><a href="#server">The server</a><a href="#hours">Hours</a><a href="#plans">Plans</a></p>', '@primary', { _css_classes: 'links' }),
    btn('Ask about a server', '#contact', { _css_classes: 'cta', button_text_color: '@salmon', background_color: '@primary' })))];

const plan = (name, tone, price, from, to, specs) => w('pip-slip', { name, tone, price: String(price), from, to, specs: specs.join('\n'), button: `Ask about ${name}`, link: { url: '#contact', is_external: '', nofollow: '' } });
const fr = (size) => ({ unit: 'fr', size, sizes: [] });

const home = [
  sec('hero', 'top', '@salmon', P('clamp(5.6rem, 12vh, 8rem)', '1.2rem'),
    h('Your order<br>is late.', 'h1', '@primary', '$primary', { _css_classes: 'mega' }),
    p('A trade sent from home runs through thousands of kilometres of glass before your broker sees it. We keep your terminal in the same town as the broker.', '@primary', { _css_classes: 'lede' }),
    w('pip-race', { city: 'losangeles', venue: 'newyork', slow: sz(26), route: sz(1.5), lastmile: sz(8), ours: sz(0.8) })),

  sec('tape', 'distance', '@accent', box(0),
    w('pip-ruler', { title: 'Scroll through 80 milliseconds.', max: 80, marks: rep([
      { ms: 0.8, label: '0.8 ms', note: 'Pipwire, in the same metro as the broker. Already there.' },
      { ms: 9, label: '9 ms', note: 'A cloud server one state away.' },
      { ms: 21, label: '21 ms', note: 'Home fibre, in the same city as the broker.' },
      { ms: 34, label: '34 ms', note: 'Still scrolling? So is your order.' },
      { ms: 52, label: '52 ms', note: 'A phone on a good 5G signal.' },
      { ms: 78, label: '78 ms', note: 'Home fibre, across the Atlantic. The broker has it now.' },
    ]) })),

  sec('server', 'server', '@secondary', box(0),
    w('pip-rack', { steps: rep([
      { part: 'lid', title: 'This is where your terminal lives.', text: 'One rack unit, 4.4 centimetres tall. Keep scrolling and the lid comes off.' },
      { part: 'cpu', title: 'Cores nobody else is using.', text: 'Your vCPUs are pinned to you. A neighbour running a heavy backtest does not slow your terminal down.' },
      { part: 'drives', title: 'Every write goes to two drives.', text: 'NVMe in mirrored pairs. If one fails, the other keeps going while we swap it.' },
      { part: 'power', title: 'Two power supplies, two circuits.', text: 'Either one can carry the machine alone, so maintenance does not need a restart.' },
      { part: 'nic', title: 'And a short cable to your broker.', text: 'Two network ports on separate switches. The last stretch is measured in metres.' },
    ]) })),

  sec('hours', 'hours', '@slip', P('clamp(5rem, 11vw, 10rem)'),
    con({ inner: 1, css_classes: 'split', flex_direction: 'row', flex_direction_tablet: 'column', flex_gap: gap(28, 60), flex_align_items: 'flex-end', flex_align_items_tablet: 'flex-start', flex_justify_content: 'space-between' },
      h('Markets sleep on weekends. Servers do not.', 'h2', '@primary', '$secondary', { _css_classes: 'wide' }),
      p('Pick the rack closest to your broker. The strip shows which sessions are open right now, in your own time.', '@text', { _css_classes: 'side' })),
    w('pip-sessions', { racks: rep([
      { city: 'Secaucus, New Jersey', tz: 'America/New_York', session: 'New York' },
      { city: 'Slough, near London', tz: 'Europe/London', session: 'London' },
      { city: 'Tokyo', tz: 'Asia/Tokyo', session: 'Tokyo' },
      { city: 'Sydney', tz: 'Australia/Sydney', session: 'Sydney' },
    ]) })),

  sec('plans', 'plans', '@salmon', P('clamp(5rem, 11vw, 10rem)'),
    h('Pick a slip.', 'h2', '@primary', '$secondary'),
    w('pip-sizer', { label: 'How many terminals do you run?', value: 3, max: 20 }),
    con({ inner: 1, css_classes: 'slips', container_type: 'grid', grid_columns_grid: fr(3), grid_columns_grid_tablet: fr(1), grid_columns_grid_mobile: fr(1), grid_rows_grid: fr(1), grid_gaps: gap(22) },
      plan('Single', 'white', 29, 1, 3, ['2 pinned vCPU', '4 GB memory', '60 GB mirrored NVMe', 'Windows Server included']),
      plan('Desk', 'yellow', 59, 4, 8, ['4 pinned vCPU', '8 GB memory', '120 GB mirrored NVMe', 'Windows Server included', 'Daily backup, kept 7 days']),
      plan('Floor', 'blue', 119, 9, 20, ['8 pinned vCPU', '16 GB memory', '240 GB mirrored NVMe', 'Windows Server included', 'Daily backup, kept 30 days', 'Second location on standby'])),
    p('Concept prices, billed monthly. No setup fee.', '@primary', { _css_classes: 'fine' })),

  sec('compare', 'compare', '@primary', P('clamp(5rem, 10vw, 9rem)'),
    h('Same strategy, three places to run it.', 'h2', '@salmon', '$secondary', { _css_classes: 'wide' }),
    p(`<div class="tbl" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr><th scope="col"><span class="sr">Question</span></th><th scope="col">Laptop at home</th><th scope="col">General cloud server</th><th scope="col">Pipwire</th></tr></thead><tbody>
<tr><th scope="row">Round trip to the broker</th><td>20 to 250 ms</td><td>2 to 40 ms</td><td>Under 1 ms in the same metro</td></tr>
<tr><th scope="row">Your power goes out</th><td>Open trades are on their own</td><td>Keeps running</td><td>Keeps running</td></tr>
<tr><th scope="row">Windows restarts itself</th><td>Often mid-session</td><td>You schedule it</td><td>Weekends only, with notice</td></tr>
<tr><th scope="row">Someone who knows MetaTrader</th><td>You</td><td>Rarely</td><td>On every shift</td></tr>
<tr><th scope="row">Setup</th><td>None</td><td>A few hours</td><td>We move your terminal for you</td></tr></tbody></table></div>`, '@salmon', { _css_classes: 'compare-table' })),

  sec('faq', 'faq', '@slip', P('clamp(5rem, 11vw, 10rem)'),
    con({ inner: 1, css_classes: 'split', flex_direction: 'row', flex_direction_tablet: 'column', flex_gap: gap(36, 70), flex_align_items: 'flex-start' },
      h('Fair questions.', 'h2', '@primary', '$secondary', { _css_classes: 'narrow' }),
      w('accordion', { _css_classes: 'acc', tabs: rep([
        ['Will this make me a better trader?', 'No. It removes delay and downtime. Your strategy still does the work, and trading still carries risk.'],
        ['Which platforms can I run?', 'Anything that runs on Windows Server: MetaTrader 4 and 5, cTrader, NinjaTrader, or your own Python scripts.'],
        ['How do I know which location to choose?', 'Ask your broker where their trade server is hosted, or send us the server name from your terminal and we will look it up.'],
        ['Can I move my running robots across?', 'Yes. Send us your profile folder. We copy the charts, presets and expert advisors, then you check everything before switching over.'],
        ['What happens if I stop paying?', 'We pause the server and keep your files for 14 days so you can copy them out.'],
      ].map(([a, b]) => ({ tab_title: a, tab_content: `<p>${b}</p>` }))), title_html_tag: 'h3', selected_icon: { value: 'fas fa-plus', library: 'fa-solid' }, selected_active_icon: { value: 'fas fa-minus', library: 'fa-solid' } }))),

  sec('contact', 'contact', '@salmon', P('clamp(5rem, 11vw, 10rem)'),
    con({ inner: 1, css_classes: 'split', flex_direction: 'row', flex_direction_tablet: 'column', flex_gap: gap(40, 80), flex_align_items: 'flex-start' },
      con({ inner: 1, css_classes: 'narrow', flex_gap: gap(22) },
        h('Tell us your broker.', 'h2', '@primary', '$secondary'),
        p('We will reply with the closest rack and a measured round trip, so you can decide with a number in front of you.', '@primary')),
      w('pip-form', { button: 'Send my broker details', done: 'The form works. This is a concept site, so nobody will reply. On a real one, support would answer by email.' }))),
];
const footer = [con({ html_tag: 'footer', css_classes: 'foot', background_background: 'classic', background_color: '@primary', padding: P('3rem', '0px'), flex_gap: gap(40) },
  con({ inner: 1, css_classes: 'foot-row', flex_direction: 'row', flex_direction_mobile: 'column', flex_justify_content: 'space-between', flex_gap: gap(20, 40) },
    p('Pipwire is a concept site, designed and built with Elementor by <a href="https://axelinksystems.com/work">Axelink Systems</a>. It is not a real hosting company.', '@salmon', { _css_classes: 'foot-note' }),
    p('<p><a href="#distance">Distance</a><a href="#server">The server</a><a href="#hours">Hours</a><a href="#plans">Plans</a><a href="#contact">Contact</a></p>', '@salmon', { _css_classes: 'links' })),
  h('Pipwire', 'div', '@salmon', '$primary', { _css_classes: 'wordmark' }))];

export const templates = { kit, header: template('Pipwire header', header, 'container'), footer: template('Pipwire footer', footer, 'container'), home: template('Home', home) };
