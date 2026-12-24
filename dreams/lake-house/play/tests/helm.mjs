import {courses, route, tune, turnOf, figures} from '../courses.js';
import {parts} from '../gears.js';
import {attitude} from '../heavens.js';
import {Vector3} from 'three';
export const start = 'entry', goal = 'doorstep', steps = 320;
export async function check({page, state, click, assert, go}) {
  const now = async () => (await state()).state.helm, wait = s => page.evaluate(s => { for (let i = 0; i < s * 10; i++) step(.1); }, s);
  const steer = async runs => { for (const r of runs) for (let i = 0; i < Math.abs(r); i++) await click(r > 0 ? 'starboard' : 'port'); };
  // no course is the beginning of another, so the wheel can never stop early; the notes run the way they did in the dock
  const all = Object.keys(courses).map(tune); for (const a of all) { a.forEach((r, i) => i && assert(r * a[i - 1] < 0)); for (const b of all) if (a !== b) assert(a.some((r, i) => i === a.length - 1 ? Math.sign(r) !== Math.sign(b[i] ?? 0) || Math.abs(b[i]) < Math.abs(r) : r !== b[i])); }
  for (const p of parts) assert.equal(turnOf[p.gear], p.turn); for (const k in courses) { assert(figures[k].stars.length <= 16); assert(figures[k].lines.flat().every(i => figures[k].stars[i])); }
  // the sky is fixed and every course ends facing its own figure, well clear of the others and of where it started
  const facing = runs => new Vector3(0, 0, -1).applyQuaternion(attitude(runs)), ends = [[], ...all].map(facing); ends.forEach((a, i) => ends.forEach((b, j) => i < j && assert(a.angleTo(b) > .3)));
  const ahead = async k => page.evaluate(k => { const {room} = dream.here(), f = room.sky.figs[k].g, v = f.getWorldPosition(f.position.clone()); return Math.hypot(v.x, v.y - 1.62) / -(v.z - 1); }, k);
  // the way back, and the log one turn from the wheel
  await go('back'); assert.equal((await click('gangway')).at, 'dock/west'); await go('entry'); assert.equal((await click('wheel')).at, 'helm/helm'); assert.equal((await click('left')).at, 'helm/log'); assert.equal((await click('right')).at, 'helm/helm');
  // the button does nothing without a course; right climbs and left falls; one note too many and the wheel lets go
  await click('go'); assert.equal((await now()).leg, 0); const n = await page.evaluate(() => dream.room('helm').music.notes.length); await steer([2, -1]); const [a, b, c] = await page.evaluate(n => dream.room('helm').music.notes.slice(n), n); assert(b > a && c < b); await wait(2); assert.deepEqual((await now()).course, []);
  // stopping to think costs nothing on a course that could still be right; the cap clears it; so does walking away
  await steer([3]); await wait(8); assert.deepEqual((await now()).course, [3]); await click('hub'); assert.deepEqual((await now()).course, []); await steer([2]); await click('left'); await click('right'); assert.deepEqual((await now()).course, []);
  // a real course to somewhere else: the ship declines
  await steer(tune('jill')); assert.deepEqual((await now()).course, tune('jill')); await click('go'); assert.deepEqual([(await now()).leg, (await now()).course], [0, []]);
  // turned by hand, all the way round: the same notes, and past the last one the wheel holds
  const turn = async r => { const [x, y, R] = await page.evaluate(() => { step(1); const {room} = dream.here(), v = room.hot.wheel.position.clone(), P = room.hot.wheel.getWorldPosition(v).clone(), e = v.clone().setFromMatrixColumn(dream.cam.matrixWorld, 0).multiplyScalar(.2).add(P).project(dream.cam); P.project(dream.cam); return [(P.x + 1) / 2 * innerWidth, (1 - P.y) / 2 * innerHeight, (e.x - P.x) / 2 * innerWidth]; }); const at = a => [x + R * Math.sin(a), y - R * Math.cos(a)];
    await page.mouse.move(...at(0)); await page.mouse.down(); const end = (r + Math.sign(r) * .35) * Math.PI / 6; for (let i = 1; i <= 24; i++) await page.mouse.move(...at(end * i / 24)); await page.mouse.up(); };
  for (const [leg, k] of route.entries()) { for (const r of tune(k)) await turn(r); assert.deepEqual((await now()).course, tune(k)); await turn(2); assert.deepEqual((await now()).course, tune(k)); await wait(4); assert(Math.abs(await ahead(k)) < .02); await click('go'); assert.equal((await now()).leg, leg + 1); await click('starboard'); assert.deepEqual((await now()).course, []); await wait(6); }
  // arrived: the house can be reached, from the wheel and from the door of the cabin
  assert.equal((await click('house')).at, 'helm/doorstep'); await click('door'); assert.equal((await click('up')).at, 'helm/above'); await click('down'); await click('down'); assert.equal((await click('house')).at, 'helm/doorstep');
}
