// The five wheels: where each belongs on the ship, and which way it turns. The hull markings, the board and the check all come from this list.
// x is to starboard and z is aft, in the ship's own measure. turn: 1 is clockwise and -1 anticlockwise, seen from above with the bow away from you.
import * as THREE from 'three';
import {canvas, srgb, fbm, noise} from './kit.js';
import {print} from './theme.js';
export const parts = [
  {key: 'bow', x: 0, z: -7, gear: 'lamp', turn: 1, name: 'the saucer'},
  {key: 'neck', x: 0, z: -2, gear: 'window', turn: -1, name: 'the neck'},
  {key: 'hull', x: 0, z: 3, gear: 'key', turn: 1, name: 'the long hull'},
  {key: 'port', x: -4.33, z: 5.5, gear: 'cup', turn: -1, name: 'the left engine'},
  {key: 'starboard', x: 4.33, z: 5.5, gear: 'book', turn: -1, name: 'the right engine'},
];
/** Which places touch, so that their wheels must turn opposite ways. */
export const touching = [[0, 1], [1, 2], [2, 3], [2, 4]];
export const gears = {lamp: 'a lamp', window: 'a window', key: 'a key', cup: 'a cup', book: 'an open book'};
export const way = t => t > 0 ? 'clockwise' : 'anticlockwise';
const TAU = Math.PI * 2;

/** An emblem centred at the origin, one unit from middle to edge. */
export function emblem(g, kind, ink, paper) {
  const poly = (...p) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };
  g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = .13;
  ({
    lamp() { poly([-.38, -.85], [.38, -.85], [.72, .05], [-.72, .05]); g.fillRect(-.07, 0, .14, .65); g.beginPath(); g.ellipse(0, .72, .42, .16, 0, 0, 7); g.fill(); },
    window() { g.fillRect(-.68, -.8, 1.36, 1.6); g.fillStyle = paper; for (const x of [-.54, .06]) for (const y of [-.66, .06]) g.fillRect(x, y, .48, .6); g.fillStyle = ink; g.fillRect(-.82, .74, 1.64, .14); },
    key() { g.lineWidth = .2; g.beginPath(); g.arc(-.5, 0, .34, 0, 7); g.stroke(); g.fillRect(-.16, -.1, 1.1, .2); g.fillRect(.5, 0, .15, .42); g.fillRect(.78, 0, .16, .34); },
    cup() { g.beginPath(); g.moveTo(-.68, -.3); g.lineTo(.5, -.3); g.bezierCurveTo(.5, .35, .25, .6, -.09, .6); g.bezierCurveTo(-.43, .6, -.68, .35, -.68, -.3); g.fill(); g.beginPath(); g.arc(.52, -.02, .24, -1.6, 1.9); g.stroke(); g.fillRect(-.8, .7, 1.42, .12); g.lineWidth = .08; for (const x of [-.34, 0, .3]) { g.beginPath(); g.moveTo(x, -.45); g.bezierCurveTo(x - .14, -.6, x + .14, -.72, x, -.9); g.stroke(); } },
    book() { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .04, -.42); g.bezierCurveTo(s * .3, -.66, s * .7, -.6, s * .92, -.5); g.lineTo(s * .92, .46); g.bezierCurveTo(s * .7, .36, s * .3, .32, s * .04, .56); g.fill(); g.strokeStyle = paper; g.lineWidth = .055; for (const y of [-.28, -.08, .12]) { g.beginPath(); g.moveTo(s * .2, y); g.quadraticCurveTo(s * .5, y - .14, s * .78, y - .05); g.stroke(); } } },
  })[kind]();
}
/** A round plate: the emblem, and round it an arrow for the way it turns. */
export const plate = (kind, turn, {paper = '#e9dfc4', ink = '#1d2a33', arrow = '#a3341f', toothed = false} = {}) => srgb(canvas(512, 512, g => {
  g.translate(256, 256); g.fillStyle = paper; g.beginPath(); g.arc(0, 0, 256, 0, 7); g.fill();
  if (toothed) { g.fillStyle = ink; for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * TAU / 24); g.fillRect(-15, -256, 30, 26); g.restore(); } g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 228, 0, 7); g.stroke(); }
  g.save(); g.scale(turn, 1); g.strokeStyle = g.fillStyle = arrow; g.lineWidth = 30; const r = 186, a = -3.75, b = .15; g.beginPath(); g.arc(0, 0, r, a, b); g.stroke();
  g.translate(r * Math.cos(b), r * Math.sin(b)); g.rotate(b); g.beginPath(); g.moveTo(-46, -4); g.lineTo(46, -4); g.lineTo(-4, 74); g.closePath(); g.fill(); g.restore();
  g.save(); g.scale(116, 116); emblem(g, kind, ink, paper); g.restore(); }, (u, v) => .88 + .2 * fbm(u * 14, v * 14)));

export const TEETH = 16, PITCH = .15, SCALE = PITCH * 2 / 5, RISE = .07; // five of the ship's units between neighbours
export const peg = p => [p.x * SCALE, -p.z * SCALE + RISE];
/** How far each place's teeth are turned so that they sit in its neighbours' gaps. */
export const phase = [0, 11.25, 0, 3.75, 18.75].map(d => d * Math.PI / 180);
export function toothed() { const s = new THREE.Shape(), p = TAU / TEETH; for (let i = 0; i < TEETH; i++) for (const [a, r] of [[-.29, .134], [-.13, .164], [.13, .164], [.29, .134]]) { const t = (i + a) * p; s[i || a > -.29 ? 'lineTo' : 'moveTo'](r * Math.cos(t), r * Math.sin(t)); }
  return new THREE.ExtrudeGeometry(s, {depth: .03, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 1}); }

/** The ship in plan, bow at the top, with an empty ring at each place. Covers w by h metres, middle at the origin. */
export const plan = (w, h) => srgb(canvas(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = '#1f3f4d'; g.fillRect(0, 0, W, H); const k = W / w;
  g.strokeStyle = '#ffffff12'; g.lineWidth = 2; for (let x = 0; x < W; x += 51.2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 51.2) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#e4d9b8'; g.lineWidth = 7; g.strokeRect(22, 22, W - 44, H - 44); g.save(); g.translate(W / 2, H / 2 - RISE * k); g.scale(k * SCALE, k * SCALE); g.lineWidth = .13; g.lineJoin = 'round'; g.fillStyle = '#2c5261';
  const shape = f => { g.beginPath(); f(); g.closePath(); g.fill(); g.stroke(); };
  for (const s of [-1, 1]) shape(() => { g.moveTo(s * .9, 4.7); g.lineTo(s * 3.7, 5.2); g.lineTo(s * 3.7, 6.6); g.lineTo(s * .8, 6.2); });
  shape(() => { g.moveTo(-1.2, -2.8); g.lineTo(1.2, -2.8); g.lineTo(1.15, 4); g.lineTo(.55, 8); g.lineTo(-.55, 8); g.lineTo(-1.15, 4); });
  for (const s of [-1, 1]) shape(() => g.roundRect(s * 4.33 - .8, .9, 1.6, 9.6, [.8, .8, .3, .3])); shape(() => g.arc(0, -7, 4, 0, 7));
  g.fillStyle = '#16303b'; for (const p of parts) { g.beginPath(); g.arc(p.x, p.z, 1.6, 0, 7); g.fill(); } g.restore(); }, (u, v) => .8 + .36 * fbm(u * 9, v * 12)));

/** How the switches on the wheel cupboard must point: quarter turns clockwise from straight up, left to right. The sheet by the passage is drawn from this. */
export const switches = [2, 1, 3, 0, 1];
export const pointing = ['up', 'to the right', 'down', 'to the left'];
/** One switch's painted dial, r across from the middle, at the origin. */
function dial(g, r, ink) { g.strokeStyle = g.fillStyle = ink; g.lineWidth = r * .05; g.beginPath(); g.arc(0, 0, r * .72, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.arc(0, -r * .88, r * .075, 0, 7); g.fill(); g.restore(); } }
/** The front of the cupboard, w by h metres, with a dial every `gap`. */
export const front = (w, h, gap) => srgb(canvas(1024, Math.round(1024 * h / w), (g, W, H) => { const k = W / w; g.fillStyle = '#2a4a45'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e4d9b8'; g.lineWidth = 5; g.strokeRect(20, 20, W - 40, H - 40); for (let i = 0; i < 5; i++) { g.save(); g.translate(W / 2 + (i - 2) * gap * k, H / 2); dial(g, .1 * k, '#e4d9b8'); g.restore(); } }, (u, v) => .8 + .36 * fbm(u * 12, v * 6)));
export const sheet = () => srgb(canvas(900, 640, (g, w, h) => { g.fillStyle = '#efe8d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2740'; g.textAlign = 'center'; g.font = `58px ${print}`; g.fillText('The wheel cupboard', w / 2, 112);
  g.strokeStyle = '#1c2740'; g.lineWidth = 6; g.strokeRect(48, 180, w - 96, 270); switches.forEach((q, i) => { g.save(); g.translate(w / 2 + (i - 2) * 154, 315); dial(g, 68, '#1c2740'); g.rotate(q * Math.PI / 2); g.fillStyle = '#a3341f'; g.beginPath(); g.moveTo(-13, 26); g.lineTo(-13, -26); g.lineTo(0, -56); g.lineTo(13, -26); g.lineTo(13, 26); g.closePath(); g.fill(); g.restore(); });
  g.fillStyle = '#1c2740'; g.font = `italic 42px ${print}`; g.fillText('It opens for this and for nothing else.', w / 2, 540, w - 100); }, (u, v) => .9 + .16 * fbm(u * 8, v * 8)));

export const note = () => srgb(canvas(640, 330, (g, w, h) => { g.fillStyle = '#efe8d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2740'; g.font = `46px ${print}`; ['Wheels that touch cannot', 'agree on a direction.', 'This is not an opinion.'].forEach((t, i) => g.fillText(t, 48, 96 + i * 82, w - 90)); }));

/** The search so far. */
export const chart = () => srgb(canvas(1024, 768, (g, w, h) => { g.fillStyle = '#e2d6b6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6f7f8655'; g.lineWidth = 2; for (let r = 90; r < 900; r += 90) { g.beginPath(); g.arc(200, 620, r, 0, 7); g.stroke(); } for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(200, 620); g.lineTo(200 + 1200 * Math.cos(i * TAU / 24), 620 + 1200 * Math.sin(i * TAU / 24)); g.stroke(); }
  g.fillStyle = '#2b3946'; for (let i = 0; i < 130; i++) { g.beginPath(); g.arc(w * noise(i * 7.3, 2), h * noise(i * 3.1, 8), 1 + 3 * noise(i * 5.7, 4) ** 3, 0, 7); g.fill(); }
  g.strokeStyle = '#2b3946'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
  const stops = [[190, 590, '1987'], [390, 380, '1954'], [610, 540, '2031'], [560, 220, '1962']], house = (x, y, k) => { g.beginPath(); g.rect(x - 26 * k, y - 14 * k, 52 * k, 36 * k); g.moveTo(x - 36 * k, y - 12 * k); g.lineTo(x, y - 44 * k); g.lineTo(x + 36 * k, y - 12 * k); g.rect(x - 7 * k, y, 14 * k, 22 * k); g.stroke(); };
  g.setLineDash([14, 12]); g.strokeStyle = '#a3341f'; g.lineWidth = 5; g.beginPath(); [...stops, [830, 330]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
  g.font = `italic 34px ${print}`; g.textAlign = 'center'; for (const [x, y, t] of stops) { g.fillStyle = '#e2d6b6'; g.beginPath(); g.arc(x, y - 4, 50, 0, 7); g.fill(); g.strokeStyle = '#2b3946'; g.lineWidth = 4; house(x, y, .9); g.strokeStyle = '#a3341f'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 38, y - 40); g.lineTo(x + 38, y + 28); g.moveTo(x + 38, y - 40); g.lineTo(x - 38, y + 28); g.stroke(); g.fillStyle = '#2b3946'; g.fillText(t, x, y + 66); }
  g.fillStyle = '#e2d6b6'; g.beginPath(); g.arc(840, 322, 74, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#a3341f'; g.font = `130px ${print}`; g.fillText('?', 840, 366);
  g.fillStyle = '#2b3946'; g.font = `46px ${print}`; g.textAlign = 'left'; g.fillText('Our house, where last seen', 62, 92); }, (u, v) => .84 + .28 * fbm(u * 7, v * 7)));
