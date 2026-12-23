import {parts, touching} from '../gears.js';
export const start = 'entry', goal = 'aboard';
export async function check({page, state, click, assert, go}) {
  const now = async () => (await state()).state.dock, wait = s => page.evaluate(s => { for (let i = 0; i < s * 10; i++) step(.1); }, s);
  // the clues must agree with the board: wheels that touch turn opposite ways
  for (const [a, b] of touching) assert.notEqual(parts[a].turn, parts[b].turn);
  // the way back leads into the lake room, and the hatch is shut
  await go('back'); assert.equal((await click('passage')).at, 'lakeroom/window'); await go('west'); assert.equal((await click('hatch')).at, 'dock/west');
  // lifting and stepping away changes nothing; the same wheel twice turns it over; two wheels change places
  await go('board'); const was = await now(); await click('cup'); await click('down'); await click('board'); assert.deepEqual([(await now()).order, (await now()).turn], [was.order, was.turn]);
  await click('cup'); await click('cup'); assert.equal((await now()).turn.cup, -was.turn.cup); await click('cup'); await click('cup'); assert.equal((await now()).turn.cup, was.turn.cup);
  // right places alone are not enough, and nor are wheels that merely run
  for (let i = 0; i < 5; i++) { const o = (await now()).order; if (o[i] !== parts[i].gear) { await click(o[i]); await click(parts[i].gear); } }
  assert.deepEqual((await now()).order, parts.map(p => p.gear)); await click('lever'); await wait(3); assert(!(await now()).open);
  for (const p of parts) if ((await now()).turn[p.gear] === p.turn) { await click(p.gear); await click(p.gear); } await click('lever'); await wait(4); assert(!(await now()).open);
  for (const p of parts) { await click(p.gear); await click(p.gear); } await click('lever'); assert((await now()).open);
  await wait(4); assert.equal((await state()).at, 'dock/ship'); await go('west'); assert.equal((await click('gangway')).at, 'dock/aboard');
}
