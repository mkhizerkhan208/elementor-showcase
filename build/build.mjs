import fs from 'node:fs'; import path from 'node:path'; import esbuild from 'esbuild';
const root = path.resolve(import.meta.dirname, '..');
const only = process.argv[2];
for (const slug of ['pipwire', 'sollaus']) {
  if (only && only !== slug) continue;
  const src = path.join(root, slug, 'src'); if (!fs.existsSync(path.join(src, 'site.mjs'))) continue;
  const out = path.join(root, slug, 'plugin', slug + '-core');
  const site = await import('file:///' + path.join(src, 'site.mjs').replace(/\\/g, '/'));
  const v = { NAME: site.brand.name, SLUG: slug, UP: slug.toUpperCase(), FONT: site.brand.font, FONTFILE: 'font.woff2', DESC: site.brand.desc.replace(/'/g, "\\'"), TAGLINE: site.brand.tagline.replace(/'/g, "\\'"), THEME: site.brand.theme };
  fs.writeFileSync(path.join(out, slug + '-core.php'), fs.readFileSync(path.join(root, 'build/core.php'), 'utf8').replace(/__(NAME|SLUG|UP|FONTFILE|FONT|DESC|TAGLINE|THEME)__/g, (_, k) => v[k]));
  for (const [k, t] of Object.entries(site.templates)) fs.writeFileSync(path.join(out, 'templates', k + '.json'), JSON.stringify(t, null, 1));
  fs.copyFileSync(path.join(src, 'widgets.php'), path.join(out, 'widgets/widgets.php'));
  fs.copyFileSync(path.join(root, 'node_modules', site.brand.fontSrc), path.join(out, 'assets/font.woff2'));
  fs.copyFileSync(path.join(src, 'icon.svg'), path.join(out, 'assets/icon.svg'));
  await esbuild.build({ entryPoints: [path.join(src, 'site.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: path.join(out, 'assets/site.js'), nodePaths: [path.join(root, 'node_modules')] });
  await esbuild.build({ entryPoints: [path.join(src, 'site.css')], minify: true, outfile: path.join(out, 'assets/site.css'), external: ['*.woff2'], bundle: true });
  console.log(slug, 'built', (fs.statSync(path.join(out, 'assets/site.js')).size / 1024 | 0) + ' KB js');
}
