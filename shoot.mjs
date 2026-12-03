// Render the 4 staged screenshots for NEON APEX DRIFT v4 (make.fun racing).
// Serves game/ locally, opens ?shot=1..4 in headless Chromium (Playwright),
// captures the canvas at exactly 1024x640 as PNG, then quantizes with PIL
// (adaptive palette) until each file is <= 262144 bytes.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execFileSync } from 'node:child_process';

const require = createRequire('/home/hatch/workspace/tools/game-engine/');
const { chromium } = require('playwright');

const GAME_DIR = '/home/hatch/workspace/garapan/makefun/repos/neon-apex-drift-v4/game';
const OUT_DIR = '/home/hatch/workspace/garapan/makefun/repos/neon-apex-drift-v4/screenshots';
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

const SHOTS = [
  { n: 1, name: '1-volcano-drift.png' },
  { n: 2, name: '2-rain-overtake.png' },
  { n: 3, name: '3-photo-finish.png' },
  { n: 4, name: '4-results.png' },
];

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1040, height: 680 }, deviceScaleFactor: 1 });

for (const s of SHOTS) {
  await page.goto(`http://127.0.0.1:${port}/index.html?shot=${s.n}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const el = page.locator('#game');
  const box = await el.boundingBox();
  const out = join(OUT_DIR, s.name);
  // Clip off the canvas element's 1px border: exact 1024x640 of game pixels.
  await page.screenshot({
    path: out, type: 'png',
    clip: { x: Math.round(box.x) + 1, y: Math.round(box.y) + 1, width: 1024, height: 640 },
  });
  let size = statSync(out).size;
  console.log(`${s.name}: raw PNG bytes=${size}`);
  // Quantize with PIL until under the cap (PNG stays PNG).
  let colors = 256;
  while (size > 262144 && colors >= 32) {
    execFileSync('python3', ['-c',
      `from PIL import Image; im=Image.open(${JSON.stringify(out)}); im.convert('P', palette=Image.ADAPTIVE, colors=${colors}).save(${JSON.stringify(out)}, optimize=True)`,
    ], { stdio: 'inherit' });
    size = statSync(out).size;
    console.log(`  quantized to ${colors} colors: bytes=${size}`);
    colors = Math.floor(colors / 2);
  }
  if (size > 262144) console.log(`  WARNING: ${s.name} still over cap at ${size} bytes`);
}
await browser.close();
server.close();
console.log('done');
