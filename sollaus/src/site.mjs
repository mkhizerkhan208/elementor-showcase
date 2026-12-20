import { maker, template } from '../../build/el.mjs';
const { box, sz, con, w, rep, h, p, btn, gap } = maker('sollaus');
export const brand = {
  name: 'Sollaus', font: 'Geologica', theme: '#1B2350',
  fontSrc: '@fontsource-variable/geologica/files/geologica-latin-full-normal.woff2',
  tagline: 'Seven glass cabins in the polar night',
  desc: 'Seven glass cabins on an Arctic fjord, open only while the sun is gone. A concept site built with Elementor.',
};
const c = (size) => ({ unit: 'custom', size, sizes: [] });
const ty = (id, title, size, weight, lh, ls) => ({ _id: id, title, typography_typography: 'custom', typography_font_family: brand.font, typography_font_size: c(size), typography_font_weight: String(weight), typography_line_height: sz(lh, 'em'), typography_letter_spacing: sz(ls, 'em') });
const col = (id, title, color) => ({ _id: id, title, color });
const kit = {
  system_colors: [col('primary', 'Snow', '#EEF3FF'), col('secondary', 'Lamp', '#FFC27A'), col('text', 'Snow, softer', '#CFD9F5'), col('accent', 'Aurora', '#7CF5C4')],
  custom_colors: [col('night', 'Night', '#0B1030'), col('dawn', 'Dawn', '#FFD9CF')],
  system_typography: [ty('primary', 'Display', 'clamp(3.1rem, 9.4vw, 10rem)', 200, .94, -.05), ty('secondary', 'Section title', 'clamp(2.4rem, 5.6vw, 5.8rem)', 200, 1, -.04), ty('text', 'Body', 'clamp(1.08rem, 1.3vw, 1.3rem)', 300, 1.55, 0), ty('accent', 'Label', '1rem', 500, 1.3, 0)],
  custom_typography: [ty('third', 'Small title', 'clamp(1.5rem, 2.3vw, 2.3rem)', 300, 1.15, -.02)],
  body_background_background: 'classic', body_background_color: '#0B1030', container_width: sz(1360), default_generic_fonts: 'Arial, sans-serif',
};
const X = 'clamp(1.15rem, 4vw, 4rem)';
const P = (t, b = t) => ({ unit: 'custom', top: t, right: X, bottom: b, left: X, isLinked: false });
const vh = (n) => ({ unit: 'vh', size: n, sizes: [] });
// Every section carries the hour of the night it happens at; the sky widget reads data from the class "t-HHMM".
const hour = (cls, id, t, min, set, ...k) => con({ html_tag: 'section', css_classes: `hour t-${t} ${cls}`, _element_id: id, min_height: vh(min), padding: P('7rem'), ...set }, ...k);

const header = [con({ html_tag: 'header', css_classes: 'top', flex_direction: 'row', flex_direction_mobile: 'row', flex_align_items: 'center', flex_justify_content: 'space-between', padding: P('1.2rem') },
  h('<a href="#main">Sollaus</a>', 'div', '@primary', '$third', { _css_classes: 'logo' }),
  con({ inner: 1, html_tag: 'nav', css_classes: 'nav', flex_direction: 'row', flex_direction_mobile: 'row', flex_align_items: 'center', flex_gap: gap(0, 30) },
    p('<p><a href="#cabin">The cabin</a><a href="#aurora">Aurora</a><a href="#days">Days</a></p>', '@primary', { _css_classes: 'links' }),
    btn('Ask for dates', '#stay', { _css_classes: 'cta' })))];

const fact = (a, b) => con({ inner: 1, css_classes: 'fact', flex_gap: gap(6) }, h(a, 'h3', '@primary', '$third'), p(b, '@text'));
const home = [
  w('sol-sky', { lat: 'Arctic Norway', kp: sz(4) }),

  hour('dusk', 'top', '1500', 100, { flex_justify_content: 'flex-end', padding: P('8rem', '3.2rem') },
    h('The sun left<br>in November.', 'h1', '@primary', '$primary'),
    con({ inner: 1, css_classes: 'under', flex_direction: 'row', flex_direction_mobile: 'column', flex_align_items: 'flex-end', flex_align_items_mobile: 'flex-start', flex_justify_content: 'space-between', flex_gap: gap(20, 40) },
      p('It comes back in mid-January. In between, seven glass cabins on an Arctic fjord stay lit. Scroll to spend one night here.', '@text', { _css_classes: 'lede' }),
      p('<p class="hint">15:00, the last of the light</p>', '@primary', { _css_classes: 'side' }))),

  hour('arrive', 'cabin', '1720', 150, { flex_justify_content: 'center' },
    con({ inner: 1, css_classes: 'col', flex_gap: gap(24) },
      h('Walk towards the light.', 'h2', '@primary', '$secondary'),
      p('Each cabin is one room: a bed, a stove, a long bench and a roof you can see straight through. The next cabin is a short walk away, so the snow stays quiet.', '@text'))),

  hour('inside', '', '1900', 170, { flex_justify_content: 'center' },
    con({ inner: 1, css_classes: 'col right', flex_gap: gap(34) },
      h('One room, three warm things.', 'h2', '@primary', '$secondary'),
      fact('A stove', 'Birch logs are stacked by the door. It takes about ten minutes to warm the room, and it burns until morning.'),
      fact('A heated roof', 'A thin film in the glass melts the snow as it lands, so the sky stays clear above the bed.'),
      fact('Dinner in a pot', 'Cod stew or root vegetables, left on your step at seven. You eat when you want to.'))),

  hour('lights', 'aurora', '2230', 170, { flex_justify_content: 'space-between', padding: P('8rem', '5rem') },
    con({ inner: 1, css_classes: 'col', flex_gap: gap(22) },
      h('Then the sky starts moving.', 'h2', '@primary', '$secondary'),
      p('Aurora strength is measured on a scale from 0 to 9. Around here, 2 is enough on a clear night. Try it.', '@text')),
    w('sol-dial', { label: 'Aurora strength', value: 4, notes: rep([
      { from: 0, text: 'Quiet. Stars only, and that is a good night too.' }, { from: 2, text: 'A pale band, low in the north.' }, { from: 4, text: 'Green curtains overhead. We ring the bell for this.' },
      { from: 6, text: 'Purple edges, moving fast. Nobody sleeps.' }, { from: 8, text: 'Rare. People see this one in Scotland too.' }] ) })),

  hour('stars', '', '0240', 150, { flex_justify_content: 'center' },
    con({ inner: 1, css_classes: 'centre', flex_gap: gap(26), flex_align_items: 'center' },
      h('Hold still for an hour.', 'h2', '@primary', '$secondary'),
      p('Leave a camera open long enough and the stars draw circles. Press and hold to do it now.', '@text'),
      w('sol-expose', { button: 'Hold to open the shutter', done: 'Let go to close it' }))),

  hour('days', 'days', '0800', 130, { flex_justify_content: 'center' },
    h('What people do without a sun.', 'h2', '@primary', '$secondary', { _css_classes: 'wide' }),
    w('sol-days', { rows: rep([
      { time: '09:30', title: 'Breakfast in the boathouse', text: 'Coffee, brown cheese, waffles. The only meal everyone eats together.' },
      { time: '11:00', title: 'Two hours of blue light', text: 'The sun stays under the horizon but the snow glows. Bring a camera, or skis.' },
      { time: '14:00', title: 'Sauna, then fjord', text: 'The water is four degrees. There is a ladder and a very warm room next to it.' },
      { time: '17:00', title: 'Nothing at all', text: 'The most booked activity. Bring a long book.' }]) })),

  hour('dawn', 'stay', '1030', 120, { flex_justify_content: 'center' },
    con({ inner: 1, css_classes: 'split', flex_direction: 'row', flex_direction_tablet: 'column', flex_align_items: 'flex-start', flex_gap: gap(40, 90) },
      con({ inner: 1, css_classes: 'half', flex_gap: gap(22) },
        h('Stay until it gets light.', 'h2', '@night', '$secondary'),
        p('We open from 27 November to 15 January. Two nights is the shortest stay, so you get a second chance at a clear sky.', '@night')),
      w('sol-stay', { from: '2026-11-27', to: '2027-01-15', min: 2, button: 'Ask for these nights', done: 'The form works. This is a concept site, so nothing is booked. On a real one, the host would reply with which cabins are free.' }))),
];
const footer = [con({ html_tag: 'footer', css_classes: 'foot', padding: P('3rem', '2rem'), flex_gap: gap(20, 40), flex_direction: 'row', flex_direction_mobile: 'column', flex_justify_content: 'space-between', flex_align_items: 'flex-end', flex_align_items_mobile: 'flex-start' },
  p('Sollaus is a concept site, designed and built with Elementor by <a href="https://axelinksystems.com/work">Axelink Systems</a>. The cabins are not real. The polar night is.', '@night', { _css_classes: 'foot-note' }),
  p('<p><a href="#top">Back to 15:00</a></p>', '@night', { _css_classes: 'links' }))];

export const templates = { kit, header: template('Sollaus header', header, 'container'), footer: template('Sollaus footer', footer, 'container'), home: template('Home', home) };
