import {five} from '../readers.js';
import {seat, STOPS, guide, told, events, choices, wordOf} from '../almanac.js';
export const start = 'entry', goal = 'story', steps = 420;
export async function check({page, state, click, assert, go}) {
  const now = async () => (await state()).state.library, wait = s => page.evaluate(s => { for (let i = 0; i < s * 10; i++) step(.1); }, s), year = Object.fromEntries(five.map(p => [p.key, p.year])), right = k => `w_${k}_${choices[k].findIndex(c => c.right)}`, wrong = k => `w_${k}_${choices[k].findIndex(c => !c.right)}`;
  // the notebook's five years are all in the almanac; every page has one word from its own year, and no word belongs to two years
  assert.deepEqual(told.map(k => year[k]), five.map(p => p.year).sort()); for (const k of told) { assert(events[year[k]]); assert.equal(choices[k].filter(c => c.right).length, 1); assert.equal(new Set(choices[k].map(c => c.year)).size, 4); } assert.equal(new Set(Object.keys(events).map(wordOf)).size, Object.keys(events).length);
  for (const k of told) assert(Number.isInteger(guide[k]));
  // in and out by the front door, both ways
  await go('south'); assert.equal((await click('door')).at, 'bookshop/home'); await page.evaluate(() => { dream.S.state.bookshop.early = false; }); assert.equal((await click('front')).at, 'bookshop/home'); assert.equal((await click('front')).at, 'library/entry');
  // no stars until the lamp is out, and then only for a reader's year
  const set = async y => { await go('dial'); for (let i = 0; i < 4; i++) for (let n = 0; ; n++) { assert(n < 10); const d = +String((await now()).year).padStart(4, '0')[i], gap = (+String(y)[i] - d + 10) % 10; if (!gap) break; await click((gap <= 5 ? 'u' : 'd') + i); } await wait(1.5); };
  // the ladder is pushed round to a book, and climbed
  const mount = async i => { await go('ladder'); for (let n = 0; (await now()).stop !== i; n++) { assert(n < STOPS); await click((i - (await now()).stop + STOPS) % STOPS <= STOPS / 2 ? 'pushR' : 'pushL'); await wait(.5); } await wait(1.5); await click('rungs'); await wait(1); assert.equal((await state()).at, 'library/ladder'); await wait(3); assert.equal((await state()).at, 'library/aloft'); };
  assert.equal(new Set(Object.values(seat)).size, told.length); await set(1954); assert.deepEqual((await now()).found, []); await mount(seat.digory); assert.equal((await click('b' + seat.digory)).at, 'library/aloft'); assert.equal((await click('up')).at, 'library/overhead'); assert.equal((await click('down')).at, 'library/aloft'); assert.equal((await click('down')).at, 'library/ladder');
  // every way round from one stop to the next comes back to the start
  { const was = (await now()).stop; for (let i = 0; i < STOPS; i++) { await click('pushR'); await wait(.3); } assert.equal((await now()).stop, was); await click('rungs'); await click('left'); await wait(4); assert.equal((await state()).at, 'library/dial', 'whoever walks off is not carried up'); }
  await go('desk'); await click('lamp'); assert((await now()).dark); await set(1953); assert.deepEqual((await now()).found, []);
  const light = async k => { await set(year[k]); assert((await now()).found.includes(k)); assert.equal((await click('right')).at, 'library/ladder'); await mount(seat[k]);
    // the brightest star is right on the book, and the books beside it are no use
    const off = await page.evaluate(b => { const {room} = dream.here(), at = v => { v.project(dream.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, book = room.hot[b], V = book.position.constructor, s = at(new V(...room.hot.star.geometry.attributes.position.array)), c = at(book.getWorldPosition(new V())); return Math.hypot(s[0] - c[0], s[1] - c[1]); }, 'b' + seat[k]); assert(off < 26, `${k}: the star is ${off} px from its book`);
    assert.equal((await click('near' + seat[k])).at, 'library/aloft'); assert.equal((await click('b' + seat[k])).at, 'library/page-' + k); await click(right(k)); };
  // the wrong word does nothing, the right one can be put out again, and a book opens only by its own stars
  await set(1971); await mount(seat.jill); assert.equal((await click('b' + seat.jill)).at, 'library/aloft'); await mount(seat.caspian); await click('b' + seat.caspian); await click(wrong('caspian')); assert.deepEqual((await now()).words, []); await click(right('caspian')); assert.deepEqual((await now()).words, ['caspian']); await click(right('caspian')); assert.deepEqual((await now()).words, []);
  // five words in the wrong order go out by themselves; the duster wipes them sooner; the little lamps bring a year back
  for (const k of ['caspian', 'digory', 'jill', 'shasta', 'lucy']) await light(k); assert(!(await now()).open); await wait(3); assert.deepEqual((await now()).words, []); assert.equal((await now()).found.length, 5);
  await light('lucy'); await go('case'); await click('bookcase'); await click('cloth'); assert.deepEqual((await now()).words, []);
  const lamp = (await now()).found.indexOf('digory'); await go('dial'); await click('s' + lamp); assert.equal((await now()).year, 1954);
  // told in order, the bookcase opens
  for (const k of told) await light(k); assert((await now()).open); await wait(4); await click('left'); await click('down'); assert.equal((await click('way')).at, 'library/case'); assert.equal((await click('way')).at, 'library/vault');
  // the books at the sides answer; the open one takes the player in, and there is a way back all the way to the garden
  for (const [v, l] of [['west_', ['sea', 'snow', 'sand']], ['east_', ['town', 'deep', 'peaks']]]) { await go(v); for (const k of l) await click(k); } await go('open'); await click('big'); await wait(1); assert.equal((await state()).at, 'library/open'); await wait(2); assert.equal((await state()).at, 'library/story'); for (const v of ['open', 'vault', 'case', 'entry']) assert.equal((await click('down')).at, 'library/' + v);
  await click('left'); await click('left'); assert.equal((await click('door')).at, 'bookshop/home');
  // whoever walks off from the open book is not dragged in
  await go('open'); await click('big'); await click('down'); await wait(4); assert.equal((await state()).at, 'library/vault');
  // nothing to be tapped is small, on a large phone or a little one, and the arrows stay clear
  const was = page.viewportSize(); for (const [width, height] of [[390, 844], [390, 664], [360, 640]]) { await page.setViewportSize({width, height}); await page.waitForTimeout(150); const small = await page.evaluate(() => { const out = [], val = x => typeof x === 'function' ? x() : x; for (const [k, v] of Object.entries(dream.room('library').views)) { dream.go('library/' + k); step(0); const seen = {}; for (let y = 3; y < innerHeight; y += 6) for (let x = 3; x < innerWidth; x += 6) { const h = dream.hit(x, y); if (h) { const b = seen[h] ??= [x, x, y, y]; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); } } for (const t of Object.keys(val(v.tap) ?? {})) { const b = seen[t]; if (!b || b[1] - b[0] < 36 || b[3] - b[2] < 36) out.push([k, t, b && [b[1] - b[0], b[3] - b[2]]]); } } return out; }); assert.deepEqual(small, [], `${width} by ${height}`); }
  await page.setViewportSize(was);
}
