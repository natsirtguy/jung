// Plays the scene from title to ending through the real buttons and taps, on desktop and phone sizes.
// Run: npm i playwright three@0.180.0 && node walkthrough.mjs
import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert';
const root = import.meta.dirname, lib = process.env.THREE_DIR || path.join(root, 'node_modules/three');
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const server = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, {'content-type': types[path.extname(f)]}).end(fs.readFileSync(f)); }).listen(0);
const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});

async function play(width, height) {
  const page = await browser.newPage({viewport: {width, height}}), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**', r => r.fulfill({contentType: 'text/javascript', path: lib + new URL(r.request().url()).pathname.split('three@0.180.0')[1]}));
  await page.route('https://fonts.googleapis.com/**', r => r.abort());
  await page.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 1e9); }); // we draw frames by hand: software GL is slow
  const state = () => page.evaluate(() => { dream.paint(.1); return {...dream.S, dial: [...dream.S.dial]}; });
  const press = async name => { await page.getByRole('button', {name, exact: true}).click(); return state(); };
  /** Tap the canvas where a named object currently appears. */
  const tap = async expr => { const [x, y] = await page.evaluate(e => { dream.paint(0); const o = eval(e), v = o.getWorldPosition(dream.cam.position.clone()); v.project(dream.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, expr);
    assert(x > 0 && x < width && y > 0 && y < height, `${expr} is off screen at ${x},${y}`); await page.mouse.click(x, y); return state(); };

  await page.goto(url); assert.equal((await press('Enter the Dream')).view, 'entry');
  await page.waitForTimeout(1800);
  await press('Turn around'); let s = await tap('dream.W.hatch'); assert(!s.open && s.view === 'hatch', 'hatch must start shut');
  assert.equal(await page.getByRole('button', {name: 'Go through'}).count(), 0);
  await press('Turn around'); await press('Turn around'); await press('Turn around');
  s = await page.evaluate(() => { dream.go('chair'); return dream.S.view; }); await press('Sit down');
  // Count pulses by watching the sky's brightness, as a player would, rather than reading the answer.
  const seen = await page.evaluate(() => { const up = [0, 0, 0], runs = [[], [], []], idle = [0, 0, 0]; const real = dream.paint;
    for (let f = 0; f < 60 * 25; f++) { dream.tick(1 / 60); const p = dream.pulses(); p.forEach((v, i) => { if (v > .5 && !up[i]) { up[i] = 1; if (idle[i] > 1.6) runs[i].push(0); if (runs[i].length) runs[i][runs[i].length - 1]++; idle[i] = 0; } else if (v < .1) { up[i] = 0; } idle[i] += 1 / 60; }); }
    return runs.map(r => r[0]); });
  await press('Look down at the armrest');
  const ys = await page.evaluate(() => dream.W.dials.map(d => d.getWorldPosition(dream.cam.position.clone()).project(dream.cam).y)); assert(ys[0] > ys[1] && ys[1] > ys[2], 'the dial plate must be the right way up');
  for (let i = 0; i < 3; i++) for (let k = 1; k < seen[i]; k++) s = await tap(`dream.W.dials[${i}]`);
  assert.deepEqual(s.dial.map(d => d + 1), seen); assert(s.open, 'counting the stars must open the hatch');
  await page.evaluate(() => { for (let i = 0; i < 60; i++) dream.S.roll = 1; });
  await press('Look up'); await press('Stand up'); await press('Turn around'); s = await press('Go through'); assert.equal(s.view, 'dark');
  await page.waitForFunction(() => /next dreamer/.test(document.getElementById('line').textContent), null, {polling: 100});
  assert.deepEqual(errors, []); await page.close(); console.log(`ok ${width}x${height}: stars pulsed ${seen.join(', ')}; hatch opened; reached the dark`);
}
try { await Promise.all([play(720, 450), play(390, 844)]); } finally { await browser.close(); server.close(); }
