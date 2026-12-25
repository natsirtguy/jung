// Tests one room and the ways in and out of it. It starts inside the room; it never plays the rest of the Dream.
//   node tools/room.mjs kitchen
// Reads tests/ROOM.mjs: `start` and `goal` viewpoints, and optionally `steps` (how many hints it may take, 80 unless given), `visits` (parts of its state that change every time the player comes in) and `check(t)` for things only that room knows.
import assert from 'assert'; import fs from 'fs'; import {open} from './stage.mjs';
const name = process.argv[2], spec = await import(`../tests/${name}.mjs`);
const {page, errors, close} = await open(`${name}/${spec.start}`);
// Clicking about advances the room without drawing it, because software drawing is slow. Each viewpoint is drawn once, below.
await page.evaluate(() => { window.step = dt => { const {room, v} = dream.here(); dream.time.value += dt; room.update(dt, dream.time.value, v); room.scene.updateMatrixWorld(); }; });
const state = () => page.evaluate(() => { step(.1); return JSON.parse(JSON.stringify(dream.S)); });
/** Click where an object or screen edge is, with a real touch. */
const click = async key => { const p = await page.evaluate(k => { step(0); return dream.spot(k); }, key); assert(p, `${key} cannot be clicked from ${(await state()).at}`); await page.touchscreen.tap(...p); return state(); };
try { await page.locator('#enter').click(); await page.waitForTimeout(1800);

  // The notes pad opens here, and typing in it does not move the player.
  { const was = (await state()).at; await page.locator('#notes-open').click(); await page.keyboard.type('up up'); for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) await page.keyboard.press(k); assert.equal((await state()).at, was); assert.equal(await page.locator('#notes-text').inputValue(), 'up up'); await page.keyboard.press('Escape'); assert(await page.locator('#notes').isHidden()); }

  // The rooms menu: dream.js names every room and its entrance. Before any other room is reached, it lists this one alone. It works by keyboard, and stays clear of the caption and the other buttons.
  const about = await page.evaluate(() => dream.about), order = Object.keys(about), listed = () => page.locator('#rooms-list button').evaluateAll(l => l.map(b => b.dataset.room)), menu = async r => { await page.locator('#rooms-open').tap(); if (r) await page.locator(`#rooms-list [data-room="${r}"]`).tap(); };
  assert.deepEqual([...order].sort(), await page.evaluate(() => [...dream.rooms].sort()), '`about` in dream.js must list every room, and nothing else');
  for (const [r, {name, by, entry}] of Object.entries(about)) { assert(name && by && entry, `${r} needs a name, by and entry in dream.js`); assert(await page.evaluate(([r, v]) => !!dream.room(r).views[v] && !dream.links[r + '/' + v], [r, entry]), `the menu leads to ${r}/${entry}, which must be a viewpoint of that room`); }
  { const was = (await state()).at, screen = page.viewportSize(); await page.locator('#rooms-open').focus(); await page.keyboard.press('Enter'); assert.deepEqual(await listed(), [name], 'only rooms the player has reached may be listed'); const text = await page.locator('#rooms').textContent(); assert(text.includes(about[name].name) && text.includes(about[name].by)); for (const r of order) if (r !== name) assert(!text.includes(about[r].name), `${r} is named too early`);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-current')), 'location'); for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) await page.keyboard.press(k); assert.equal((await state()).at, was); await page.keyboard.press('Escape'); assert(await page.locator('#rooms').isHidden()); assert.equal(await page.evaluate(() => document.activeElement.id), 'rooms-open');
    await menu(); await page.touchscreen.tap(screen.width / 2, screen.height * .8); assert(await page.locator('#rooms').isHidden(), 'a tap outside closes the menu'); assert.equal((await state()).at, was, 'and does nothing else');
    for (const [width, height] of [[390, 844], [360, 560], [320, 568]]) { await page.setViewportSize({width, height}); await menu(); const boxes = await page.evaluate(() => Object.fromEntries(['rooms', 'rooms-open', 'hint', 'notes-open', 'sound'].map(k => { const {left, right, top, bottom} = document.getElementById(k).getBoundingClientRect(); return [k, {left, right, top, bottom}]; }))), m = boxes.rooms, o = boxes['rooms-open']; assert(m.left >= 0 && m.right <= width && m.bottom <= height - 150, `the menu does not fit ${width} by ${height}`);
      for (const b of [boxes.hint, boxes['notes-open'], boxes.sound, {left: width / 2 - 22, right: width / 2 + 22}]) assert(o.right <= b.left || o.left >= b.right, `the rooms button overlaps something at ${width} by ${height}`); await page.locator('#notes-open').tap(); assert(await page.locator('#rooms').isHidden()); await menu(); assert(await page.locator('#notes').isHidden()); await page.locator('#rooms-close').tap(); }
    await page.setViewportSize(screen); }

  // The facts: every turn's public fact, in turn order with its player, all readable from the start. dream.md, if there is one, must have the same turns and the same words.
  { const facts = await page.evaluate(() => dream.facts), button = page.locator('#facts-open'), box = page.locator('#facts'), record = new URL('../../dream.md', import.meta.url), was = (await state()).at, screen = page.viewportSize();
    if (fs.existsSync(record)) { const text = fs.readFileSync(record, 'utf8'); assert.deepEqual(facts.map(f => f.by), [...text.matchAll(/^## Turn \d+: ([^,\n]+)/gm)].map(m => m[1].trim()), '`facts` in dream.js must have one fact for each turn in dream.md'); for (const {fact} of facts) assert(fact && text.includes(fact), `not word for word in dream.md: ${fact}`); }
    if (!facts.length) assert(await button.isHidden(), 'with no facts there is no button');
    else { assert.equal(await button.textContent(), 'Facts'); await button.focus(); await page.keyboard.press('Enter'); assert.deepEqual(await page.locator('#facts-list li').evaluateAll(l => l.map(li => [...li.children].map(c => c.textContent))), facts.map((f, i) => [f.fact, `Turn ${i + 1}, ${f.by}`]));
      for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) await page.keyboard.press(k); assert.equal((await state()).at, was); await page.keyboard.press('Escape'); assert(await box.isHidden()); assert.equal(await page.evaluate(() => document.activeElement.id), 'facts-open');
      await button.tap(); await page.touchscreen.tap(screen.width / 2, screen.height * .8); assert(await box.isHidden(), 'a tap outside closes the facts'); assert.equal((await state()).at, was, 'and does nothing else');
      for (const [width, height] of [[390, 844], [360, 560], [320, 568]]) { await page.setViewportSize({width, height}); await button.tap(); const at = await page.evaluate(() => Object.fromEntries(['facts', 'facts-open', 'hint', 'notes-open', 'rooms-open', 'sound'].map(k => { const {left, right, top, bottom} = document.getElementById(k).getBoundingClientRect(); return [k, {left, right, top, bottom}]; }))), f = at.facts, o = at['facts-open'];
        assert(f.left >= 0 && f.right <= width && f.bottom <= height - 150, `the facts do not fit ${width} by ${height}`); assert(o.right - o.left >= 40 && o.bottom - o.top >= 40); for (const b of [at.hint, at['notes-open'], at['rooms-open'], at.sound, {left: width / 2 - 22, right: width / 2 + 22}]) assert(o.right <= b.left || o.left >= b.right, `the facts button overlaps something at ${width} by ${height}`);
        assert(await box.evaluate(b => { b.scrollTop = 1e6; return b.scrollWidth <= b.clientWidth && b.querySelector('li:last-child').getBoundingClientRect().bottom <= b.getBoundingClientRect().bottom; }), 'the last fact can be scrolled to');
        await page.locator('#rooms-open').tap(); assert(await box.isHidden()); await button.tap(); assert(await page.locator('#rooms').isHidden()); await page.locator('#notes-open').tap(); assert(await box.isHidden()); await button.tap(); assert(await page.locator('#notes').isHidden()); await page.locator('#facts-close').tap(); assert(await box.isHidden()); }
      await page.setViewportSize(screen); } }

  // Every viewpoint: ways lead somewhere real, can be clicked, and there is a hint.
  // An object may be out of frame on some screens if an edge goes to the same place.
  const fresh = (await state()).state[name], reset = () => page.evaluate(([name, was]) => Object.assign(dream.S.state[name], structuredClone(was)), [name, fresh]);
  // Each thing that can be tapped should be a fair size for a finger. Sizes are warnings, listed at the end; an open door whose opening does nothing is a fault.
  const small = new Set(), FINGER = 40, measure = async when => { const {tight, shut} = await page.evaluate(([name, FINGER, when]) => { const tight = [], shut = [], step0 = 8, val = x => typeof x === 'function' ? x() : x, room = dream.room(name), W = Math.floor(innerWidth / step0), H = Math.floor(innerHeight / step0);
      for (let i = 0; i < 80; i++) step(.1); // let doors finish swinging
      for (const [k, v] of Object.entries(room.views)) { dream.go(name + '/' + k); if (dream.S.at !== name + '/' + k) continue; step(0); const keys = Object.keys(val(v.tap) ?? {}); if (!keys.length) continue;
        const at = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) at.push(dream.hit((x + .5) * step0, (y + .5) * step0)); const run = (i, d, n) => { let c = 0; while (n-- > 0 && at[i + d * (c + 1)] === at[i]) c++; return c; };
        for (const key of keys) { let best = [0, 0]; at.forEach((h, i) => { if (h !== key) return; const x = i % W, y = (i - x) / W, w = (1 + run(i, -1, x) + run(i, 1, W - 1 - x)) * step0, t = (1 + run(i, -W, y) + run(i, W, H - 1 - y)) * step0; if (Math.min(w, t) > Math.min(...best)) best = [w, t]; }); if (best[0] && Math.min(...best) < FINGER) tight.push(`${k}: ${key} is only about ${best.join(' x ')} px${when}`);
          room.hot[key].traverse(o => { if (!o.userData.opening) return; const p = o.getWorldPosition(dream.cam.position.clone()).project(dream.cam); if (p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && dream.hit((p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight) !== key) shut.push(`${k}: the middle of ${key}'s opening cannot be tapped${when}`); }); } }
      return {tight, shut}; }, [name, FINGER, when]); tight.forEach(t => small.add(t)); assert.deepEqual(shut, []); };
  const faults = draw => page.evaluate(([name, draw]) => { const bad = [], val = x => typeof x === 'function' ? x() : x, views = dream.room(name).views;
    const real = id => { const full = id.includes('/') ? id : name + '/' + id, [r, v] = (dream.links[full] ?? full).split('/'); try { return !!dream.room(r).views[v]; } catch { return false; } };
    for (const [k, v] of Object.entries(views)) { dream.go(name + '/' + k); if (dream.S.at !== name + '/' + k) continue; draw ? dream.paint(0) : step(0);
      for (const [way, to] of [...Object.entries(val(v.edges) ?? {}), ...Object.entries(val(v.tap) ?? {})]) { if (typeof to === 'string' && !real(to)) bad.push(`${k}: ${way} leads to ${to}, which does not exist`); if (!dream.spot(way) && !(way in (val(v.tap) ?? {}) && typeof to === 'string' && Object.values(val(v.edges) ?? {}).includes(to))) bad.push(`${k}: ${way} cannot be clicked`); }
      for (const key of Object.keys(val(v.tap) ?? {})) { let seen = false, free = false; for (let y = 4; y < innerHeight && !free; y += 8) for (let x = 4; x < innerWidth && !free; x += 8) if (dream.hit(x, y) === key) { seen = true; free = !document.elementFromPoint(x, y)?.closest('.corner'); } if (seen && !free) bad.push(`${k}: ${key} is hidden behind the buttons at the top`); }
      for (const e of Object.keys(val(v.edges) ?? {})) { let free = 0; for (let i = .5; i < 10; i++) { const f = i / 10, d = 25; if (dream.hit(...{left: [d, innerHeight * f], right: [innerWidth - d, innerHeight * f], up: [innerWidth * f, d], down: [innerWidth * f, innerHeight - d]}[e]) === e) free++; } if (free < 5) bad.push(`${k}: things cover most of the ${e} edge`); }
      const hint = typeof v.hint === 'function' ? v.hint(0) : v.hint; if (!hint?.line) bad.push(`${k}: no hint`); }
    for (const [a, b] of Object.entries(dream.links)) if ((a + b).includes(name + '/') && !real(b)) bad.push(`link ${a} leads to ${b}, which does not exist`);
    return bad; }, [name, draw]); assert.deepEqual(await faults(true), []); await measure(''); await reset();

  // A stuck player who only follows hints gets from start to goal.
  await page.evaluate(id => dream.go(id), `${name}/${spec.start}`); const goal = await page.evaluate(id => dream.links[id] ?? id, `${name}/${spec.goal}`);
  if (spec.check) await spec.check({page, state, click, assert, go: v => page.evaluate(id => dream.go(id), `${name}/${v}`)}); await reset();
  await page.evaluate(id => dream.go(id), `${name}/${spec.start}`);
  const path = []; let s = await state(); while (s.at !== goal) { assert(path.length < (spec.steps ?? 80), 'hints go round in circles: ' + path.slice(-12).join(' > '));
    const toward = await page.evaluate(() => { const v = dream.here().view; window.n ??= {}; const k = dream.S.at, i = n[k] = (n[k] ?? -1) + 1; return (typeof v.hint === 'function' ? v.hint(i) : v.hint).toward; }); path.push(`${s.at.split('/')[1]}:${toward ?? 'look'}`); s = toward ? await click(toward) : await state(); }
  // At the Dream's loose end, a card says whose turn is next, and can be put away.
  if (await page.evaluate(() => dream.end?.at === dream.S.at)) { await page.locator('#end').waitFor({timeout: 15000}); const next = await page.evaluate(() => dream.end.next); if (next) assert((await page.locator('#end').textContent()).includes(next), 'the end card must name the next player'); await page.locator('#end-close').click(); assert(await page.locator('#end').isHidden()); }
  assert.deepEqual(await faults(false), [], 'after the room is finished'); await measure(', once the room is finished');
  // The rooms stay joined: from this room, finished, a player can walk to every other room's start. Where dream.js says how that room was left, they can also walk back.
  // Only ways given as the name of a viewpoint count, not ones hidden inside a function.
  const starts = {}; for (const f of fs.readdirSync(new URL('../tests/', import.meta.url))) if (f.endsWith('.mjs')) starts[f.slice(0, -4)] = (await import(`../tests/${f}`)).start;
  assert.deepEqual(await page.evaluate(([name, starts, goal]) => { const val = x => typeof x === 'function' ? x() : x, full = (id, r) => { const f = id.includes('/') ? id : r + '/' + id; return dream.links[f] ?? f; };
    for (const [r, was] of Object.entries(dream.finished)) if (r !== name && starts[r]) { dream.room(r); Object.assign(dream.S.state[r], structuredClone(was)); }
    const reach = from => { const seen = new Set([from]); for (const id of seen) { const [r, v] = id.split('/'), view = dream.room(r).views[v]; for (const to of [...Object.values(val(view.edges) ?? {}), ...Object.values(val(view.tap) ?? {})]) if (typeof to === 'string') seen.add(full(to, r)); } return seen; };
    const bad = [], need = (a, b) => reach(a).has(b) || bad.push(`no way from ${a} to ${b}`), mine = full(starts[name], name);
    for (const [r, v] of Object.entries(starts)) if (r !== name) { const theirs = full(v, r); for (const a of new Set([mine, goal])) need(a, theirs); if (dream.finished[r]) need(theirs, mine); }
    return bad; }, [name, starts, goal]), [], 'every room needs a way back');
  await page.locator('#hint').click(); await page.waitForTimeout(700); assert(await page.locator('#line').textContent(), 'the hint button must say something');
  // By the rooms menu, a player can go from this room to each of the others and back, and finds them as they were. `visits` in the room's test names anything that is meant to change each time.
  { const visits = {}; for (const r of order) try { visits[r] = (await import(`../tests/${r}.mjs`)).visits ?? []; } catch { visits[r] = []; }
    const kept = async () => { const all = structuredClone((await state()).state); for (const r in all) for (const k of visits[r] ?? []) delete all[r][k]; return all; };
    for (const r of order) if (r !== name) { await page.evaluate(id => dream.go(id), r + '/' + about[r].entry); await state(); } await menu(name); assert.equal((await state()).at, `${name}/${about[name].entry}`); const was = await kept();
    await menu(); assert.deepEqual(await listed(), order, 'rooms are listed in the order they were made'); await page.locator('#rooms-close').tap();
    for (const r of order) if (r !== name) { await menu(r); assert.equal((await state()).at, `${r}/${about[r].entry}`); assert.deepEqual(await kept(), was, `going to ${r} by the menu changed something`); await menu(name); assert.equal((await state()).at, `${name}/${about[name].entry}`); assert.deepEqual(await kept(), was, `coming back from ${r} by the menu changed something`); }
    // Playing from the beginning asks first, then starts the first room untouched and keeps the notes.
    const load = async act => { await act(); await page.waitForFunction(() => window.dream && !window.old && !document.getElementById('enter').disabled, null, {timeout: 60000, polling: 100}); await page.locator('#enter').click(); }, first = `${order[0]}/${about[order[0]].entry}`;
    await page.locator('#notes-open').tap(); await page.locator('#notes-text').fill('kept'); await page.locator('#notes-close').tap(); await page.evaluate(() => { window.old = true; });
    await menu(); await page.locator('#rooms-first').tap(); await page.locator('#rooms-no').tap(); assert.deepEqual(await kept(), was); await page.locator('#rooms-first').tap(); await load(() => page.locator('#rooms-yes').tap());
    assert.deepEqual(await page.evaluate(() => [dream.S.at, dream.S.reached]), [first, [order[0]]]); assert.equal(await page.locator('#notes-text').inputValue(), 'kept'); assert.deepEqual(await page.evaluate(() => Object.keys(dream.S.state).filter(r => !dream.rooms.includes(r))), []);
    // Opened as players open it, the page offers every room up to the one it starts in.
    await page.evaluate(() => { window.old = true; }); await load(() => page.goto(page.url().split('?')[0])); await menu(); const here = (await page.evaluate(() => dream.S.at)).split('/')[0]; assert.deepEqual(await listed(), order.slice(0, order.indexOf(here) + 1)); }
  assert.deepEqual(errors, []); console.log(`ok ${name}: ${path.join(' > ')} > ${s.at}`); if (small.size) console.log(`warning: small for a finger, ${page.viewportSize().width}x${page.viewportSize().height}:\n  ` + [...small].join('\n  '));
} catch (e) { console.log(errors.join('\n')); throw e; } finally { await close(); }
