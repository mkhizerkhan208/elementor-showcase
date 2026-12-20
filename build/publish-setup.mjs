// Writes the Cloudflare configs and the WordPress Playground blueprints for both sites.
import fs from 'node:fs';
const REPO = 'https://github.com/mkhizerkhan208/elementor-showcase';
for (const [slug, name, about] of [['pipwire', 'Pipwire', 'Trading server host concept site'], ['sollaus', 'Sollaus', 'Polar night cabins concept site']]) {
  fs.mkdirSync(`static-demo/${slug}`, { recursive: true });
  fs.writeFileSync(`static-demo/${slug}/wrangler.jsonc`, JSON.stringify({
    name: `${slug}-demo`, compatibility_date: '2026-11-01', main: '../worker.js',
    assets: { directory: 'public', binding: 'ASSETS', not_found_handling: '404-page', run_worker_first: ['/wp-json/*'] },
    workers_dev: false, preview_urls: false, routes: [{ pattern: `${slug}.axelinksystems.com`, custom_domain: true }],
  }, null, 2) + '\n');
  fs.writeFileSync(`${slug}/blueprint-live.json`, JSON.stringify({
    $schema: 'https://playground.wordpress.net/blueprint-schema.json', meta: { title: name, description: `${about}, built with free Elementor and custom widgets.`, author: 'Axelink Systems' },
    landingPage: '/', preferredVersions: { php: '8.3', wp: 'latest' }, features: { networking: true }, login: true,
    steps: [
      { step: 'installPlugin', pluginData: { resource: 'wordpress.org/plugins', slug: 'elementor' }, options: { activate: true } },
      { step: 'installTheme', themeData: { resource: 'wordpress.org/themes', slug: 'hello-elementor' }, options: { activate: true } },
      { step: 'installPlugin', pluginData: { resource: 'git:directory', url: REPO, ref: 'main', refType: 'branch', path: `${slug}/plugin/${slug}-core` }, options: { activate: true, targetFolderName: `${slug}-core` } },
      { step: 'runPHP', code: `<?php require '/wordpress/wp-load.php'; ${slug}_seed();` },
    ],
  }, null, 2) + '\n');
}
const ed = (f, a, b) => { const s = fs.readFileSync(f, 'utf8'); if (s.includes(a)) fs.writeFileSync(f, s.replace(a, () => b)); else if (!s.includes(b)) console.log('MISS', f, a); };
ed('pipwire/src/site.mjs', 'Saved. On a live site, the support team would reply to this by email.', 'The form works. This is a concept site, so nobody will reply. On a real one, support would answer by email.');
ed('sollaus/src/site.mjs', 'Saved. On a live site, the host would reply with which cabins are free.', 'The form works. This is a concept site, so nothing is booked. On a real one, the host would reply with which cabins are free.');
const p = JSON.parse(fs.readFileSync('package.json', 'utf8')); delete p.dependencies.gsap; delete p.dependencies.lenis; Object.assign(p, { description: 'Two concept sites built with free Elementor and custom widgets', license: 'GPL-2.0-or-later' }); fs.writeFileSync('package.json', JSON.stringify(p, null, 2) + '\n');
fs.writeFileSync('.gitignore', `node_modules/\nvendor/\nstatic-demo/*/public/\n.wrangler/\n# one-off patch scripts\nbuild/p[0-9]*.mjs\nbuild/hitch.mjs\nbuild/kp9.mjs\n`);
