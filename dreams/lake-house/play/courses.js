// Where the ship can be steered. The log, the constellations and the check on the wheel all come from this list.
// `wheels` are the wheels from the dock, in order: each one is a run of notes, as many as its phrase has, climbing (wheel to the right) or falling (to the left).
import {canvas, srgb, fbm, noise} from './kit.js';
import {print} from './theme.js';
import {parts, emblem as wheelmark} from './gears.js';
import {byKey, emblem as bookmark} from './readers.js';
import {phrases} from './song.js';
const TAU = Math.PI * 2;
export const courses = {
  shasta: {name: 'the Horse', wheels: ['key', 'cup']},
  jill: {name: 'the Chair', wheels: ['window', 'lamp']},
  lucy: {name: 'the Lamp-post', wheels: ['cup', 'key', 'book']},
  digory: {name: 'the Rings', wheels: ['book', 'lamp']},
  caspian: {name: 'the Crown', wheels: ['lamp', 'window']},
};
/** The way there, in order. The brass plates over the window show it. */
export const route = ['shasta', 'caspian', 'lucy'];
export const turnOf = Object.fromEntries(parts.map(p => [p.gear, p.turn]));
/** A wheel as a run of notes: +5 is five to the right, -2 is two to the left. */
export const run = kind => phrases[kind].steps.length * turnOf[kind];
export const tune = key => courses[key].wheels.map(run);
/** The course that has been steered in full, if any. */
export const steered = runs => Object.keys(courses).find(k => String(tune(k)) === String(runs));
/** Whether these runs could still become a course. */
export const hopeful = runs => Object.keys(courses).some(k => { const t = tune(k), n = runs.length - 1; return runs.length <= t.length && runs.every((r, i) => i < n ? r === t[i] : Math.sign(r) === Math.sign(t[i]) && Math.abs(r) <= Math.abs(t[i])); });

/** Stars and the lines between them, measured like the emblems on the books: x right, y down, one unit from middle to edge. */
const loop = (n, from = 0) => Array.from({length: n}, (_, i) => [from + i, from + (i + 1) % n]), chain = n => Array.from({length: n - 1}, (_, i) => [i, i + 1]), ring = s => Array.from({length: 7}, (_, i) => [s * .33 + .48 * Math.sin(i * TAU / 7), .16 - .48 * Math.cos(i * TAU / 7)]);
export const figures = {
  shasta: {stars: [[.68, .9], [.64, .1], [.48, -.4], [.16, -.68], [.1, -.96], [-.08, -.66], [-.42, -.26], [-.74, .12], [-.7, .42], [-.5, .44], [.02, .18], [-.02, .52], [-.26, .9], [-.17, -.3]], lines: chain(13)},
  jill: {stars: [[0, -.98], [.42, -.6], [.5, .16], [-.5, .16], [-.42, -.6], [.66, .4], [-.66, .4], [-.62, .92], [.62, .92]], lines: [...loop(5), [2, 5], [3, 6], [5, 6], [6, 7], [5, 8]]},
  lucy: {stars: [[-.3, .95], [.3, .95], [0, .66], [0, .2], [0, -.1], [-.2, -.22], [.2, -.22], [-.32, -.66], [.32, -.66], [0, -.96], [0, -.45], [-.72, -.45], [.72, -.45]], lines: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [5, 7], [6, 8], [7, 8], [7, 9], [8, 9]]},
  digory: {stars: [...ring(-1), ...ring(1), [-.33, -.76], [.33, -.76]], lines: [...loop(7), ...loop(7, 7), [0, 14], [7, 15]]},
  caspian: {stars: [[-.72, .3], [-.86, -.52], [-.4, -.08], [0, -.82], [.4, -.08], [.86, -.52], [.72, .3], [.72, .66], [-.72, .66]], lines: [...loop(9), [0, 6]]},
};

/** The figure itself, very faint, as on an old star map. */
export const ghostly = key => canvas(512, 512, g => bookmark(g, byKey[key].emblem, 256, 256, 200, '#ffffff'));
/** A round brass-rimmed plate with a book's picture on it. */
export const medal = key => srgb(canvas(256, 256, g => { g.fillStyle = byKey[key].cloth; g.fillRect(0, 0, 256, 256); const c = document.createElement('canvas'); c.width = c.height = 256; bookmark(c.getContext('2d'), byKey[key].emblem, 128, 128, 88, '#f3d68c'); g.drawImage(c, 0, 0); }));

/** The open page of the ship's log. */
export const logPage = () => srgb(canvas(900, 1200, (g, w, h) => { const ink = '#1c2740', red = '#a3341f'; g.fillStyle = '#efe8d4'; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.font = `62px ${print}`; g.fillText('Courses, by the book', w / 2, 96);
  g.strokeStyle = red; g.lineWidth = 4; g.beginPath(); g.moveTo(70, 128); g.lineTo(w - 70, 128); g.stroke();
  Object.entries(courses).forEach(([key, c], i) => { const y = 212 + i * 152; const m = document.createElement('canvas'); m.width = m.height = 150; bookmark(m.getContext('2d'), byKey[key].emblem, 75, 75, 64, byKey[key].cloth); g.drawImage(m, 95, y - 75);
    g.strokeStyle = red; g.lineWidth = 6; g.beginPath(); g.moveTo(290, y); g.lineTo(368, y); g.moveTo(346, y - 18); g.lineTo(370, y); g.lineTo(346, y + 18); g.stroke();
    c.wheels.forEach((k, j) => { const x = 468 + j * 158; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 62, 0, 7); g.stroke(); g.save(); g.translate(x, y); g.scale(41, 41); wheelmark(g, k, ink, '#efe8d4'); g.restore(); });
    g.strokeStyle = '#1c274033'; g.lineWidth = 2; g.beginPath(); g.moveTo(70, y + 76); g.lineTo(w - 70, y + 76); g.stroke(); });
  g.textAlign = 'center'; g.fillStyle = ink; g.font = `italic 45px ${print}`; ['The wheel sings. To the right it climbs,', 'to the left it falls, one note at a time.', 'Begin from the middle.'].forEach((t, i) => g.fillText(t, w / 2, 1010 + i * 62, w - 110)); }, (u, v) => .9 + .16 * fbm(u * 8, v * 10)));

/** Four brass numbers. */
export const counter = () => { const t = srgb(canvas(256, 80, () => {})), g = t.image.getContext('2d'); let was; return {t, set(v) { v = Math.round(v); if (v === was) return; was = v; [...String(v).padStart(4, '0')].forEach((c, i) => { const s = g.createLinearGradient(0, 0, 0, 80); s.addColorStop(0, '#0b0c0d'); s.addColorStop(.5, '#2c2b27'); s.addColorStop(1, '#0b0c0d'); g.fillStyle = s; g.fillRect(i * 64, 0, 62, 80); g.fillStyle = '#f0dcae'; g.font = `60px ${print}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, i * 64 + 31, 43); }); t.needsUpdate = true; }}; };
export const mat = () => srgb(canvas(512, 256, (g, w, h) => { g.fillStyle = '#7a5a34'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1c10'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = '#2a1c10'; g.textAlign = 'center'; g.font = `88px ${print}`; g.fillText('NEARLY', w / 2, 158); }, (u, v) => .7 + .6 * noise(u * 160, v * 70)));
