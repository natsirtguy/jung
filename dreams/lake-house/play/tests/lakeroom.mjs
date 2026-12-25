export const start = 'window', goal = 'beyond', visits = ['tea'];
export async function check({page, state, click, assert, go}) {
  // shut until solved; a stocking can be picked up and put back; stepping away puts it back
  await go('door'); let s = await click('door'); assert.equal(s.at, 'lakeroom/door');
  await go('mantel'); const was = (await state()).state.lakeroom.order; await click('lucy'); s = await click('lucy'); assert.deepEqual(s.state.lakeroom.order, was);
  await click('lucy'); await click('down'); await click('mantel'); await click('jill'); s = await click('caspian');
  const swapped = was.map(k => k === 'jill' ? 'caspian' : k === 'caspian' ? 'jill' : k); assert.deepEqual(s.state.lakeroom.order, swapped);
  // tapping a book looks at it
  s = await click('book2'); assert.equal(s.at, 'lakeroom/book2'); await click('down');
  // solve by hand, from the covers
  const want = ['shasta', 'jill', 'lucy', 'digory', 'caspian']; for (let i = 0; i < 5; i++) { const now = (await state()).state.lakeroom.order; if (now[i] !== want[i]) { assert(!(await state()).state.lakeroom.open); await click(now[i]); await click(want[i]); } }
  s = await state(); assert(s.state.lakeroom.open); await click('lucy'); assert.deepEqual((await state()).state.lakeroom.order, want);
  await go('door'); s = await click('passage'); assert.equal(s.at, 'dock/entry');
}
