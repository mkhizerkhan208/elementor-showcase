// contact sheet: node build/sheet.mjs <dir> <prefix> <cols> <cellWidth>
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const [dir, pre, cols, cw] = process.argv.slice(2); const fl = fs.readdirSync(dir).filter((f) => f.startsWith(pre) && !f.startsWith('sheet') && f.endsWith('.jpg')).sort((a, b) => fs.statSync(path.join(dir, a)).mtimeMs - fs.statSync(path.join(dir, b)).mtimeMs);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }); const p = await b.newPage(); await p.setViewport({ width: cols * cw, height: 600 });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;background:#777;font:12px sans-serif">` + fl.map((f) => `<div>${f}<img style="width:100%;display:block" src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}"></div>`).join(''), { waitUntil: 'load' });
await p.screenshot({ path: path.join(dir, 'sheet_' + pre + '.jpg'), type: 'jpeg', quality: 78, fullPage: true }); await b.close();
