// Tests rooms and photographs them, all at once:
//   node tools/check.mjs kitchen ['kitchen/wall:{"kitchen":{"open":true}}' ...]
// Each room named is tested and every viewpoint screenshotted; add any extra pictures you want, as for look.mjs. Then look at shots/sheet-*.png.
import fs from 'fs'; import path from 'path'; import {spawn, execSync} from 'child_process';
const root = path.join(import.meta.dirname, '..'), args = process.argv.slice(2), rooms = args.filter(a => !a.includes('/')); process.chdir(root);
if (!args.length) { console.error('Which room? node tools/check.mjs ROOM'); process.exit(1); }
if (!process.env.THREE_DIR && !fs.existsSync('node_modules/three')) execSync('npm install --no-audit --no-fund --loglevel=error', {stdio: 'inherit'});
fs.rmSync('shots', {recursive: true, force: true});
const run = (...a) => new Promise(done => { const p = spawn(process.execPath, a); let text = ''; for (const s of [p.stdout, p.stderr]) s.on('data', d => text += d); p.on('close', code => { console.log(`== ${a.slice(0, 2).join(' ')}: ${code ? 'FAILED' : 'ok'}\n${text}`); done(code); }); });
const codes = await Promise.all([run('tools/look.mjs', 'shots', ...args), ...rooms.map(r => run('tools/room.mjs', r))]);
process.exitCode = codes.some(Boolean) ? 1 : 0;
