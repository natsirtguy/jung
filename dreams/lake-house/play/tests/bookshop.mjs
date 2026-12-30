import {letters, orders, rows, seats, books} from '../pages.js';
export const start = 'entry', goal = 'home', steps = 120;
export async function check({page, state, click, assert, go}) {
  const now = async () => (await state()).state.bookshop, wait = s => page.evaluate(s => { for (let i = 0; i < s * 10; i++) step(.1); }, s), all = async s => { for (const c of s) await click(c); };
  // both orders use every door once, and the pages, read by somebody who knows how, give them back
  const book = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' '), abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const o of Object.values(orders)) assert.equal([...o].sort().join(''), letters.join(''));
  assert.equal(rows.map(r => abc[book.indexOf(r.map(c => c === 'k' ? '.' : '-').join(''))]).join(''), orders.home); assert.equal(seats.map(n => abc[n - 1]).join(''), orders.other);
  // in and out
  await go('back'); assert.equal((await click('street')).at, 'helm/doorstep'); await page.evaluate(() => { dream.room('helm'); dream.S.state.helm.knocked = true; }); assert.equal((await click('door')).at, 'bookshop/entry');
  // doors shut again one at a time, all at once with the bell, and by themselves after a wrong ten
  await go('doors'); await all('RUU'); assert.equal((await now()).order, 'R'); await click('bell'); assert.equal((await now()).order, ''); await all(letters); assert.equal((await now()).order.length, 10); await wait(3); assert.equal((await now()).order, ''); assert.equal((await now()).behind, null);
  // nothing the player can be told names the code
  const told = await page.evaluate(() => { const v = dream.room('bookshop').views, out = []; for (const k in v) { out.push(typeof v[k].line === 'function' ? v[k].line() : v[k].line); for (let n = 0; n < 9; n++) out.push((typeof v[k].hint === 'function' ? v[k].hint(n) : v[k].hint)?.line ?? ''); } return out.join(' '); }); assert(!/morse|telegraph|\bdots?\b|\bdash/i.test(told));
  // the first order, then on hints alone to the other one, and the piano answers a touch
  await all(orders.home); let s = await now(); assert.equal(s.behind, 'home'); assert(s.home && !s.other); assert.equal((await click('T')).at, 'bookshop/home'); assert(/another order/.test(await page.evaluate(() => { const v = dream.room('bookshop').views; return v.home.hint(0).line + v.doors.line(); })), 'the shop itself says that there is a second order'); assert.equal(await page.evaluate(() => dream.end.also), undefined, 'and the closing card, which is somewhere else, does not'); await click('front'); await click('left'); await click('way');
  for (let i = 0; (s = await state()).at !== 'bookshop/keys'; i++) { assert(i < 60, 'hints do not lead to the second order: ' + s.at); const to = await page.evaluate(() => { const v = dream.here().view, k = dream.S.at; window.m ??= {}; m[k] = (m[k] ?? -1) + 1; return v.hint(m[k]).toward; }); if (to) await click(to); }
  assert(!/another order/i.test(await page.evaluate(() => { const v = dream.room('bookshop').views; return v.home.hint(0).line + v.doors.line(); }))); const dip = n => page.evaluate(n => dream.room('bookshop').hot[n].rotation.x, n);
  for (const n of ['n60', 'n61', 'n71', 'n72']) { await click(n); assert(await dip(n) > .01, n); } await wait(1); assert.equal(await dip('n60'), 0); assert.equal((await click('left')).at, 'bookshop/low'); await click('n48'); await click('right'); await click('right'); await click('n84');
  // a finger can slide along the keys
  const at = n => page.evaluate(n => dream.spot(n), n), [a, b] = [await at('n74'), await at('n79')]; await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, {steps: 12}); await page.mouse.up(); await page.evaluate(() => step(.02)); for (const n of ['n74', 'n79']) assert(await dip(n) > .001, n);
  // the piano's room, once it has settled
  await click('down'); await wait(12); assert.equal((await click('letter')).at, 'bookshop/note'); await click('down'); await click('down'); assert.equal((await click('piano')).at, 'bookshop/keys');
  // with an answer found, the sign or the bell shuts everything and the other order can be tried; what was found stays found
  await click('down'); await click('down'); s = await state(); assert.equal(s.at, 'bookshop/doors'); assert.equal(s.state.bookshop.behind, 'other'); await click('sign'); s = await now(); assert.deepEqual([s.order, s.behind, s.home, s.other], ['', null, true, true]);
  await all(orders.home); assert.equal((await now()).behind, 'home'); await click('bell'); await all(orders.other); assert.equal((await now()).behind, 'other');
  // left alone, the player is taken through to the piano once, and coming back stays back; anyone who walks off is not dragged
  await wait(4); assert.equal((await state()).at, 'bookshop/doors'); await wait(7); assert.equal((await state()).at, 'bookshop/piano'); await click('down'); await wait(12); assert.equal((await state()).at, 'bookshop/doors');
  await click('bell'); await all(orders.other); await click('right'); await wait(12); assert.equal((await state()).at, 'bookshop/shelf');
  // the caption keeps quiet about the hall until it is there
  await click('left'); await click('T'); assert(/opera/.test(await page.evaluate(() => dream.here().view.line()))); await page.evaluate(() => { dream.S.state.bookshop.grand = false; dream.go('bookshop/piano'); }); assert(!/opera/.test(await page.evaluate(() => dream.here().view.line())));
  // the arrows themselves are clear of anything else, on tall phones and short ones, also once the hall has opened up
  await page.evaluate(() => { dream.S.state.bookshop.grand = true; dream.go('bookshop/entry'); }); await go('piano'); await wait(12); const was = page.viewportSize();
  for (const [width, height] of [[390, 844], [390, 664], [360, 560]]) { await page.setViewportSize({width, height}); await page.waitForTimeout(150); for (const v of ['piano', 'low', 'keys', 'high', 'note', 'doors', 'shelf']) { await go(v); assert.deepEqual(await page.evaluate(() => { step(.1); const e = dream.here().view.edges, W = innerWidth, H = innerHeight; return Object.keys(e).filter(s => [8, 26, 42].some(d => [-20, 0, 20].some(o => dream.hit(...{left: [d, H / 2 + o], right: [W - d, H / 2 + o], down: [W / 2 + o, H - d]}[s]) !== s))); }), [], `${v} at ${width} by ${height}`); } }
  await page.setViewportSize(was); await go('keys'); await page.locator('#edges .down').waitFor({state: 'attached'}); await page.touchscreen.tap(was.width / 2, was.height - 24); assert.equal((await state()).at, 'bookshop/piano'); await page.touchscreen.tap(was.width / 2, was.height - 24); assert.equal((await state()).at, 'bookshop/doors');
  // the pattern asks a riddle, and does not answer it
  assert.equal(books.find(b => b.rows).riddle.length, 3); assert(!/short|long|small|slow|quick/i.test(JSON.stringify(books.find(b => b.rows)) + await page.evaluate(() => { const v = dream.room('bookshop').views['book-wool'], was = dream.S.state.bookshop.home; dream.S.state.bookshop.home = false; const out = [0, 1, 2, 3, 4].map(n => v.hint(n).line).join(' ') + v.line; dream.S.state.bookshop.home = was; return out; })));
  // every book without a code is three lines long
  for (const b of books) assert(b.rows || b.key === 'queue' || b.haiku.length === 3, b.key);
}
