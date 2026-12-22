// Goal: through the hatch.
export const start = 'entry', goal = 'dark';
export async function check({page, state, click, assert, go}) {
  await go('hatch'); let s = await click('hatch'); assert(!s.state.deck.open && s.at === 'deck/hatch', 'the hatch must start shut');
  await go('dials'); const ys = await page.evaluate(() => { dream.paint(0); return dream.here().room.dials.map(d => d.getWorldPosition(dream.cam.position.clone()).project(dream.cam).y); });
  assert(ys[0] > ys[1] && ys[1] > ys[2], 'the dial plate must be the right way up');
  const seen = await page.evaluate(async () => { const {beat} = await import('./sky.js'); return [0, 1, 2].map(i => { let up = 0, idle = 0, runs = []; // count bursts by brightness, as a player would
    for (let t = 0; t < 25; t += 1 / 60) { const v = beat(i, t)[0]; if (v > .5 && !up) { up = 1; if (idle > 1.6) runs.push(0); if (runs.length) runs[runs.length - 1]++; idle = 0; } else if (v < .1) up = 0; idle += 1 / 60; } return runs[0]; }); });
  const answer = await page.evaluate(async () => (await import('./sky.js')).STARS.map(s => s.count)); assert.deepEqual(seen, answer, 'the stars must visibly pulse the answer');
}
