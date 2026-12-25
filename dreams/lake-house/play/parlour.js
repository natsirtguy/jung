// A small room with a piano that can be played.
import * as THREE from 'three';
import {adder, canvas, srgb, tile, cushion, fbm, lightbox, V} from './kit.js';
import {house} from './theme.js';
import {letter} from './pages.js';
import {opera} from './opera.js';
import {strike, waltz, BAR3} from './waltz.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
const LOW = 48, COUNT = 37, KEY = .04, sharp = n => [1, 3, 6, 8, 10].includes(n % 12);

export function parlour(game, hot, state) {
  const set = new THREE.Group();
  const scene = new THREE.Scene(), add = adder(scene), M = house(), std = (color, roughness = .8, more) => new THREE.MeshStandardMaterial({color, roughness, ...more}), flat = o => { o.castShadow = o.receiveShadow = false; return o; }, ghost = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false, transparent: true, side: 2});
  const wp = tile(srgb(canvas(256, 256, (g, w) => { g.fillStyle = '#54344a'; g.fillRect(0, 0, w, w); g.fillStyle = '#5f3d54'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 32, w); g.fillStyle = '#b48d5a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(i * 64 + 16, j * 64 + 20 + (i % 2) * 32, 4, 9, 0, 0, 7); g.fill(); } }, (u, v) => .8 + .3 * fbm(u * 6, v * 6))), 5, 4);
  scene.add(set); add(box(6, 4.6, .1), std(0xffffff, .95, {map: wp}), 0, 2.3, -.72, set); add(box(6, .16, .05), M.white, 0, .08, -.65, set); const planks = tile(M.dark.map.clone(), 2, 3), fl = add(new THREE.PlaneGeometry(12, 6), std(0xffffff, .45, {map: planks}), 0, 0, 1); fl.rotation.x = -Math.PI / 2; for (const s of [-1, 1]) { const w = add(box(6, 4.6, .1), std(0xffffff, .95, {map: wp}), s * 2.4, 2.3, 2, set); w.rotation.y = Math.PI / 2; }
  const rug = add(cyl(1.15, 1.15, .012, 64), std(0x6d2523, 1), 0, .006, 1.1); rug.scale.z = .8;
  // the case
  const P = new THREE.Group(); scene.add(P); const wood = new THREE.MeshPhysicalMaterial({map: M.dark.map, color: 0xd8a888, roughness: .3, clearcoat: .6, clearcoatRoughness: .2}); add(box(1.16, .72, .3), wood, 0, .36, -.42, P); add(box(1.16, .5, .28), wood, 0, 1.0, -.46, P); add(box(1.24, .035, .4), wood, 0, 1.265, -.42, P); add(box(1.12, .05, .3), wood, 0, .70, -.12, P); for (const s of [-1, 1]) { add(box(.075, .16, .36), wood, s * .49, .77, -.13, P); add(box(.07, .68, .07), wood, s * .49, .34, .0, P); add(cyl(.012, .012, .1), M.brass, s * .43, 1.1, -.29, P).rotation.x = Math.PI / 2; add(cyl(.018, .018, .13), std(0xf0e6cc, .6), s * .43, 1.18, -.25, P); const fl = flat(add(new THREE.SphereGeometry(.013, 12, 10), new THREE.MeshBasicMaterial({color: new THREE.Color(5, 3, 1.1)}), s * .43, 1.265, -.25, P)); fl.scale.y = 1.8; } for (const x of [-.06, .06]) add(box(.05, .012, .12), M.brass, x, .06, -.24, P);
  add(box(.92, .025, .03), wood, 0, .742, .012, P); add(box(.91, .05, .015), std(0x6d1f22, 1), 0, .79, -.222, P); add(box(.42, .02, .07), wood, 0, .845, -.27, P); hot.piano = flat(add(box(1.2, .62, .5), ghost, 0, .55, .02, P));
  const keys = {}, ivory = std(0xf1ead8, .25), ebony = std(0x121110, .3); let white = 0; for (let n = LOW; n < LOW + COUNT; n++) { const g = hot['n' + n] = new THREE.Group(), b = sharp(n), x = ((b ? white - .5 : white) - 10.5) * KEY; g.position.set(x, .76, -.225); P.add(g); if (b) { add(box(.022, .03, .125), ebony, 0, .012, .0625, g); const h = flat(add(box(.031, .034, .13), ghost, 0, .012, .065, g)); h.userData.pad = true; } else { add(box(KEY - .0016, .022, .228), ivory, 0, -.011, .114, g); white++; } keys['n' + n] = {g, down: 0}; }
  const maps = {}, sheet = flat(add(new THREE.PlaneGeometry(.27, .27), std(0xffffff, .9), 0, .99, -.277, P)); sheet.rotation.x = -.1; sheet.receiveShadow = true; hot.letter = sheet;
  // on top, and in front
  const lamp = new THREE.Group(); lamp.position.set(.4, 1.28, -.42); P.add(lamp); add(cyl(.05, .07, .02), M.brass, 0, .01, 0, lamp); add(cyl(.01, .01, .2), M.brass, 0, .11, 0, lamp); flat(add(new THREE.CylinderGeometry(.07, .12, .14, 32, 1, true), new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.0, .42), side: 2}), 0, .26, 0, lamp)); const vase = add(new THREE.LatheGeometry([[0, 0], [.045, 0], [.06, .05], [.03, .12], [.04, .15]].map(p => new THREE.Vector2(...p)), 24), std(0x2f5a63, .3, {side: 2}), -.4, 1.283, -.42, P); for (let i = 0; i < 7; i++) { const s = add(cyl(.002, .002, .2, 5), std(0x3f5a35), -.4 + .02 * Math.sin(i * 2.4), 1.5, -.42 + .02 * Math.cos(i * 2.4), P); s.rotation.set(.25 * Math.cos(i * 2.4), 0, -.3 * Math.sin(i * 2.4)); add(new THREE.SphereGeometry(.02, 10, 8), std([0xd9b04a, 0xe8e0cc, 0xb8543a][i % 3], .9), -.4 + .075 * Math.sin(i * 2.4), 1.595 - .01 * (i % 3), -.42 + .06 * Math.cos(i * 2.4), P); }
  const frame = add(box(.62, .46, .03), M.oak, 0, 2.0, -.65, set); const pic = flat(add(new THREE.PlaneGeometry(.54, .38), new THREE.MeshStandardMaterial({roughness: .8, map: srgb(canvas(384, 270, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#b9c7c9'); q.addColorStop(.5, '#d9d3bd'); q.addColorStop(.52, '#7f979c'); q.addColorStop(1, '#4f686e'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#5c6b5a'; g.beginPath(); g.moveTo(0, 138); for (let x = 0; x <= w; x += 6) g.lineTo(x, 118 - 26 * fbm(x * .02, 3)); g.lineTo(w, 138); g.fill(); g.strokeStyle = '#efe9d6'; g.lineWidth = 3; g.setLineDash([7, 6]); g.strokeRect(210, 92, 46, 34); g.beginPath(); g.moveTo(204, 94); g.lineTo(233, 70); g.lineTo(262, 94); g.stroke(); }))}), 0, 2.0, -.633, set));
  const bench = new THREE.Group(); bench.position.set(.62, 0, .95); bench.rotation.y = -.5; scene.add(bench); add(cushion(.56, .08, .32, .035), std(0x35596b, 1), 0, .5, 0, bench); for (const [x, z] of [[-.24, -.12], [.24, -.12], [-.24, .12], [.24, .12]]) add(cyl(.016, .012, .46), M.dark, x, .23, z, bench);
  lightbox(scene, game.renderer, 0x120c0c, [[0xffc27a, 5, 2, 1.4, 1.5, 3, 1], [0xffe6c8, 2, 4, 2, 0, 3, 5]], .5); scene.add(new THREE.HemisphereLight(0xffdcb8, 0x3a2430, .55));
  const a = new THREE.PointLight(0xffb769, 3.2, 7, 1.5); a.position.set(.45, 1.75, -.05); scene.add(a); const b = new THREE.PointLight(0xffd9a8, 9, 9, 1.5); b.position.set(-.9, 2.3, 1.6); b.castShadow = true; b.shadow.mapSize.set(1024, 1024); b.shadow.bias = -.001; b.shadow.normalBias = .01; b.shadow.radius = 4; b.shadow.camera.near = .1; scene.add(b);
  // ---------- what the room turns out to be ----------
  const hall = opera(scene, game, set), small = {at: [0, 1.5, 2.3], look: [0, .98, -.2]}, great = {at: [0, 1.35, 3.5], look: [0, 2.5, -.6]}, cam = {at: [...small.at], look: [...small.look]}; let now = -1, tune = 0, bar = 0;
  const span = {low: [48, 60], keys: [60, 72], high: [72, 84]};
  return {scene, cam, exposure: 1.05, through: {at: [0, 1.5, 3.4], look: [0, 1.45, -.5], fov: 50},
    range: k => Array.from({length: 13}, (_, i) => 'n' + (span[k][0] + i)),
    play(k) { keys[k].down = 1; strike(game.sound, +k.slice(1)); },
    update(dt, t, view) {
      if (view === 'piano' && !state.grand) { state.grand = true; now = 0; tune = 8.6; bar = 0; } else if (state.grand && now < 0) now = 99; else if (!state.grand) now = -1;
      if (now >= 0) now += view ? dt : 0; const k_ = hall.show(now, t, !!view && dt > 0, view); for (const p of ['at', 'look']) for (const i of [0, 1, 2]) cam[p][i] = small[p][i] + (great[p][i] - small[p][i]) * k_;
      // the orchestra leaves the tune alone while somebody else is at the keys
      if (view && dt && now >= 0 && (tune -= dt) <= 0) { waltz(game.sound, bar++, view === 'piano' ? 1 : .5, view === 'piano'); tune += BAR3; }
      const k = state.home ? 'both' : 'one'; if (sheet.userData.k !== k) { sheet.userData.k = k; sheet.material.map = maps[k] ??= letter(k === 'both'); sheet.material.needsUpdate = true; } for (const n in keys) { const q = keys[n]; q.down = Math.max(0, q.down - dt * 2.6); q.g.rotation.x = .045 * Math.min(1, q.down * 2); } }};
}
