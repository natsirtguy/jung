export const start = 'north', goal = 'beyond', steps = 160; // the lift takes its time
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.clearing;
  // At first the door is locked, the key is out of reach and the lift will not go.
  await click('door'); await click('door'); assert.equal((await s()).open, false); await go('hook'); await click('key'); assert.equal((await s()).key, false); await go('chair'); await click('chair'); assert.equal((await state()).at, 'clearing/chair');
  // Levers come from where their takers are; a wrong one falls out, a right one stays.
  for (const [view, k] of [['snowman', 'boot'], ['den', 'fox'], ['burrow', 'hare'], ['nest', 'bird']]) { await go(view); await click('lever ' + k); assert.equal((await s()).levers[k], 1); }
  await go('box'); await click('lever fox'); await click('socket hare'); assert.equal((await s()).levers.fox, 1); assert.equal((await s()).held, '');
  for (const k of ['bird', 'fox', 'hare', 'boot']) { await click('lever ' + k); await click('socket ' + k); assert.equal((await s()).levers[k], 2); }
  // The ride goes up, and the key comes within reach.
  assert.equal((await state()).at, 'clearing/chair'); await click('chair'); assert.equal((await state()).at, 'clearing/perch'); const low = await page.evaluate(() => dream.here().view.at[1]); for (let i = 0; i < 90; i++) await page.evaluate(() => step(.1)); assert(await page.evaluate(() => dream.here().view.at[1]) > low + .8); await click('key'); assert((await s()).key);
}
