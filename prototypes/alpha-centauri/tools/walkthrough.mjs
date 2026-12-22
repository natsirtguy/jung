// Plays the Dream from title to its last loose end through the real buttons and taps.
//   node tools/walkthrough.mjs [WIDTHxHEIGHT]
import assert from 'assert'; import {open} from './stage.mjs';
const [width, height] = (process.argv[2] ?? '390x844').split('x').map(Number), {page, errors, close} = await open(width, height);
const state = () => page.evaluate(() => { dream.paint(.1); return JSON.parse(JSON.stringify(dream.S)); });
const press = async name => { await page.locator('#nav').getByRole('button', {name, exact: true}).click(); return state(); };
/** Tap the canvas where a named object of the current room appears. */
const tap = async key => { const [x, y] = await page.evaluate(async k => { const {Box3} = await import('three'); dream.paint(0); const v = new Box3().setFromObject(dream.here().room.hot[k]).getCenter(dream.cam.position.clone()); v.project(dream.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, key);
  assert(x > 0 && x < width && y > 0 && y < height, `${key} is off screen at ${x},${y}`); await page.mouse.click(x, y); return state(); };
try {
  await page.locator('#enter').click(); await page.waitForTimeout(1800); let s = await state(); assert.equal(s.at, 'deck/entry');

  // Turn 2: count the stars, set the dials.
  s = await press('Turn around'); assert(!s.state.deck.open); assert.equal(await page.getByRole('button', {name: 'Go through'}).count(), 0);
  await press('Turn around'); await tap('chair'); await press('Sit down');
  const seen = await page.evaluate(async () => { const {beat} = await import('./sky.js'); return [0, 1, 2].map(i => { let up = 0, idle = 0, runs = []; // count bursts by brightness, as a player would
    for (let t = 0; t < 25; t += 1 / 60) { const v = beat(i, t)[0]; if (v > .5 && !up) { up = 1; if (idle > 1.6) runs.push(0); if (runs.length) runs[runs.length - 1]++; idle = 0; } else if (v < .1) up = 0; idle += 1 / 60; } return runs[0]; }); });
  await press('Look down at the armrest');
  const ys = await page.evaluate(() => dream.here().room.dials.map(d => d.getWorldPosition(dream.cam.position.clone()).project(dream.cam).y)); assert(ys[0] > ys[1] && ys[1] > ys[2], 'the dial plate must be the right way up');
  for (let i = 0; i < 3; i++) for (let k = 1; k < seen[i]; k++) { assert(!s.state.deck.open); s = await tap('dial' + i); } assert(s.state.deck.open, 'counting the stars must open the hatch');
  await press('Look up'); await press('Stand up'); await press('Turn around'); s = await press('Go through'); assert.equal(s.at, 'kitchen/entry'); console.log('deck solved with', seen.join(', '));

  // Turn 3: lay the table as it is in the photograph.
  await press('Look right'); s = await tap('door'); assert(!s.state.kitchen.open && s.at === 'kitchen/wall', 'the back door must start latched');
  await tap('photo'); await press('Go to the table'); const answer = await page.evaluate(async () => (await import('./kitchen.js')).ANSWER);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 5 && s.state.kitchen.set[i] !== answer[i]; k++) { assert(!s.state.kitchen.open); s = await tap('place' + i); } assert(s.state.kitchen.open, 'the right table must open the door');
  await press('Look right'); s = await press('Go to the door'); assert.equal(s.at, 'kitchen/rain'); await page.waitForFunction(() => /next dreamer/.test(document.getElementById('line').textContent), null, {polling: 100});

  // And everything still connects backwards.
  await press('Step back'); await press('Turn away'); await press('Turn around'); s = await press('Go back through'); assert.equal(s.at, 'deck/entry'); assert(s.state.deck.open && s.state.kitchen.open);
  assert.deepEqual(errors, []); console.log(`ok ${width}x${height}: title to last loose end and back`);
} catch (e) { console.log(errors.join('\n')); throw e; } finally { await close(); }
