export const start = 'north', goal = 'aboard', steps = 120;
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.liner, set = async order => { await go('locks'); for (const [lock, key] of Object.entries(order)) { await click('key ' + key); await click('lock ' + lock); } };
  // Locked at first. The way back to the clearing works, and leads here again.
  await click('right'); await click('door'); assert.equal((await state()).at, 'liner/locks'); await go('south'); await click('doorway'); assert.equal((await state()).at, 'clearing/behind'); await click('left'); assert.equal((await state()).at, 'liner/north');
  // A key can be put in, taken out and moved.
  await go('locks'); await click('key 3'); await click('lock hour'); assert.equal((await s()).locks.hour, 3); await click('key 3'); assert.equal((await s()).locks.hour, 0); await click('lock boat'); assert.equal((await s()).locks.boat, 3); await click('key 3'); await click('key 3'); assert.equal((await s()).held, 0);
  // The wrong passenger's keys all come back; the right one's open the door.
  await set({hour: 5, cabin: 11, place: 8, boat: 3}); assert.equal((await s()).open, false); assert.deepEqual(Object.values((await s()).locks), [0, 0, 0, 0]);
  await set({hour: 8, cabin: 5, place: 3, boat: 11}); assert((await s()).open); assert.equal((await state()).at, 'liner/east');
  for (let i = 0; i < 40; i++) await page.evaluate(() => step(.1)); await click('door'); assert.equal((await state()).at, 'liner/deck'); await go('house'); await click('door'); assert.equal((await state()).at, 'liner/east');
}
