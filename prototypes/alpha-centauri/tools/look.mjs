// Screenshots viewpoints so you can see your work.
//   node tools/look.mjs OUT_DIR 1280x720 kitchen/entry kitchen/table 'kitchen/wall:{"kitchen":{"open":true}}'
// Text after the first colon is merged into the saved state, to see a room after its puzzle is solved.
import fs from 'fs'; import {open} from './stage.mjs';
const [out, size, ...shots] = process.argv.slice(2), [w, h] = size.split('x').map(Number); fs.mkdirSync(out, {recursive: true});
const {page, errors, close} = await open(w, h, shots[0].split(':')[0]);
await page.addStyleTag({content: '#title,#edges,#line,#ghost,.corner{display:none!important}'});
for (const s of shots) { const i = s.indexOf(':'), id = i < 0 ? s : s.slice(0, i), state = i < 0 ? {} : JSON.parse(s.slice(i + 1));
  await page.evaluate(([id, state]) => { const [r] = id.split('/'); dream.room(r); for (const k in state) { dream.room(k); Object.assign(dream.S.state[k], state[k]); } dream.go(id); dream.time.value += .12; for (let k = 0; k < 80; k++) dream.room(r).update(.1, dream.time.value, ''); dream.paint(1); }, [id, state]);
  const f = `${out}/${id.replace('/', '-')}${i < 0 ? '' : '-after'}-${w}.png`; await page.screenshot({path: f, timeout: 90000}); console.log(f); }
if (errors.length) console.log(errors.join('\n')); await close();
