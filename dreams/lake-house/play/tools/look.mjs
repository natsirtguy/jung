// Screenshots viewpoints so you can see your work, and puts them side by side on contact sheets.
//   node tools/look.mjs OUT_DIR kitchen                    every viewpoint of a room
//   node tools/look.mjs OUT_DIR kitchen/entry 'kitchen/wall:{"kitchen":{"open":true}}'
// Text after the first colon is merged into the saved state, to see a room after its puzzle is solved.
import fs from 'fs'; import path from 'path'; import {open, phone} from './stage.mjs';
const [out, ...asked] = process.argv.slice(2), errors = new Set(), shots = []; fs.mkdirSync(out, {recursive: true});
const first = await open(asked[0].split(':')[0].includes('/') ? asked[0].split(':')[0] : ''), queue = [];
for (const a of asked) queue.push(...a.split(':')[0].includes('/') ? [a] : await first.page.evaluate(r => Object.keys(dream.room(r).views).map(v => `${r}/${v}`), a));
queue.forEach((s, n) => { const i = s.indexOf(':'), id = i < 0 ? s : s.slice(0, i), after = i < 0 ? '' : '-after' + (queue.slice(0, n).filter(q => q.startsWith(id + ':')).length || ''); shots.push({id, state: i < 0 ? {} : JSON.parse(s.slice(i + 1)), name: id.replace('/', '-') + after}); });

// A few browsers share the work. Each has its own copy of the Dream, so a state given for one picture is put back before the next.
const todo = [...shots]; async function work(stage) { const {page, close} = stage; await page.addStyleTag({content: '#title,#edges,#line,#ghost,.corner{display:none!important}'});
  for (let s; s = todo.shift();) { await page.evaluate(({id, state}) => { const [r] = id.split('/'); dream.room(r); for (const k in state) dream.room(k); const was = structuredClone(dream.S.state); window.restore = () => { for (const k in was) { for (const x in dream.S.state[k]) delete dream.S.state[k][x]; Object.assign(dream.S.state[k], was[k]); } };
      for (const k in state) Object.assign(dream.S.state[k], state[k]); dream.go(id); dream.time.value += .12; for (let k = 0; k < 80; k++) dream.room(r).update(.1, dream.time.value, ''); dream.paint(1); }, s);
    s.file = path.join(out, s.name + '.png'); await page.screenshot({path: s.file, timeout: 90000}); await page.evaluate(() => restore()); }
  stage.errors.forEach(e => errors.add(e)); await close(); }
await Promise.all([work(first), ...Array.from({length: Math.min(3, shots.length - 1)}, async () => work(await open()))]);

// Ten to a sheet, five across: about as large as a picture can be before it is shrunk to be read.
const sheets = await open(), page = await sheets.page.context().browser().newPage({viewport: {width: phone[0] * 5, height: 100}});
for (let i = 0; i < shots.length; i += 10) { const file = path.join(out, `sheet-${i / 10 + 1}.png`);
  await page.setContent('<style>body{margin:0;background:#222;color:#fff;font:20px sans-serif;display:flex;flex-wrap:wrap}figure{margin:0;width:390px}img{display:block;width:390px}</style>' + shots.slice(i, i + 10).map(s => `<figure>${s.name}<img src="data:image/png;base64,${fs.readFileSync(s.file, 'base64')}"></figure>`).join(''));
  await page.screenshot({path: file, fullPage: true}); console.log(file + ': ' + shots.slice(i, i + 10).map(s => s.name).join(', ')); }
await sheets.close(); if (errors.size) { console.log([...errors].join('\n')); process.exitCode = 1; }
