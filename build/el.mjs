// Tiny DSL that writes real Elementor page data (containers + widgets), importable as templates.
import crypto from 'node:crypto';
export function maker(seed) {
  let n = 0;
  const id = () => crypto.createHash('md5').update(seed + n++).digest('hex').slice(0, 7);
  const box = (t, r = t, b = t, l = r, unit = 'px') => ({ unit, top: String(t), right: String(r), bottom: String(b), left: String(l), isLinked: false });
  const sz = (size, unit = 'px') => ({ unit, size, sizes: [] });
  const gap = (row, col = row, unit = 'px') => ({ row: String(row), column: String(col), unit, isLinked: row === col });
  const norm = (s) => {
    const o = {}, g = {};
    for (const [k, v] of Object.entries(s)) {
      if (typeof v === 'string' && v.startsWith('@')) g[k] = `globals/colors?id=${v.slice(1)}`;
      else if (typeof v === 'string' && v.startsWith('$')) { g[k + '_typography'] = `globals/typography?id=${v.slice(1)}`; }
      else o[k] = v;
    }
    if (Object.keys(g).length) o.__globals__ = g;
    return o;
  };
  let depth = 0;
  const con = (settings, ...kids) => ({
    id: id(), elType: 'container', isInner: !!settings.inner,
    settings: norm((({ inner, ...r }) => ({ content_width: 'full', flex_gap: gap(0), padding: box(0), ...r }))(settings)),
    elements: kids.flat().filter(Boolean),
  });
  const w = (widgetType, settings = {}) => ({ id: id(), elType: 'widget', widgetType, isInner: false, settings: norm(settings), elements: [] });
  const rep = (arr) => arr.map((x) => ({ _id: id(), ...x }));
  return {
    box, sz, gap, con, w, rep, id,
    h: (title, tag, color, style, extra = {}) => w('heading', { title, header_size: tag, title_color: color, typography: style, ...extra }),
    p: (html, color, extra = {}) => w('text-editor', { editor: html.startsWith('<') ? html : `<p>${html}</p>`, text_color: color, typography: '$text', ...extra }),
    btn: (text, url, extra = {}) => w('button', { text, link: { url, is_external: '', nofollow: '' }, ...extra }),
  };
}
export const template = (title, content, type = 'page') => ({ version: '0.4', title, type, content, page_settings: [] });
