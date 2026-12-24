import {parts, touching, switches} from '../gears.js';
export const start = 'entry', goal = 'aboard';
export async function check({page, state, click, assert, go}) {
  const now = async () => (await state()).state.dock, wait = s => page.evaluate(s => { for (let i = 0; i < s * 10; i++) step(.1); }, s);
  // the clues must agree with the board: wheels that touch turn opposite ways
  for (const [a, b] of touching) assert.notEqual(parts[a].turn, parts[b].turn);
  // the way back leads into the lake room, and the hatch is shut
  await go('back'); assert.equal((await click('passage')).at, 'lakeroom/window'); await go('west'); assert.equal((await click('hatch')).at, 'dock/west');
  // turning works from the places where the puzzle is studied, not only from the middle of the room
  await go('ship'); assert.equal((await click('right')).at, 'dock/east'); await go('board'); assert.equal((await click('left')).at, 'dock/ship'); await go('board'); assert.equal((await click('right')).at, 'dock/cupboard'); assert.equal((await click('left')).at, 'dock/board');
  // no wheels until the cupboard is open: the pegs are bare and the handle does nothing
  await click('peg0'); await click('lever'); assert(!(await now()).open); assert(await page.evaluate(() => !dream.spot('cup')));
  // the sheet can be read from across the room; the cupboard opens for that setting only
  await go('back'); assert.equal((await click('sheet')).at, 'dock/sheet'); await go('cupboard');
  for (let i = 0; i < 5; i++) { while ((await now()).switches[i] !== switches[i]) { assert(!(await now()).box); await click('switch' + i); } } assert((await now()).box); await wait(2);
  assert.equal((await click('wheels')).at, 'dock/board'); await wait(2);
  // lifting and stepping away changes nothing; the same wheel twice turns it over; a wheel can go to a peg and back to the tray
  const was = await now(); await click('cup'); await click('down'); await click('board'); assert.deepEqual([(await now()).slots, (await now()).turn], [was.slots, was.turn]);
  await click('cup'); await click('cup'); assert.equal((await now()).turn.cup, -was.turn.cup); await click('cup'); await click('cup'); assert.equal((await now()).turn.cup, was.turn.cup);
  await click('cup'); await click('peg2'); await wait(1); assert.equal((await now()).slots[2], 'cup'); await click('lever'); assert(!(await now()).open); await click('cup'); await click('rest0'); await wait(1); assert.deepEqual((await now()).slots, was.slots);
  // the ship's tune is the solution, in order; the board hums what is hung on it, and answers what belongs
  const tune = view => page.evaluate(v => { dream.go('dock/' + v); const m = dream.room('dock').music, out = []; for (let i = 0; i < 260 && out.length < 5; i++) { const was = m.last; step(.1); if (m.last !== was) out.push(m.last); } return out; }, view);
  assert.deepEqual((await tune('ship')).map(n => [n.place, n.kind, n.turn]), parts.map(p => [p.key, p.gear, p.turn])); assert.equal((await tune('board')).length, 0);
  // hang them wrongly first, then swap on the board; right places alone are not enough, and nor are wheels that merely run
  await go('board'); const wrong = ['key', 'lamp', 'cup', 'book', 'window']; for (let i = 0; i < 5; i++) { await click(wrong[i]); await click('peg' + i); await wait(1); } assert((await tune('board')).every(n => !n.answered));
  for (let i = 0; i < 5; i++) { const o = (await now()).slots; if (o[i] !== parts[i].gear) { await click(parts[i].gear); await click(o[i]); await wait(1); } }
  assert.deepEqual((await now()).slots.slice(0, 5), parts.map(p => p.gear)); await click('lever'); await wait(3); assert(!(await now()).open);
  for (const p of parts) if ((await now()).turn[p.gear] === p.turn) { await click(p.gear); await click(p.gear); } await click('lever'); await wait(4); assert(!(await now()).open);
  for (const p of parts) { await click(p.gear); await click(p.gear); } assert((await tune('board')).every(n => n.answered)); await click('lever'); assert((await now()).open);
  await wait(4); assert.equal((await state()).at, 'dock/ship'); await go('west'); assert.equal((await click('gangway')).at, 'dock/aboard');
}
