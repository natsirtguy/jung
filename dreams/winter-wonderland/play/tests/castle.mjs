export const start = 'gate', goal = 'postern', steps = 120;
export async function check({page, state, click, assert, go}) {
  const s = async () => (await state()).state.castle, at = async () => (await state()).at.split('/')[1], swing = async () => { for (let i = 0; i < 40; i++) await page.evaluate(() => step(.1)); };
  // Both proper doors stay shut. The hanging has to be pulled aside first.
  await click('gate'); await go('hallEast'); await click('redDoor'); assert.equal(await at(), 'hallEast'); await go('hallWest'); await click('whiteDoor'); assert.equal(await at(), 'hallWest'); await go('hallNorth'); await click('tapestry'); assert.equal(await at(), 'hanging'); await click('tapestry'); assert((await s()).tapestry); await swing(); await click('tapestry'); assert.equal(await at(), 'between');
  // Only the bracket with the leaning flame moves.
  await click('whiteWay'); await go('whiteWest'); for (const i of [0, 1, 3]) await click('bracket ' + i); await click('panel 2'); assert.equal((await s()).sconce, false); await click('bracket 2'); assert((await s()).sconce); await swing(); await click('overWay'); assert.equal(await at(), 'over'); await click('squint'); await click('down'); await click('redWay');
  // The cupboard cannot swing until the rug is out of its way.
  await go('redEast'); for (const i of [0, 1, 2]) await click('press ' + i); assert.equal((await s()).press, false); await click('rug'); for (const i of [0, 1]) await click('press ' + i); assert.equal((await s()).press, false); await click('press 2'); assert((await s()).press); await swing(); await click('turretWay'); assert.equal(await at(), 'turret');
  // The rose opens for one arrangement only, and any petal can be changed again.
  await click('lowDoor'); for (let i = 0; i < 5; i++) await click('petal ' + i); assert.deepEqual((await s()).petals, [1, 1, 1, 1, 1]); assert.equal((await s()).open, false); for (const i of [1, 2, 4]) await click('petal ' + i); assert((await s()).open); assert.equal(await at(), 'turret'); await swing(); await click('lowDoor'); assert.equal(await at(), 'smallNorth');
  // And all the way back out, on foot, to the ship.
  await go('smallSouth'); for (const k of ['roseBack', 'down']) await click(k); await go('redSouth'); for (const k of ['overBack', 'down']) await click(k); await go('whiteSouth'); for (const k of ['betweenWay', 'down', 'down']) await click(k); assert.equal(await at(), 'hallNorth'); await go('hallSouth'); await click('archway'); assert.equal(await at(), 'ice'); await click('ship'); assert.equal((await state()).at, 'liner/boat');
  // From the boat, across the ice again.
  await click('boat'); await swing(); await swing(); await swing(); await click('light'); assert.equal((await state()).at, 'castle/gate');
}
