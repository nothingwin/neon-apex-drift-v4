// Smoke test NEON APEX DRIFT v4: serves game/, loads the title screen and
// each staged shot in headless Chromium, reports console errors and whether
// the canvas painted (non-blank pixels).
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const require = createRequire('/home/hatch/workspace/tools/game-engine/');
const { chromium } = require('playwright');

const GAME_DIR = '/home/hatch/workspace/garapan/makefun/repos/neon-apex-drift-v4/game';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };

const server = createServer((req, res) => {
  const path = join(GAME_DIR, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
  try {
    const data = readFileSync(path);
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('nf');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

async function check(url, label, waitMs) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(waitMs);
  const painted = await page.evaluate(() => {
    const c = document.getElementById('game');
    const x = c.getContext('2d');
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let varied = 0;
    let last = -1;
    for (let i = 0; i < d.length; i += 4013 * 4) {
      const v = d[i] + d[i + 1] * 3 + d[i + 2] * 7;
      if (v !== last) varied++;
      last = v;
    }
    return { varied, status: document.getElementById('status').textContent };
  });
  console.log(`${label}: errors=${errors.length} variedSamples=${painted.varied} status="${painted.status}"`);
  for (const e of errors) console.log('  ERR: ' + e.slice(0, 300));
  await page.close();
  return errors.length === 0;
}

let ok = true;
ok = (await check(`http://127.0.0.1:${port}/index.html`, 'title', 2500)) && ok;
for (const n of [1, 2, 3, 4]) {
  ok = (await check(`http://127.0.0.1:${port}/index.html?shot=${n}`, `shot ${n}`, 3500)) && ok;
}
// Gameplay sanity: start a quick race via keyboard and hold throttle 5s.
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Enter'); // title -> setup
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter'); // setup -> race (quick, track 0)
  await page.waitForTimeout(500);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(6000);
  await page.keyboard.up('ArrowUp');
  const state = await page.evaluate(() => document.getElementById('status').textContent);
  console.log(`gameplay: errors=${errors.length} status="${state}"`);
  for (const e of errors) console.log('  ERR: ' + e.slice(0, 300));
  ok = errors.length === 0 && ok;
  await page.close();
}
await browser.close();
server.close();
console.log(ok ? 'SMOKE OK' : 'SMOKE FAILED');
process.exit(ok ? 0 : 1);
