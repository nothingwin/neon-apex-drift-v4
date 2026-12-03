// Probe race state: load a shot or play a race, dump player lap state.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const require = createRequire('/home/hatch/workspace/tools/game-engine/');
const { chromium } = require('playwright');
const GAME_DIR = '/home/hatch/workspace/garapan/makefun/repos/neon-apex-drift-v4/game';
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = join(GAME_DIR, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
  try { res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' }); res.end(readFileSync(path)); }
  catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

// Shot 3 state.
{
  const page = await browser.newPage({ viewport: { width: 1040, height: 680 } });
  await page.goto(`http://127.0.0.1:${port}/index.html?shot=3`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const s = await page.evaluate(() => {
    const G = window.__apex;
    const p = G.race.player;
    return {
      raceTime: G.race.raceTime.toFixed(2), state: G.race.state, over: G.race.over,
      lap: p.lap, lapTimes: p.lapTimes.map((t) => +t.toFixed(2)),
      lapStart: p.lapStart.toFixed(2), finished: p.finished, finishTime: p.finishTime,
      position: p.position, circuitLen: Math.round(G.race.circuit.length),
    };
  });
  console.log('shot3 player:', JSON.stringify(s));
  await page.close();
}
// Real race: throttle 70s on Neon Bay, dump lap state + track length + par check.
{
  const page = await browser.newPage({ viewport: { width: 1040, height: 680 } });
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(70000);
  await page.keyboard.up('ArrowUp');
  const s = await page.evaluate(() => {
    const G = window.__apex;
    const p = G.race.player;
    return {
      raceTime: G.race.raceTime.toFixed(1), state: G.race.state,
      lap: p.lap, lapTimes: p.lapTimes.map((t) => +t.toFixed(2)),
      bestLap: p.bestLap && +p.bestLap.toFixed(2), position: p.position,
      circuitLen: Math.round(G.race.circuit.length), par: G.race.trackDef.par,
    };
  });
  console.log('real race 70s:', JSON.stringify(s));
  await page.close();
}
await browser.close();
server.close();
