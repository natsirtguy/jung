// The five on the mantelpiece. Covers, stockings, ornaments, notebook and solution all come from this list, in the books' order, left to right.
import {canvas, srgb} from './kit.js';
import {print} from './theme.js';
export const five = [
  {key: 'shasta', name: 'Shasta', title: ['The Horse', 'and His Boy'], cloth: '#7b4a22', emblem: 'horse', of: 'a horse’s head', year: 1987, note: ['ran away north, with a horse', 'who did most of the talking.']},
  {key: 'jill', name: 'Jill', title: ['The Silver', 'Chair'], cloth: '#2d3f63', emblem: 'chair', of: 'a tall, empty chair', year: 1962, note: ['sent under the earth to find a prince.', 'Do not sit where he sits.']},
  {key: 'lucy', name: 'Lucy', title: ['The Lion, the Witch', 'and the Wardrobe'], cloth: '#2f5a3a', emblem: 'lamp', of: 'a lamp-post, lit', year: 2031, note: ['first through the coats, first to the', 'lamp-post. No one believed her.']},
  {key: 'digory', name: 'Digory', title: ['The Magician’s', 'Nephew'], cloth: '#5c2f58', emblem: 'rings', of: 'two rings', year: 1954, note: ['his uncle had the rings. He had', 'the sense to be frightened.']},
  {key: 'caspian', name: 'Caspian', title: ['Prince', 'Caspian'], cloth: '#30626a', emblem: 'crown', of: 'a crown', year: 1971, note: ['heir to a throne his uncle', 'was sitting on.']},
];
/** The order they come in, in the notebook. */
export const aloud = [2, 0, 3, 4, 1];
export const byKey = Object.fromEntries(five.map(p => [p.key, p]));

/** Draws an emblem centred at (x, y), `r` pixels from middle to edge. */
export function emblem(g, kind, x, y, r, ink) {
  g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = .1;
  const line = (...p) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }, poly = (...p) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };
  ({
    horse() { g.beginPath(); g.moveTo(.68, .9); g.bezierCurveTo(.78, .1, .62, -.5, .16, -.68); g.lineTo(.1, -.96); g.lineTo(-.08, -.66); g.bezierCurveTo(-.3, -.5, -.42, -.2, -.74, .12); g.bezierCurveTo(-.86, .3, -.7, .5, -.5, .44); g.bezierCurveTo(-.34, .3, -.16, .3, .02, .18); g.bezierCurveTo(.08, .5, -.2, .64, -.26, .9); g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(-.17, -.3, .06, 0, 7); g.fill(); g.lineWidth = .05; for (const k of [0, 1, 2, 3]) { g.beginPath(); g.moveTo(.24 + k * .08, -.5 + k * .3); g.quadraticCurveTo(.3 + k * .05, -.3 + k * .3, .2 + k * .07, -.16 + k * .3); g.stroke(); } },
    chair() { line([-.42, .92], [-.42, -.7]); line([.42, .92], [.42, -.7]); poly([-.42, -.62], [0, -.98], [.42, -.62], [.42, -.5], [-.42, -.5]); for (const a of [-.21, 0, .21]) line([a, -.5], [a, .1]); poly([-.58, .16], [.58, .16], [.66, .4], [-.66, .4]); line([-.62, .4], [-.62, .92]); line([.62, .4], [.62, .92]); line([-.62, .16], [-.62, -.16], [-.42, -.16]); line([.62, .16], [.62, -.16], [.42, -.16]); },
    lamp() { line([0, .85], [0, -.2]); poly([-.3, .95], [.3, .95], [.12, .7], [-.12, .7]); line([-.24, -.08], [.24, -.08]); g.lineWidth = .07; line([-.17, -.22], [-.27, -.66], [.27, -.66], [.17, -.22], [-.17, -.22]); poly([-.34, -.66], [.34, -.66], [0, -.94]); g.beginPath(); g.arc(0, -.44, .1, 0, 7); g.fill(); for (const s of [-1, 1]) for (const a of [-.4, 0, .4]) line([s * .45 * Math.cos(a), -.44 + .45 * Math.sin(a)], [s * .78 * Math.cos(a), -.44 + .78 * Math.sin(a)]); },
    rings() { g.lineWidth = .15; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * .33, .16, .48, 0, 7); g.stroke(); poly([s * .33 - .2, -.5], [s * .33, -.76], [s * .33 + .2, -.5], [s * .33, -.3]); } },
    crown() { poly([-.72, .3], [-.86, -.5], [-.4, -.08], [0, -.8], [.4, -.08], [.86, -.5], [.72, .3]); poly([-.72, .42], [.72, .42], [.72, .66], [-.72, .66]); for (const [a, b] of [[-.86, -.56], [0, -.86], [.86, -.56]]) { g.beginPath(); g.arc(a, b, .1, 0, 7); g.fill(); } },
  })[kind](); g.restore();
}
const stamp = (kind, r, ink) => { const c = document.createElement('canvas'); c.width = c.height = r * 2.2; emblem(c.getContext('2d'), kind, r * 1.1, r * 1.1, r, ink); return c; };
const weave = (u, v) => .9 + .1 * Math.sin(u * 900) * Math.sin(v * 1200);

export const cover = p => srgb(canvas(512, 728, (g, w, h) => { g.fillStyle = p.cloth; g.fillRect(0, 0, w, h); const gilt = '#e6c778';
  g.strokeStyle = gilt; g.lineWidth = 7; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 2; g.strokeRect(40, 40, w - 80, h - 80);
  g.fillStyle = gilt; g.textAlign = 'center'; let size = 74; do g.font = `${--size}px ${print}`; while (Math.max(...p.title.map(t => g.measureText(t).width)) > 410);
  p.title.forEach((t, i) => g.fillText(t, w / 2, 140 + i * size * 1.15)); g.drawImage(stamp(p.emblem, 165, gilt), w / 2 - 181, 300); }, weave));
export const slice = p => srgb(canvas(256, 256, g => { g.fillStyle = '#d8b584'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b98d5a'; for (let r = 12; r < 126; r += 9) { g.lineWidth = 1 + r % 2; g.beginPath(); g.ellipse(128, 128, r, r * .97, r, 0, 7); g.stroke(); } g.lineWidth = 9; g.strokeStyle = '#4d2f1b'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.stroke(); g.drawImage(stamp(p.emblem, 82, '#33180b'), 38, 38); }));
export const tag = p => srgb(canvas(320, 128, (g, w, h) => { g.fillStyle = '#f0e6cd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a3322a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#2a1a12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 74px ${print}`; g.fillText(p.name, w / 2, h / 2 + 4); }));
export const cuff = p => srgb(canvas(384, 160, (g, w, h) => { g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d1518'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 86px ${print}`; g.fillText(p.name, w / 2, h / 2 + 4, w - 30); }, (u, v) => .86 + .14 * Math.abs(Math.sin(u * 110 + Math.abs(Math.sin(v * 45)) * 1.5))));
/** The notebook page. */
export const page = () => srgb(canvas(768, 1040, (g, w, h) => { g.fillStyle = '#efe5cb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8fa3b055'; g.lineWidth = 2; for (let y = 150; y < h; y += 56) { g.beginPath(); g.moveTo(0, y + 12); g.lineTo(w, y + 12); g.stroke(); }
  g.fillStyle = '#26304a'; g.font = `italic 50px ${print}`; g.textAlign = 'center'; g.fillText('Read aloud at Christmas', w / 2, 92); g.textAlign = 'left';
  aloud.forEach((i, k) => { const p = five[i], y = 172 + k * 172; g.font = `bold italic 46px ${print}`; g.fillText(p.name, 46, y); g.textAlign = 'right'; g.font = `italic 38px ${print}`; g.fillText(p.year, w - 46, y); g.textAlign = 'left'; p.note.forEach((t, j) => g.fillText(t, 46, y + 50 + j * 46, w - 92)); }); }));
