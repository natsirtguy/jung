// Goal: out of the back door, into the rain.
export const start = 'entry', goal = 'rain';
export async function check({page, click, assert, go}) {
  await go('wall'); const s = await click('doorway'); assert(!s.state.kitchen.open && s.at === 'kitchen/wall', 'the back door must start latched');
  await go('entry'); const round = []; for (let i = 0; i < 4; i++) round.push((await click('left')).at); assert.equal(round[3], 'kitchen/entry', 'four left turns make a circle');
  await go('behind'); assert.equal((await click('beyond')).at, 'deck/entry', 'the hatch must lead back to the deck');
}
