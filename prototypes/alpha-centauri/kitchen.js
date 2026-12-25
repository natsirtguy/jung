// Turn 3. Behind the hatch: somebody's grandmother's kitchen, under the same suns. One chair is missing.
import * as THREE from 'three';
import {TAU, V, hash, noise, fbm, canvas, srgb, tile, wear, adder, lightbox, materials, polish, blob, sunlight, dust, time, cushion} from './kit.js';
import {STARS, toward, addSky, beat} from './sky.js';
import {armchair} from './armchair.js';

const W = 5.2, D = 5.6, H = 2.7, X = W / 2, Z = D / 2;
const WIN = {l: -1, r: 1.2, b: 1.02, t: 2.4};
const DIRS = [toward(7, -5), toward(3.2, 10), toward(5.6, 3.6)];
const OPEN = `float open(vec3 p,vec3 L){vec2 q=(p+L*((p.z+${Z.toFixed(2)})/-L.z)).xy; vec2 a=smoothstep(vec2(${WIN.l + .04},${WIN.b + .04}),vec2(${WIN.l + .1},${WIN.b + .1}),q)*smoothstep(vec2(${WIN.r - .04},${WIN.t - .2}),vec2(${WIN.r - .1},${WIN.t - .3}),q);
  float m=smoothstep(.015,.05,abs(q.x-.1-.367))*smoothstep(.015,.05,abs(q.x-.1+.367))*smoothstep(.015,.05,abs(q.y-1.78)); return a.x*a.y*m;}`;

// The puzzle's source of truth. The photograph is taken of a table set from ANSWER, so the clue can't be wrong.
// Places are [left, right, near], as seen by someone standing where the missing chair should be.
export const VESSELS = ['teacup', 'jug', 'egg cup', 'goblet', 'bowl'], ANSWER = [2, 3, 1], FIRST = [0, 4, 0];
const PLACES = [[-.4, -.04], [.4, -.04], [0, .37]];

export default function kitchen(game) {
  const S = game.state('kitchen', {set: [...FIRST], open: false, looked: false}), {tone, hiss} = game.sound;
  const scene = new THREE.Scene(), hot = {}, add = adder(scene), {brass, iron, leather, wood} = materials();
  lightbox(scene, game.renderer, 0x2a2018, [[0xffdca8, 9, 4, 3, 0, 1.5, -7], [0xffb870, 2, 8, 2, 0, 7, 0], [0x8fb0a8, 1, 5, 5, -8, 2, 0], [0xffd9a8, 2.2, 5, 4, 8, 2.5, 1], [0x6a4a30, .6, 9, 9, 0, -6, 0]], .5);
  const std = (color, roughness = .6, o = {}) => new THREE.MeshStandardMaterial({color, roughness, ...o});
  const group = (x, y, z, to = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; };
  const box = (w, h, d, m, x, y, z, to) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, to);
  const soft = (w, h, d, r, m, x, y, z, to) => add(cushion(w, h, d, r), m, x, y, z, to);
  const turned = (pts, m, x, y, z, to, n = 48) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), m, x, y, z, to);
  const tube = (pts, r, m, to) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 32, r, 10), m, 0, 0, 0, to);

  // ----- materials
  const paper = srgb(canvas(1024, 1024, (g, w) => { g.fillStyle = '#c9b98c'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(150,130,84,.22)'; g.fillRect(i * 128 + 60, 0, 8, w); }
    for (let j = 0; j < 8; j++) for (let i = 0; i <= 8; i++) { const x = i * 128 + 64 * (j % 2), y = j * 128 + 64; g.save(); g.translate(x, y); // sprigs, each carrying a large, a medium and a tiny berry
      g.strokeStyle = '#59704f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 40); g.quadraticCurveTo(-10, 8, 4, -26); g.stroke();
      g.fillStyle = '#6c8560'; for (const [a, b, r] of [[-14, 16, .6], [12, 8, -.7], [-12, -6, .7]]) { g.beginPath(); g.ellipse(a, b, 13, 5.5, r, 0, TAU); g.fill(); }
      g.fillStyle = '#a4402c'; for (const [a, b, r] of [[5, -30, 9], [20, -16, 6], [-8, -40, 3.5]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); } g.restore(); }
  }, (u, v) => .93 + .05 * Math.sin(u * TAU) * Math.sin(v * TAU) + .07 * noise(u * 300, v * 300)));
  const papered = (x, y) => new THREE.MeshStandardMaterial({map: tile(paper.clone(), x, y), roughness: .92});
  const boards = (hex, n) => { const f = hi => canvas(1024, 512, (g, w, h) => { g.fillStyle = hi ? '#fff' : hex; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = i / n * w; g.fillStyle = hi ? '#000' : 'rgba(40,40,28,.6)'; g.fillRect(x, 0, 5, h); g.fillStyle = hi ? '#888' : 'rgba(255,255,240,.18)'; g.fillRect(x + 5, 0, 4, h); } }, hi ? null : (u, v) => .82 + .3 * fbm(u * 16, v * 5) - .22 * Math.max(0, v - .82) * 5 * fbm(u * 30, v * 9));
    return {map: srgb(f(0)), bumpMap: f(1), bumpScale: 2.5, roughness: .5}; };
  const sage = boards('#7f9a83', 16), grain = (a, b, su, sv) => srgb(canvas(1024, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = b; g.globalAlpha = .05 + .16 * hash(i, 1); g.lineWidth = 1 + 3 * hash(i, 2); const y = hash(i, 3) * h, k = 14 * hash(i, 4); g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + k * Math.sin(x / 150 + i) + 8 * noise(x / 90, i)); g.stroke(); } }, (u, v) => .78 + .4 * fbm(u * su, v * sv)));
  const oak = new THREE.MeshStandardMaterial({map: grain('#8e5c30', '#3c1f0c', 5, 14), roughness: .48}), dark = new THREE.MeshStandardMaterial({map: grain('#4c2a16', '#1a0b04', 5, 14), roughness: .5});
  const white = std(0xe8dfc8, .45), cream = std(0xe6d6ae, .22), china = new THREE.MeshPhysicalMaterial({color: 0xf0ebdd, roughness: .18, clearcoat: .6, clearcoatRoughness: .1, side: 2}), copper = std(0xe89464, .3, {metalness: .85}), red = new THREE.MeshPhysicalMaterial({color: 0x9c1f16, roughness: .22, clearcoat: .8, clearcoatRoughness: .12});
  const tiles = (a, b, n, gloss) => { const f = m => (g, w) => { const s = w / n; g.fillStyle = m ? '#000' : '#5b5344'; g.fillRect(0, 0, w, w); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = m ? '#fff' : (i + j) % 2 ? a : b; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); if (!m) { g.fillStyle = `rgba(30,20,5,${.16 * hash(i, j)})`; g.fillRect(i * s, j * s, s, s); } } };
    return new THREE.MeshStandardMaterial({map: srgb(canvas(1024, 1024, f(0), (u, v) => .74 + .42 * fbm(u * 9, v * 9))), bumpMap: canvas(1024, 1024, f(1)), bumpScale: 1.5, roughness: gloss}); };

  // ----- shell. Walls are flat shapes with holes, with uvs in metres.
  const flat = (w, h, holes, m, t = .16) => { const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new THREE.Vector2(...p))); s.holes.push(...holes); return add(new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: 60}), m); };
  const rect = (l, r, b, t) => new THREE.Path([[l, b], [l, t], [r, t], [r, b]].map(p => new THREE.Vector2(...p)));
  const circle = (x, y, r) => new THREE.Path().absarc(x, y, r, 0, TAU, true);
  const DOOR = {z: 1.45, w: .86, h: 2.02}, HOLE = {y: 1.3, r: .98};
  flat(W + .4, H, [rect(WIN.l, WIN.r, WIN.b, WIN.t)], papered(.7, .7)).position.z = -Z - .16;
  const near = flat(W + .4, H, [circle(0, HOLE.y, HOLE.r)], papered(.7, .7)); near.position.z = Z;
  const nearWhole = flat(W + .4, H, [], near.material); nearWhole.position.z = Z; nearWhole.visible = false; // as it was in the photograph
  const left = flat(D, H, [], papered(.7, .7)); left.rotation.y = Math.PI / 2; left.position.x = -X - .16;
  const right = flat(D, H, [rect(-DOOR.z - DOOR.w / 2, -DOOR.z + DOOR.w / 2, .004, DOOR.h)], [papered(.7, .7), white]); right.rotation.y = Math.PI / 2; right.position.x = X;
  const floorTiles = tiles('#d9caa2', '#4d6a5c', 12, .42), floor = add(new THREE.PlaneGeometry(W, D), floorTiles); floor.rotation.x = -Math.PI / 2; scene.add(polish(W, D, .55));
  const ceil = add(new THREE.PlaneGeometry(W, D), std(0xcfc1a0, .95), 0, H, 0); ceil.rotation.x = Math.PI / 2; box(W + .4, .1, D + .4, dark, 0, H + .08, 0);
  for (const z of [-1.7, 0, 1.7]) box(W, .16, .17, dark, 0, H - .08, z);
  // panelling, rails, skirting
  const panel = (len, x, z, ry) => { const m = new THREE.MeshStandardMaterial({...sage, map: tile(sage.map.clone(), len / 1.6, 1), bumpMap: tile(sage.bumpMap.clone(), len / 1.6, 1)}), g = group(x, 0, z); g.rotation.y = ry; box(len, .92, .03, m, 0, .46, .015, g); box(len, .05, .06, white, 0, .94, .03, g); box(len, .12, .045, white, 0, .06, .022, g); };
  panel(D, -X, 0, Math.PI / 2); { const a = Z + DOOR.z - DOOR.w / 2 - .07, b = Z - DOOR.z - DOOR.w / 2 - .07; panel(a, X, -Z + a / 2, -Math.PI / 2); panel(b, X, Z - b / 2, -Math.PI / 2); }
  for (const s of [-1, 1]) panel(X - 1.12, s * (X + 1.12) / 2, Z, Math.PI);
  // the way back: the station's brass, pushed through the wallpaper
  const hole = group(0, HOLE.y, Z); { const ring = (r, t, m, z) => add(new THREE.TorusGeometry(r, t, 14, 100), m, 0, 0, z, hole); ring(1.02, .075, brass, -.02); ring(.93, .035, iron, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(new THREE.SphereGeometry(.022, 10, 8), iron, Math.cos(a) * 1.02, Math.sin(a) * 1.02, -.095, hole); }
    add(new THREE.CylinderGeometry(.98, .98, .5, 60, 1, true), std(0x1c2526, .6, {side: 1, metalness: .6}), 0, 0, .25, hole).rotation.x = Math.PI / 2; }
  const beyond = add(new THREE.CircleGeometry(1.0, 50), new THREE.MeshBasicMaterial({color: 0}), 0, 0, .48, hole); beyond.rotation.y = Math.PI; beyond.castShadow = false; hot.beyond = beyond;

  // ----- window, curtains, sill
  { const cx = (WIN.l + WIN.r) / 2, w = WIN.r - WIN.l, cy = (WIN.b + WIN.t) / 2, h = WIN.t - WIN.b, z = -Z;
    for (const [a, b, x, y] of [[.07, h + .14, WIN.l, cy], [.07, h + .14, WIN.r, cy], [w + .14, .07, cx, WIN.t], [w + .3, .06, cx, WIN.b]]) box(a, b, .2, white, x, y, z - .04);
    for (const x of [-.367, .367]) box(.032, h, .05, white, cx + x, cy, z - .08); box(w, .032, .05, white, cx, 1.78, z - .08);
    box(w + .3, .035, .3, white, cx, WIN.b, z + .08);
    const cloth = srgb(canvas(512, 512, (g, s) => { g.fillStyle = '#efe3c6'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(166,52,36,.5)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 64, 0, 30, s); g.fillRect(0, i * 64, s, 30); } }));
    const m = new THREE.MeshStandardMaterial({map: cloth, side: 2, roughness: 1, emissive: 0xff9a50, emissiveMap: cloth, emissiveIntensity: .22});
    const drape = (w, h, x, y, pinch) => { const g = new THREE.PlaneGeometry(w, h, 70, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = .5 - p.getY(i) / h; p.setX(i, p.getX(i) * (1 - pinch * Math.sin(v * Math.PI)) - pinch * Math.sign(x - cx) * -.06 * v); p.setZ(i, (.022 + .012 * v) * Math.sin(u * 34 + 2 * Math.sin(v * 3)) + (pinch ? 0 : .02 * v)); if (!pinch) p.setY(i, p.getY(i) - .03 * v * Math.abs(Math.sin(u * 15))); } g.computeVertexNormals(); return add(g, m, x, y, z + .13); };
    drape(.46, 1.42, WIN.l - .06, 1.74, .3); drape(.46, 1.42, WIN.r + .06, 1.74, .3); drape(w + .44, .26, cx, 2.36, 0);
    const rod = add(new THREE.CylinderGeometry(.016, .016, w + .7, 16), brass, cx, 2.5, z + .13); rod.rotation.z = Math.PI / 2; for (const s of [-1, 1]) add(new THREE.SphereGeometry(.034, 20, 14), brass, cx + s * (w / 2 + .36), 2.5, z + .13);
    // geranium
    const pot = group(.86, WIN.b + .02, z + .13); turned([[0, 0], [.06, 0], [.08, .12], [.09, .12], [.09, .15], [.075, .15], [.07, .13], [0, .13]], std(0xa85532, .85), 0, 0, 0, pot);
    const leaf = std(0x3f6b34, .7, {side: 2}), petal = std(0xc92b20, .6); for (let i = 0; i < 46; i++) { const a = hash(i, 1) * TAU, r = .03 + .12 * hash(i, 2), l = add(new THREE.CircleGeometry(.036 + .014 * hash(i, 5), 9), leaf, Math.cos(a) * r, .17 + .17 * hash(i, 3), Math.sin(a) * r * .7, pot); l.rotation.set(-1.1 + hash(i, 4), a, hash(i, 6)); }
    for (let k = 0; k < 4; k++) { const x = [-.08, .03, .1, -.01][k], y = [.38, .44, .36, .34][k]; tube([[x * .3, .15, 0], [x * .7, .28, .01], [x, y, .02]], .004, leaf, pot); for (let i = 0; i < 16; i++) { const a = hash(i, k) * TAU, b = hash(k, i) * 2 - 1, r = Math.sqrt(1 - b * b) * .036; add(new THREE.SphereGeometry(.014, 8, 6), petal, x + Math.cos(a) * r, y + b * .03, .02 + Math.sin(a) * r, pot); } } }

  // ----- counter and sink
  { const z = -Z + .3, door = (w, x, y, h) => { box(w, h, .025, std(0x8aa38c, .45), x, y, z + .3); box(w - .12, h - .12, .012, std(0x7b957e, .5), x, y, z + .315); add(new THREE.SphereGeometry(.017, 16, 12), brass, x + w / 2 - .055, y + h / 2 - .1, z + .335); };
    box(W, .8, .56, std(0x6f8872, .6), 0, .48, z); box(W, .09, .48, dark, 0, .045, z); for (let i = 0; i < 8; i++) { const x = -X + .33 + i * .65; if (i === 3 || i === 4) door(.6, x, .37, .5); else door(.6, x, .47, .7); }
    for (const [w, x] of [[2.2, -1.5], [2.2, 1.7]]) box(w, .045, .64, oak, x, .9, z + .02);
    const back = tiles('#e8dcc0', '#dccda8', 10, .2); box(W, .1, .02, back, 0, .97, -Z + .01); for (const [w, x] of [[1.5, -1.83], [1.3, 1.93]]) { const m = back.clone(); m.map = tile(back.map.clone(), w, .5); m.bumpMap = tile(back.bumpMap.clone(), w, .5); box(w, .46, .02, m, x, 1.15, -Z + .01); }
    box(1.0, .06, .06, cream, .1, .89, z + .3); for (const x of [-.37, .57]) box(.06, .3, .6, cream, x, .77, z + .02); box(1, .3, .05, cream, .1, .77, z + .3); box(1, .03, .55, cream, .1, .64, z); box(1, .3, .05, cream, .1, .77, z - .25);
    tube([[.1, .9, -Z + .06], [.1, 1.14, -Z + .06], [.1, 1.2, -Z + .13], [.1, 1.17, -Z + .22], [.1, 1.12, -Z + .23]], .014, brass); for (const x of [0, .2]) { add(new THREE.CylinderGeometry(.01, .014, .08, 12), brass, x, .96, -Z + .07); add(new THREE.SphereGeometry(.019, 16, 10), china, x, 1.01, -Z + .07); }
    // bread, board, bowl of oranges, jars
    const b = group(-1.45, .925, z + .06); b.rotation.y = .3; soft(.42, .025, .26, .01, dark, 0, .012, 0, b); add(cushion(.27, .13, .13, .06, (x, y) => V(0, y > 0 ? .012 * Math.cos(x * 60) : 0, 0)), std(0xa7642c, .8), .02, .085, 0, b);
    const f = group(1.42, .925, z); turned([[0, .01], [.06, 0], [.06, .015], [.12, .05], [.155, .1], [.15, .1], [.11, .055], [0, .03]], china, 0, 0, 0, f); for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(.047, 24, 18), std(0xd9781f, .55), i < 5 ? Math.cos(i * TAU / 5) * .07 : 0, i < 5 ? .1 : .15, i < 5 ? Math.sin(i * TAU / 5) * .07 : 0, f);
    [[0xb8452a, .2], [0xd9a441, .16], [0x7c8a4a, .24], [0x6b2f4a, .14]].forEach(([c, h], i) => { const x = 1.86 + i * .15; turned([[0, 0], [.055, 0], [.058, h - .03], [.045, h], [.045, h + .01], [0, h + .01]], new THREE.MeshPhysicalMaterial({color: c, roughness: .12, clearcoat: 1}), x, .925, -Z + .16, scene); turned([[0, 0], [.05, 0], [.05, .025], [0, .03]], brass, x, .935 + h, -Z + .16); }); }

  // ----- range, kettle, copper
  const RX = -X + .36, RZ = -.55, kettle = group(RX + .05, .95, RZ + .2);
  { const g = hot.range = group(RX, 0, RZ); blob(add, 1.1, 1.6, RX + .12, .006, RZ); soft(.66, .82, 1.12, .035, cream, 0, .49, 0, g); box(.7, .035, 1.18, iron, 0, .915, 0, g); box(.62, .09, 1.06, iron, 0, .045, 0, g);
    for (const [y, h, z, w] of [[.36, .34, -.27, .46], [.36, .34, .27, .46], [.7, .17, -.27, .46], [.7, .17, .27, .46]]) { soft(.03, h, w, .014, std(0xd8c696, .2), .335, y, z, g); const b = add(new THREE.CylinderGeometry(.008, .008, w * .55, 10), brass, .372, y + h / 2 - .035, z, g); b.rotation.x = Math.PI / 2; }
    const rail = add(new THREE.CylinderGeometry(.013, .013, 1.12, 14), brass, .4, .85, 0, g); rail.rotation.x = Math.PI / 2; const towel = add(new THREE.PlaneGeometry(.26, .42, 20, 1), std(0xdfe3da, 1, {side: 2}), .418, .64, -.32, g); towel.rotation.y = Math.PI / 2; for (const y of [.5, .53, .56]) box(.004, .012, .26, std(0x2f5f7c, 1), .421, y, -.32, g);
    for (const z of [-.25, .2]) { const t = add(new THREE.TorusGeometry(.13, .012, 8, 50), std(0x1a0a05, .6, z > 0 ? {emissive: 0xff4a12, emissiveIntensity: 3} : {}), .05, .937, z, g); t.rotation.x = Math.PI / 2; }
    add(new THREE.CylinderGeometry(.085, .085, H - .9, 30), iron, -.18, .9 + (H - .9) / 2, -.38, g);
    turned(new THREE.SplineCurve([[.128, 0], [.146, .03], [.143, .08], [.115, .14], [.07, .18], [.001, .203]].map(p => new THREE.Vector2(...p))).getPoints(40).map(p => [p.x, p.y]), red, 0, 0, 0, kettle); add(new THREE.SphereGeometry(.018, 16, 12), dark, 0, .222, 0, kettle);
    kettle.rotation.y = 1.15; const spout = tube([[.1, .06, 0], [.17, .09, 0], [.2, .16, 0], [.235, .185, 0]], .02, red, kettle); spout.rotation.y = -.5; const handle = add(new THREE.TorusGeometry(.105, .011, 10, 40, Math.PI), dark, 0, .15, 0, kettle); handle.scale.y = 1.35; handle.rotation.y = -.5;
    box(.2, .03, 1.5, oak, -X + .1, 1.72, RZ + .15); for (const z of [-.5, .8]) box(.16, .14, .03, oak, -X + .08, 1.64, RZ + z);
    [.13, .105, .08].forEach((r, i) => { const p = group(-X + .06, 1.43 - i * .015, RZ - .16 + i * .36); const c = add(new THREE.CylinderGeometry(r, r * .92, .07, 44), copper, .04, 0, 0, p); c.rotation.z = Math.PI / 2; const h = box(.012, .2, .025, iron, .03, r + .08, 0, p); h.rotation.x = 0; }); // large, medium, small
    for (let i = 0; i < 7; i++) turned([[0, 0], [.036, 0], [.038, .08], [.03, .1], [.034, .105], [.034, .125], [0, .13]], [china, std(0x4c7a86, .25), std(0xb8873c, .3)][i % 3], -X + .11, 1.735, RZ - .48 + i * .2); }
  // steam
  const steam = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: 2, uniforms: {t: time, k: {value: 1}}, vertexShader: 'varying vec2 u; void main(){u=uv; vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.); c.x+=position.x; gl_Position=projectionMatrix*c;}',
    fragmentShader: `varying vec2 u; uniform float t,k; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float y=u.y,w=(u.x-.5)+.16*y*(n(vec2(y*3.-t*.7,2.))-.5)*2.; float d=n(vec2(w*9.,y*5.-t*1.1))*.6+n(vec2(w*20.,y*11.-t*1.9))*.4; float a=smoothstep(.05+.3*y,0.,abs(w))*smoothstep(0.,.06,y)*pow(1.-y,1.4)*smoothstep(.2,.75,d); gl_FragColor=vec4(vec3(1.,.9,.74)*.75,a*k*.75);}`});
  { const m = add(new THREE.PlaneGeometry(.75, .95, 1, 1), steam, 0, 0, 0); m.geometry.translate(0, .475, 0); m.position.set(kettle.position.x + .17, 1.13, kettle.position.z - .14); m.castShadow = m.receiveShadow = false; m.renderOrder = 3; }

  // ----- dresser with plates
  const plateArt = srgb(canvas(256, 256, (g) => { g.fillStyle = '#efe9d8'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = '#2d5f84'; for (const [r, l] of [[120, 6], [84, 3]]) { g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.ellipse(102, 0, 6, 11, 0, 0, TAU); g.fill(); } for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.ellipse(26, 0, 20, 7, 0, 0, TAU); g.fill(); } }));
  const dish = (r, to, x, y, z) => { const g = group(x, y, z, to); turned([[0, .004], [r * .6, .004], [r, .022], [r, .028], [r * .62, .011], [0, .011]], china, 0, 0, 0, g); const f = add(new THREE.CircleGeometry(r * .985, 50), new THREE.MeshStandardMaterial({map: plateArt, roughness: .25}), 0, .0125, 0, g); f.rotation.x = -Math.PI / 2; const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.hypot(p.getX(i), p.getY(i)); if (q > r * .62) p.setZ(i, .016); } return g; };
  { const g = group(X - .23, 0, -1.05); blob(add, 1, 1.9, X - .3, .006, -1.05); box(.44, .86, 1.4, dark, 0, .45, 0, g); box(.5, .04, 1.48, oak, -.01, .9, 0, g); for (const z of [-.35, .35]) { box(.02, .5, .62, oak, -.225, .36, z, g); box(.02, .14, .62, oak, -.225, .73, z, g); add(new THREE.SphereGeometry(.018, 16, 12), brass, -.247, .73, z, g); add(new THREE.SphereGeometry(.018, 16, 12), brass, -.247, .4, z * .3, g); }
    box(.02, 1.2, 1.4, dark, .2, 1.52, 0, g); for (const z of [-.7, .7]) box(.24, 1.2, .03, oak, .1, 1.52, z, g); for (const y of [1.28, 1.68]) { box(.22, .025, 1.4, oak, .1, y, 0, g); box(.015, .025, 1.36, oak, 0, y + .07, 0, g); } box(.3, .05, 1.5, oak, .07, 2.13, 0, g);
    [[.92, .15, [-.48, -.14, .2]], [1.293, .15, [-.5, -.17, .16, .49]], [1.693, .13, [-.5, -.17, .16, .49]]].forEach(([y, r, zs]) => zs.forEach(z => { const p = dish(r, g, .12, y + r * .97, z); p.rotation.z = Math.PI / 2 - .2; })); turned([[0, 0], [.07, 0], [.11, .08], [.1, .15], [.06, .19], [.065, .22], [.055, .22], [.05, .19], [0, .18]], std(0x4c7a86, .2), .02, .92, .52, g); }

  // ----- clock
  const hands = []; { const g = group(1.78, 1.95, -Z + .03); add(new THREE.CylinderGeometry(.17, .17, .05, 60), dark, 0, 0, 0, g).rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(.165, .014, 10, 60), brass, 0, 0, .028, g);
    const face = srgb(canvas(256, 256, g => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#2a1a10'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.fillRect(-3, -116, 6, i % 3 ? 14 : 26); g.restore(); } })); add(new THREE.CircleGeometry(.155, 50), new THREE.MeshStandardMaterial({map: face, roughness: .5}), 0, 0, .03, g);
    for (const [w, l, z] of [[.011, .085, .034], [.007, .125, .037], [.003, .135, .04]]) { const h = group(0, 0, z, g); box(w, l, .002, iron, 0, l / 2 - .015, 0, h); hands.push(h); } }

  // ----- table, cloth, two chairs
  const TABLE = V(0, 0, -.1), table = hot.table = group(TABLE.x, 0, TABLE.z); blob(add, 2, 2, TABLE.x, .006, TABLE.z, .8);
  { turned([[0, 0], [.3, .02], [.3, .05], [.1, .1], [.06, .2], [.085, .4], [.05, .6], [.12, .72], [0, .72]], dark, 0, 0, 0, table); add(new THREE.CylinderGeometry(.655, .655, .03, 70), oak, 0, .728, 0, table);
    const art = srgb(canvas(1024, 1024, (g, w) => { g.fillStyle = '#e9e0c8'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); const band = (r, l, c) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }; band(395, 7, '#3d6f7d'); band(378, 2.5, '#3d6f7d'); band(486, 16, '#3d6f7d');
      for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * TAU); g.fillStyle = '#a23c2b'; for (const [x, y, r] of [[432, 0, 11], [448, 15, 7], [418, 16, 4]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = '#6c8560'; g.beginPath(); g.ellipse(432, -24, 6, 15, .5, 0, TAU); g.fill(); g.restore(); } }, (u, v) => .86 + .16 * noise(u * 260, v * 260) + .1 * fbm(u * 6, v * 6)));
    const g = new THREE.BufferGeometry(), P = [], U = [], I = [], N = 180, M = 26; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, s = j / M, k = Math.max(0, s - .7) / .3, r = k ? .69 + (.02 + .028 * Math.sin(a * 13) + .012 * Math.sin(a * 5 + 1)) * k : s / .7 * .69, y = .757 - (k ? .012 + .21 * k : .012 * Math.max(0, (s - .66) / .04)); P.push(Math.cos(a) * r, y, Math.sin(a) * r); U.push(.5 + Math.cos(a) * s * .5, .5 + Math.sin(a) * s * .5); if (j < M && i < N) { const q = j * (N + 1) + i; I.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); add(g, new THREE.MeshStandardMaterial({map: art, side: 2, roughness: .95}), 0, 0, 0, table);
    const bis = group(0, .76, -.33, table); dish(.1, bis, 0, 0, 0); for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(.031, .031, .011, 26), std(0xb87a3a, .9), Math.cos(i * 2.1) * .04, .02 + i * .004, Math.sin(i * 2.1) * .04, bis); }
  const sitter = (x, z, ry) => { const g = group(x, 0, z); g.rotation.y = ry; blob(add, .7, .7, x, .007, z, .8); turned([[0, .43], [.2, .43], [.215, .445], [.2, .465], [0, .455]], oak, 0, 0, 0, g); add(cushion(.36, .05, .36, .024), std(0xa23c2b, 1), 0, .478, 0, g);
    for (const [a, b] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) tube([[a * .85, .44, b * .85], [a * 1.15, 0, b * 1.15]], .017, oak, g); for (const y of [.2]) for (const s of [-1, 1]) { tube([[s * .15, y, -.15], [s * .15, y, .15]], .01, oak, g); }
    tube([[-.18, .45, .17], [-.2, .75, .22], [-.13, .96, .25], [0, 1.0, .26], [.13, .96, .25], [.2, .75, .22], [.18, .45, .17]], .016, oak, g); for (const s of [-.09, -.03, .03, .09]) tube([[s, .45, .18], [s * 1.2, .72, .222], [s * 1.1, .975, .255]], .008, oak, g); };
  sitter(-.98, -.12, -Math.PI / 2 + .12); sitter(.98, -.05, Math.PI / 2 - .2);
  // the missing chair, seen only in the photograph
  const ghost = armchair(add, {leather, wood, brass}); ghost.position.set(0, 0, 1.08); ghost.visible = false;

  // ----- the three places
  const blue = std(0x2d5f84, .25), glass = new THREE.MeshPhysicalMaterial({color: 0x9c2f22, roughness: .08, clearcoat: 1, side: 2});
  const make = [
    g => { turned([[0, .006], [.045, .004], [.085, .018], [.085, .022], [.045, .01], [0, .01]], china, 0, 0, 0, g); turned([[0, .014], [.026, .014], [.03, .022], [.052, .05], [.06, .078], [.057, .078], [.047, .05], [0, .03]], china, 0, 0, 0, g); add(new THREE.TorusGeometry(.0595, .0022, 8, 50), blue, 0, .077, 0, g).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(.053, 40), std(0x5a2c10, .1), 0, .066, 0, g).rotation.x = -Math.PI / 2; const h = add(new THREE.TorusGeometry(.02, .0045, 8, 24), china, .064, .05, 0, g); h.scale.y = 1.15; },
    g => { turned([[0, 0], [.05, 0], [.068, .04], [.066, .09], [.044, .15], [.044, .175], [.054, .2], [.05, .2], [.04, .175], [.04, .15], [0, .1]], china, 0, 0, 0, g); for (const y of [.052, .064]) add(new THREE.TorusGeometry(.069, .003, 8, 50), blue, 0, y, 0, g).rotation.x = Math.PI / 2; tube([[.048, .175, 0], [.1, .165, 0], [.105, .1, 0], [.064, .06, 0]], .0075, china, g); const l = add(new THREE.ConeGeometry(.02, .035, 14), china, -.052, .19, 0, g); l.rotation.z = 1.9; },
    g => { turned([[0, 0], [.036, 0], [.038, .006], [.012, .02], [.012, .036], [.033, .05], [.037, .078], [.034, .078], [0, .055]], china, 0, 0, 0, g); add(new THREE.TorusGeometry(.0365, .0028, 8, 40), blue, 0, .076, 0, g).rotation.x = Math.PI / 2; const e = add(new THREE.SphereGeometry(.0325, 30, 24), std(0xd9a57c, .6), 0, .087, 0, g); e.scale.y = 1.35; },
    g => { turned([[0, 0], [.045, 0], [.046, .005], [.01, .014], [.007, .06], [.01, .1], [.036, .115], [.052, .15], [.05, .205], [.047, .205], [.048, .15], [.033, .12], [0, .108]], glass, 0, 0, 0, g); add(new THREE.SphereGeometry(.014, 18, 14), glass, 0, .06, 0, g); },
    g => { turned([[0, 0], [.04, 0], [.042, .01], [.085, .035], [.102, .066], [.098, .066], [.08, .037], [0, .018]], china, 0, 0, 0, g); add(new THREE.TorusGeometry(.1, .0028, 8, 60), blue, 0, .066, 0, g).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(.087, 44), std(0xa8652a, .3), 0, .048, 0, g).rotation.x = -Math.PI / 2; },
  ];
  const places = PLACES.map(([x, z], i) => { const g = group(x, .762, z, table); dish(.155, g, 0, 0, 0); const out = Math.atan2(x, z);
    const kit = group(0, 0, 0, g); kit.rotation.y = out; const steel = std(0xc8c4b8, .25, {metalness: 1}); box(.012, .003, .17, steel, .195, .004, 0, kit); const bowl = add(new THREE.SphereGeometry(.019, 18, 12), steel, .195, .006, -.09, kit); bowl.scale.set(1, .25, 1.4);
    const sets = make.map(f => { const v = group(0, .013, 0, g); v.scale.setScalar(1.12); v.rotation.y = out - .5; f(v); return v; }); const hit = add(new THREE.CylinderGeometry(.17, .17, .24, 16), new THREE.MeshBasicMaterial(), 0, .11, 0, g); hit.visible = false; hot['place' + i] = hit; return {g, sets, pop: 0}; });
  const lay = set => places.forEach((p, i) => p.sets.forEach((v, k) => v.visible = k === set[i]));

  // ----- back door, on its hinges, with weather behind it
  const door = group(X + .04, 0, DOOR.z - DOOR.w / 2);
  { const m = hot.doorway = box(.02, DOOR.h, DOOR.w, new THREE.MeshBasicMaterial(), X, DOOR.h / 2, DOOR.z); m.visible = false; m.userData.opening = true; } // the opening, whether or not the door is in it
  { const paint = std(0x2f5560, .42), w = DOOR.w; box(.05, DOOR.h, w, paint, 0, DOOR.h / 2, w / 2, door); for (const [y, h] of [[.5, .66], [1.4, .84]]) for (const z of [.25, .61]) { box(.012, h, .27, std(0x274852, .45), -.028, y, z, door); box(.012, h - .07, .2, paint, -.034, y, z, door); }
    add(new THREE.SphereGeometry(.032, 24, 16), brass, -.075, 1.0, w - .075, door); const k = add(new THREE.CylinderGeometry(.012, .012, .05, 14), brass, -.045, 1.0, w - .075, door); k.rotation.z = Math.PI / 2;
    for (const [a, b, y, z] of [[.1, DOOR.h + .1, DOOR.h / 2, DOOR.z - w / 2 - .05], [.1, DOOR.h + .1, DOOR.h / 2, DOOR.z + w / 2 + .05], [w + .2, .1, DOOR.h + .05, DOOR.z]]) box(.05, b, a, white, X - .02, y, z); box(.3, .02, w, oak, X + .06, .005, DOOR.z); }
  const rain = new THREE.ShaderMaterial({uniforms: {t: time, k: {value: 0}}, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u; uniform float t,k; float h(float p){return fract(sin(p*127.1)*43758.5);} void main(){vec3 c=mix(vec3(.03,.09,.14),vec3(.2,.42,.52),smoothstep(.1,.9,u.y)); for(int i=0;i<4;i++){float s=130.+float(i)*95.,x=u.x*s+u.y*5.,a=h(floor(x)+float(i)*31.),y=fract(u.y*(1.3+a)+t*(1.9+a*1.4)+a*9.); c+=vec3(.5,.75,.85)*smoothstep(.5,.1,abs(fract(x)-.5))*smoothstep(.62,1.,y)*smoothstep(1.,.97,y)*(.34-.06*float(i))*step(.5,a);} gl_FragColor=vec4(c*k,1.);}`});
  { const p = add(new THREE.PlaneGeometry(3, 2.6), rain, X + 1.5, 1.2, DOOR.z + .2); p.rotation.y = -Math.PI / 2; p.castShadow = false; box(1.5, .02, 3, std(0x141c20, .15), X + .9, -.01, DOOR.z); }
  const cold = new THREE.PointLight(0x7cc4e0, 0, 6, 1.4); cold.position.set(X + 1.15, 1.9, DOOR.z + .25); cold.castShadow = true; cold.shadow.mapSize.set(512, 512); cold.shadow.bias = -.004; cold.shadow.radius = 6; scene.add(cold);

  // ----- lamp and light
  { const g = group(0, 0, TABLE.z); add(new THREE.CylinderGeometry(.006, .006, .62, 8), iron, 0, H - .31, 0, g); turned([[.03, .17], [.05, .15], [.09, .1], [.2, .02], [.21, 0], [.2, 0], [.085, .09], [.03, .13]], new THREE.MeshPhysicalMaterial({color: 0x2f5b50, roughness: .2, clearcoat: .8, side: 2}), 0, H - .8, 0, g); add(new THREE.SphereGeometry(.04, 20, 16), new THREE.MeshStandardMaterial({color: 0x332010, emissive: 0xffc070, emissiveIntensity: 5}), 0, H - .74, 0, g).castShadow = false; const l = new THREE.PointLight(0xffb566, 3.4, 5, 1.7); l.position.set(0, H - .85, TABLE.z); scene.add(l); }
  const suns = [sunlight(scene, DIRS[0], STARS[0].color, 6.5, V(0, 1.4, 0), 3.8, 2048), sunlight(scene, DIRS[1], STARS[1].color, 2.4, V(0, 1.4, 0), 3.8, 1024)];
  scene.add(new THREE.HemisphereLight(0xd8c8a0, 0x6a4a2c, .55)); const bounce = new THREE.PointLight(0xffb878, 2.4, 6, 1.6); bounce.position.set(.2, 1.3, 1.9); scene.add(bounce); const fire = new THREE.PointLight(0xff6a28, .9, 2.2, 1.8); fire.position.set(RX + .5, 1.0, RZ + .2); scene.add(fire);
  const pulse = addSky(scene, DIRS); dust(scene, 160, V(-1.6, .2, -2.4), V(1.8, 2.4, 2.4), OPEN, DIRS[0]);

  // ----- the photograph: this room, once
  const FRAME = {x: X - .025, y: 1.58, z: .22, w: .58, h: .46}, frame = group(FRAME.x, FRAME.y, FRAME.z); frame.rotation.y = -Math.PI / 2; hot.photo = frame;
  const FROM = {at: [-.1, 1.72, -1.62], look: [0, .72, .22]};
  { frame.visible = hole.visible = near.visible = false; nearWhole.visible = ghost.visible = true; lay(ANSWER); steam.uniforms.k.value = 0; const old = suns.map(l => l.intensity); suns[0].intensity = 4; const fill = new THREE.PointLight(0xffffff, 3, 6, 1.4); fill.position.set(-.3, 2, -1.7); scene.add(fill);
    const shot = game.snapshot(scene, {...FROM, fov: 54}, 1280, 1015); scene.remove(fill); suns.forEach((l, i) => l.intensity = old[i]); steam.uniforms.k.value = 1; frame.visible = hole.visible = near.visible = true; nearWhole.visible = ghost.visible = false; lay(S.set);
    const w = FRAME.w, h = FRAME.h; for (const [a, b, x, y] of [[w + .1, .05, 0, h / 2 + .025], [w + .1, .05, 0, -h / 2 - .025], [.05, h, w / 2 + .025, 0], [.05, h, -w / 2 - .025, 0]]) { box(a, b, .035, dark, x, y, .005, frame); }
    box(w, h, .005, std(0xe4d8ba, .9), 0, 0, 0, frame); const m = new THREE.ShaderMaterial({uniforms: {a: {value: shot}}, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u; uniform sampler2D a; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){float l=dot(texture2D(a,u).rgb,vec3(.25,.6,.15)); l=pow(l/(l+.55),1.15)*1.25; vec2 c=u-.5; l*=1.-dot(c,c)*.75; l+=(h(floor(u*vec2(640.,508.)))-.5)*.035; gl_FragColor=vec4(mix(vec3(.028,.014,.007),vec3(.86,.66,.42),clamp(l,0.,1.))*.72,1.);}`});
    const p = add(new THREE.PlaneGeometry(w - .06, h - .06), m, 0, 0, .004, frame); p.castShadow = false; }

  // ----- playing it
  let swing = S.open ? 1 : 0, second = -1, simmer, whistle, wet;
  function serve(i) { if (S.open) return; S.set[i] = (S.set[i] + 1) % VESSELS.length; lay(S.set); places[i].pop = 1; tone([1480, 990, 1760, 2090, 1180][S.set[i]], .07, .5); hiss(.12, .04, 3800, 4);
    if (S.set.every((v, k) => v === ANSWER[k])) { S.open = true; game.say('The kettle stops. In the quiet, the back door comes off its latch.'); hush(); setTimeout(() => { hiss(.5, .08, 1500, 3); tone(190, .12, .16, 'triangle', 120); }, 1500); } }
  const hush = () => { simmer?.fade(0, .8); whistle?.fade(0, .5); wet?.fade(.16, 5); };
  const tryDoor = () => { if (S.open) return; tone(120, .2, .2, 'triangle', 80); hiss(.3, .07, 900); game.say('Latched. The kettle seems to disapprove.'); };

  // Hints that sound the same from anywhere in the room.
  const shutter = toward => ({line: `A camera shutter clicks, off to your ${toward}.`, toward});
  const rattling = toward => ({line: 'China rattles faintly on the table.', toward});
  const rainy = toward => ({line: `You hear rain, off to your ${toward}.`, toward});

  return {scene, hot, places, exposure: .82,
    shafts: {open: OPEN, start: -Z, end: Z, lights: [{dir: DIRS[0], tint: [.3, .22, .13]}, {dir: DIRS[1], tint: [.14, .06, .03]}]},
    names: {beyond: 'hatch', doorway: 'back door', photo: 'photograph', place0: 'left place', place1: 'right place', place2: 'near place'},
    // Turning left goes entry, range, behind, wall and back to entry.
    views: {
      entry: {at: [-.62, 1.55, 2.3], look: [.12, 1.17, -2.8], fov: 74, line: () => S.open ? 'It is very quiet without the kettle.' : 'A kitchen. The table is laid for three, but there are only two chairs.', edges: {left: 'range', right: 'wall'}, tap: {table: 'table', range: 'range'},
        hint: () => S.open ? rainy('right') : S.looked ? rattling('table') : shutter('right')},
      table: {at: [0, 1.62, 1.12], look: [0, .72, -.12], tall: 52, wide: 56, line: 'You are standing in the gap where the third chair should be.', edges: {left: 'range', right: 'wall', up: 'entry', down: 'entry'}, tap: {place0: () => serve(0), place1: () => serve(1), place2: () => serve(2)},
        hint: n => S.open ? rainy('right') : !S.looked ? shutter('right') : n ? {line: 'Something on the table rings, as if struck. It does not belong there.', toward: 'place' + S.set.findIndex((v, i) => v !== ANSWER[i])} : {line: 'Whoever held the camera stood across the table from you. Their left was your right.'}},
      wall:  {at: [-1.15, 1.5, .5], look: [2.6, 1.22, .32], fov: 74, line: () => S.open ? 'The back door stands open a little. It is raining out there.' : 'A dresser, a photograph, and a back door on the latch.', edges: {left: 'entry', right: 'behind'}, tap: {photo: 'photo', table: 'table', doorway: () => S.open ? game.go('rain') : tryDoor()},
        hint: () => S.open ? {line: 'The rain is louder through the gap.', toward: 'doorway'} : S.looked ? rattling('table') : {line: 'A shutter clicks, inside the picture frame.', toward: 'photo'}},
      photo: {at: [1.72, 1.6, .22], look: [2.6, 1.58, .22], tall: 38, wide: 42, sway: .03, line: 'The same kitchen, long ago. Whoever took it was standing with their back to the window.', edges: {left: 'wall', right: 'wall', down: 'wall'},
        hint: n => S.open ? {line: 'Rain, close by.', toward: 'down'} : n ? {line: 'China rattles behind you.', toward: 'down'} : {line: 'Three places, laid for three different people. Someone has muddled them since.'}},
      range: {at: [-.75, 1.5, .55], look: [-2.6, 1.12, -.62], fov: 62, line: () => S.open ? 'The kettle is still. It is still warm, too.' : 'The kettle has been boiling for a very long time.', edges: {left: 'behind', right: 'entry'},
        hint: () => S.open ? rainy('right') : S.looked ? rattling('right') : {line: 'The kettle only knows one word. Behind you, a shutter clicks.', toward: 'right'}},
      // Stand where the photographer stood. The hatch is behind the table now.
      behind: {at: FROM.at, look: [0, 1.0, 1.4], fov: 74, line: 'The hatch you came through. The wallpaper has grown right up to it.', edges: {left: 'wall', right: 'range'}, tap: {beyond: 'back', table: 'table'},
        hint: () => S.open ? rainy('left') : S.looked ? rattling('table') : shutter('left')},
      // Loose end: what is out there belongs to whoever takes turn 4.
      rain:  {at: [1.05, 1.5, 1.0], look: [2.75, 1.28, 1.62], fov: 58, line: 'Rain, on a station with no weather. What is out there belongs to the next dreamer.', edges: {left: 'wall', right: 'wall', down: 'wall'}, hint: {line: 'Nobody has dreamed past the rain yet. The kitchen is warm behind you.', toward: 'down'}},
    },
    peeks: [{mesh: beyond, to: 'back', gain: .8}],
    update(dt, t, view) {
      if (view === 'photo') S.looked = true;
      const b = STARS.map((_, i) => beat(i, t)); b.forEach(([v], i) => pulse.value[i] = v * .7); suns.forEach((l, i) => l.intensity = l.userData.base * (.95 + .12 * b[i][0])); this.shafts.gain = [.95 + .15 * b[0][0], .95 + .15 * b[1][0]];
      places.forEach((p, i) => { p.pop = Math.max(0, p.pop - dt * 4); const v = p.sets[S.set[i]]; v.scale.setScalar(1.12 * (1 - .25 * p.pop * p.pop)); v.position.y = .013 + .03 * Math.sin(p.pop * Math.PI); });
      if (S.open && swing < 1) swing = Math.min(1, swing + dt / 4.5); const e = Math.max(0, swing * 1.35 - .35), s = e * e * (3 - 2 * e); door.rotation.y = s * .95; cold.intensity = 6 * s; rain.uniforms.k.value = s;
      steam.uniforms.k.value += ((S.open ? 0 : 1) - steam.uniforms.k.value) * Math.min(1, dt * .8);
      const sec = Math.floor(t); if (sec !== second) { second = sec; if (view && !S.open) hiss(.05, .025, sec % 2 ? 2300 : 1900, 6); } const c = S.open ? 0 : sec; hands[0].rotation.z = -2.2; hands[1].rotation.z = -.9; hands[2].rotation.z = -(c % 60) / 60 * TAU; // the clock stops with the kettle
      fire.intensity = .9 + .15 * Math.sin(t * 7) * Math.sin(t * 3.1);
    },
    ambience(bed) { bed.drone(73.6, .07, .04); bed.drone(110.3, .04, .06); bed.drone(165, .012, .09); simmer = bed.hiss(.1, 900, 'bandpass', .8); whistle = bed.drone(1244, .007, .35); wet = bed.hiss(0, 2600, 'bandpass', .5); if (S.open) hush(); },
  };
}
