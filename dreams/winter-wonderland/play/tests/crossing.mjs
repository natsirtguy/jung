export const start = 'arrive', goal = 'tunnel', steps = 120;
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.crossing, at = async () => (await state()).at.split('/')[1], swing = async (n = 60) => { for (let i = 0; i < n; i++) await page.evaluate(() => step(.1)); };
  const parts = ['castle', 'desert', 'forest', 'city'], beats = await page.evaluate(async () => { const {SONGS} = await import('./songs.js'); return Object.fromEntries(Object.entries(SONGS).map(([k, v]) => [k, v.beats])); });
  assert.deepEqual(beats, {castle: 3, desert: 4, forest: 5, city: 7});
  // Back to the castle on foot, and here again.
  await click('left'); await click('left'); await click('postern'); assert.equal((await state()).at, 'castle/postern'); await click('path'); assert.equal((await state()).at, 'crossing/arrive');
  // Each instrument changes the music, and it stays changed until another is played.
  for (const k of parts) { await go(k); await click(k + 'Tune'); assert.notEqual((await s()).song, k); await click(k + 'Tune'); assert.equal((await s()).song, k); await click('right'); assert.equal(await at(), k + 'Sign'); await go(k); assert.equal((await s()).song, k); }
  // A wrong count does nothing. The right four open the ground, whatever is playing, and there is a way in and out.
  const set = async k => (await s()).set[k]; await go('castleSign'); for (const i of [8, 2, 5]) await click('castle ' + i); assert.equal(await set('castle'), 3); await click('castle 2'); assert.equal(await set('castle'), 2); await click('castle 0'); assert.equal(await set('castle'), 3);
  await go('desertSign'); await click('desert 6'); await swing(15); assert.equal(await set('desert'), 7); await click('desert 3'); await swing(15); assert.equal(await set('desert'), 3); await click('desert 3'); await swing(15); assert.equal(await set('desert'), 4);
  await go('forestSign'); for (const i of [0, 4, 8, 6, 1]) await click('forest ' + i); assert.equal(await set('forest'), 5); await go('citySign'); await click('city 8'); assert.equal(await set('city'), 9); assert.equal((await s()).open, false); await go('centre'); assert.equal(await page.evaluate(() => 'middle' in dream.here().view.tap()), false);
  await go('citySign'); await click('city 6'); assert.equal(await set('city'), 6); await click('city 6'); assert((await s()).open); assert.equal(await at(), 'centre'); await swing(); await click('middle'); assert.equal(await at(), 'tunnel'); await click('down'); assert.equal(await at(), 'centre'); await click('down'); await go('castle'); await click('keep'); assert.equal(await at(), 'gate');
  // Each part can be walked into and looked round, and has something to read.
  for (const k of ['desert', 'forest', 'city']) { await go(k); await click(k + ' on'); assert.equal(await at(), k + 'In'); for (const q of ['Right', 'Back', 'Left', 'In']) { await click('right'); assert.equal(await at(), k + q); } await go(k + (k === 'desert' ? 'Left' : 'Right')); await click(k + 'Note'); assert.equal(await at(), k + 'Note'); await go(k + 'Back'); await click('approach'); }
  // What can be seen from the middle can be walked to, and a path goes all the way round, both ways.
  for (const [k, l, rt] of [['castle', 'Desk', 'Well'], ['desert', 'Post', 'Tea'], ['forest', 'Fire', 'Sled'], ['city', 'Stall', 'Shop']]) { await go(k); await click(k + l); assert.equal(await at(), k + 'Left'); await click('down'); assert.equal(await at(), k === 'castle' ? 'gate' : k + 'In'); await go(k); await click(k + rt); assert.equal(await at(), k + 'Right'); }
  for (const [q, ring] of [['Right', ['castle', 'forest', 'city', 'desert']], ['Left', ['castle', 'desert', 'city', 'forest']]]) { await go('castle' + q); for (const k of [...ring.slice(1), 'castle']) { await click('on ' + (await at())); assert.equal(await at(), k + q); } }
  for (const [v, tap, to] of [['castleRight', 'castleWell', 'castleWell'], ['desertRight', 'desertTea', 'desertTea'], ['forestLeft', 'forestFire', 'forestFire'], ['cityLeft', 'cityStall', 'cityStall'], ['forestIn', 'cabin', 'forestDoor']]) { await go(v); await click(tap); assert.equal(await at(), to); await click('down'); assert.equal(await at(), v); }
  await go('desertIn'); await click('jetty'); assert.equal(await at(), 'desertJetty'); await click('down'); assert.equal(await at(), 'desertIn');
  await go('gate'); for (const v of ['castleRight', 'arrive', 'castleLeft']) { await click('right'); assert.equal(await at(), v); } await click('castleNote'); assert.equal(await at(), 'castleNote');
}
