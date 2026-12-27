export const start = 'arrive', goal = 'tunnel', steps = 120;
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.crossing, at = async () => (await state()).at.split('/')[1], swing = async (n = 60) => { for (let i = 0; i < n; i++) await page.evaluate(() => step(.1)); };
  const parts = ['castle', 'desert', 'forest', 'city'], beats = await page.evaluate(async () => { const {SONGS} = await import('./songs.js'); return Object.fromEntries(Object.entries(SONGS).map(([k, v]) => [k, v.beats])); });
  assert.deepEqual(beats, {castle: 3, desert: 4, forest: 5, city: 7});
  // Back to the castle on foot, and here again.
  await click('left'); await click('postern'); assert.equal((await state()).at, 'castle/postern'); await click('path'); assert.equal((await state()).at, 'crossing/arrive');
  // Each instrument changes the music, and it stays changed until another is played.
  for (const k of parts) { await go(k); await click(k + 'Tune'); assert.notEqual((await s()).song, k); await click(k + 'Tune'); assert.equal((await s()).song, k); await click('right'); assert.equal(await at(), k + 'Sign'); await click('down'); assert.equal((await s()).song, k); }
  // Wrong numbers do nothing. The right four open the ground, whatever is playing, and there is a way in and out.
  const dial = async (k, n) => { await go(k + 'Sign'); while ((await s()).set[k] !== n) await click('raise ' + k); };
  await go('citySign'); await click('lower city'); assert.equal((await s()).set.city, 9); for (const k of parts.slice(0, 3)) await dial(k, beats[k]); assert.equal((await s()).open, false); await go('centre'); assert.equal(await page.evaluate(() => 'middle' in dream.here().view.tap()), false);
  await go('citySign'); await click('lower city'); assert.equal((await s()).open, false); await click('lower city'); assert((await s()).open); assert.equal(await at(), 'centre'); await swing(); await click('middle'); assert.equal(await at(), 'tunnel'); await click('down'); assert.equal(await at(), 'centre'); await click('down'); await go('castle'); await click('keep'); assert.equal(await at(), 'gate');
}
