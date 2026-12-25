export const start = 'north', goal = 'beyond';
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.clearing;
  // The door is locked and the key is out of reach at first.
  await click('door'); await click('door'); assert.equal((await s()).open, false); await go('hook'); await click('key'); assert.equal((await s()).key, false);
  // Legs come from where their takers are; a wrong one falls out, a right one stays.
  for (const [view, leg] of [['snowman', 'boot'], ['den', 'fox'], ['burrow', 'hare'], ['nest', 'bird']]) { await go(view); await click('leg ' + leg); assert.equal((await s()).legs[leg], 1); }
  await go('under'); await click('leg fox'); await click('socket hare'); assert.equal((await s()).legs.fox, 1); assert.equal((await s()).held, '');
  for (const k of ['bird', 'fox', 'hare', 'boot']) { await click('leg ' + k); await click('socket ' + k); assert.equal((await s()).legs[k], 2); }
  assert.equal((await state()).at, 'clearing/chair'); await click('chair'); assert.equal((await state()).at, 'clearing/perch'); await click('key'); assert((await s()).key);
}
