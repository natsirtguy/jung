// The ship under repair: a saucer, a neck, a long hull and two engines held out on pylons. The bow is towards -z.
import * as THREE from 'three';
import {adder, canvas, srgb, tile, fbm, noise, TAU, V} from './kit.js';
import {print} from './theme.js';
import {parts, plate} from './gears.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n);
const top = {bow: .84, neck: .02, hull: -.86, port: 1.86, starboard: 1.86}; // height of each marked plate

export function ship(scene, M) {
  const add = adder(scene), berth = new THREE.Group(); scene.add(berth); berth.position.set(0, -2.2, -28); berth.rotation.x = .68;
  const S = new THREE.Group(); berth.add(S); const g = {}; for (const p of parts) S.add(g[p.key] = new THREE.Group());
  const std = (color, roughness = .5, more) => new THREE.MeshStandardMaterial({color, roughness, ...more});
  const seams = (nx, ny, base = '#cfd3d0') => srgb(canvas(1024, 1024, (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = noise(i * 3.7 + 1, j * 5.3 + 2); c.fillStyle = `rgba(${k > .5 ? '255,255,255' : '60,80,90'},${Math.abs(k - .5) * .5})`; c.fillRect(i * w / nx, j * w / ny, w / nx, w / ny); } c.strokeStyle = '#5d6a6e'; c.lineWidth = 2; for (let i = 0; i <= nx; i++) { c.beginPath(); c.moveTo(i * w / nx, 0); c.lineTo(i * w / nx, w); c.stroke(); } for (let j = 0; j <= ny; j++) { c.beginPath(); c.moveTo(0, j * w / ny); c.lineTo(w, j * w / ny); c.stroke(); } }, (u, v) => .78 + .36 * fbm(u * 8, v * 8)));
  const skin = (nx, ny) => std(0xffffff, .48, {map: seams(nx, ny), metalness: .15, side: 2}), grey = std(0x6d787b, .5, {metalness: .4});
  const lathe = (pts, m, to, n = 96) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), m, 0, 0, 0, to);
  const lights = [], glow = (color, k) => { const m = new THREE.MeshBasicMaterial({color: 0x111111}); lights.push([m, new THREE.Color(color).multiplyScalar(k)]); return m; };

  // saucer
  const disc = new THREE.Group(); disc.position.z = -7; g.bow.add(disc);
  const name = seams(32, 3); { const c = name.image, q = c.getContext('2d'); q.fillStyle = '#26353d'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.save(); q.translate(512, 420); q.scale(-.42, 2.2); q.font = `bold 118px ${print}`; q.letterSpacing = '16px'; q.fillText('HOMEWARD', 0, 0); q.restore(); q.fillStyle = '#a3341f'; q.fillRect(0, 70, 1024, 26); name.needsUpdate = true; }
  lathe([[1.5, .5], [3.7, .22]], std(0xffffff, .48, {map: name, metalness: .15, side: 2}), disc); lathe([[0, .72], [1.2, .7], [1.5, .5]], skin(12, 2), disc); lathe([[3.7, .22], [3.95, .1], [4, 0], [3.92, -.14], [3, -.34], [1.1, -.62], [.9, -.95], [0, -1.05]], skin(32, 6), disc);
  // neck
  const side = new THREE.Shape(); side.moveTo(4.6, -.3); side.lineTo(.8, -.3); side.lineTo(-.6, -1.4); side.lineTo(2.4, -1.6); side.closePath(); const neck = add(new THREE.ExtrudeGeometry(side, {depth: .8, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2}), std(0xc3c8c5, .5, {metalness: .15}), .4, 0, 0, g.neck); neck.rotation.y = Math.PI / 2; neck.position.x = -.4;
  // long hull and its dish
  const long = new THREE.Group(); long.position.set(0, -2.2, 0); long.rotation.x = Math.PI / 2; g.hull.add(long); lathe([[.9, -2.9], [1.2, -2.6], [1.24, 0], [1.2, 3.6], [.95, 5.8], [.55, 8], [0, 8.05]], skin(16, 10), long, 48); lathe([[0, -2.5], [.5, -2.6], [.92, -2.95]], M.brass, long, 48); add(cyl(.05, .02, .9), M.brass, 0, -3.1, 0, long);
  const hoop = add(cyl(1.255, 1.255, .16), std(0xa3341f, .5), 0, -1.9, 0, long); hoop.castShadow = false;
  // engines
  for (const [k, s] of [['port', -1], ['starboard', 1]]) { const e = new THREE.Group(); e.position.set(s * 4.33, .9, 0); e.rotation.x = Math.PI / 2; g[k].add(e); lathe([[.76, 1.7], [.78, 5], [.74, 9.4], [.5, 10.4], [0, 10.4]], skin(12, 12), e, 40); const nose = add(new THREE.SphereGeometry(.75, 32, 20), glow(0xff7a30, 2.4), 0, 1.72, 0, e); nose.castShadow = false; add(cyl(.82, .82, .22), M.brass, 0, 1.95, 0, e); add(cyl(.44, .44, .1), glow(0x9fdcff, 3), 0, 10.42, 0, e); for (const a of [-1, 1]) add(box(.05, 6, .24), glow(0x7fc4ee, 1.6), a * .76, 6, 0, e);
    const from = V(s * .9, -1.75, 5.7), to = V(s * 4.33, .5, 6.1), arm = add(box(from.distanceTo(to), .22, 1.7), std(0xb5bcba, .5, {metalness: .2}), 0, 0, 0, g[k]); arm.position.copy(from).lerp(to, .5); arm.rotation.z = Math.atan2(to.y - from.y, to.x - from.x); }
  // portholes
  const panes = [], o = new THREE.Object3D(); for (let i = 0; i < 64; i++) if (noise(i * 2.3, 1) > .3) { const a = i / 64 * TAU; o.position.set(3.97 * Math.sin(a), .04, -7 + 3.97 * Math.cos(a)); o.rotation.set(0, a, 0); o.scale.set(.16, .07, .06); o.updateMatrix(); panes.push(o.matrix.clone()); }
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) if (noise(i * 1.9, s + 5) > .35) { o.position.set(s * 1.2, -1.95, -2 + i * .33); o.rotation.set(0, 0, 0); o.scale.set(.1, .08, .15); o.updateMatrix(); panes.push(o.matrix.clone()); }
  const row = new THREE.InstancedMesh(box(1, 1, 1), new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.25, .6)}), panes.length); panes.forEach((m, i) => row.setMatrixAt(i, m)); row.frustumCulled = false; S.add(row);

  // the marked plates
  const marks = parts.map(p => { const drum = add(cyl(1.08, 1.16, .5, 48), grey, p.x, top[p.key] - .26, p.z, g[p.key]); drum.castShadow = false; const map = plate(p.gear, p.turn, {toothed: true, paper: '#e6e2d2'}), m = std(0xffffff, .7, {map, emissive: 0xffa040, emissiveMap: map, emissiveIntensity: 0}); const d = add(new THREE.CircleGeometry(1.0, 64), m, p.x, top[p.key], p.z, g[p.key]); d.rotation.x = -Math.PI / 2; d.castShadow = false; return m; });

  // the dock it lies in: rails, ribs, lamps and four clamps
  const steel = std(0x3d4a4e, .55, {metalness: .6}), rust = std(0xb0702a, .6), clamps = [];
  for (const s of [-1, 1]) { for (const y of [-1.2, -3.2]) add(box(.28, .28, 27), steel, s * 9, y, -.5, berth); for (let i = 0; i < 10; i++) { const b = add(box(.14, 2.6, .14), steel, s * 9, -2.2, -13 + i * 2.8, berth); b.rotation.x = i % 2 ? .75 : -.75; } }
  for (let i = 0; i < 4; i++) { add(box(18, .3, .3), steel, 0, -4.4, -11 + i * 7, berth); for (const s of [-1, 1]) { const b = add(box(.24, 1.7, .24), steel, s * 8.9, -3.8, -11 + i * 7, berth); b.rotation.z = -s * .3; } }
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.11, 10, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.4, 1.3)}), 20); for (let i = 0; i < 20; i++) bulbs.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i % 2 ? 1 : -1) * 9, -.98, -13 + (i >> 1) * 2.8)); bulbs.frustumCulled = false; berth.add(bulbs);
  for (const [s, z, reach, y] of [[-1, -7, 4.9, 0], [1, -7, 4.9, 0], [-1, 8.4, 3.8, .7], [1, 8.4, 3.8, .7]]) { const h = new THREE.Group(); h.position.set(s * 9, -1.1, z); berth.add(h); const l = Math.hypot(reach, y + 1.1), a = add(box(l, .3, .5), rust, 0, 0, 0, h); a.position.set(-s * reach / 2, (y + 1.1) / 2, 0); a.rotation.z = -s * Math.atan2(y + 1.1, reach); add(box(.35, .9, 1), steel, -s * reach, y + 1.1, 0, h); clamps.push([h, s]); }
  const hose = pts => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, .1, 8), std(0x7c2b2a, .8), 0, 0, 0, berth), hoses = [hose([[-9, -1.2, 1.5], [-7, -3, 1.3], [-4, -3.4, 1], [-1.2, -2.3, .8]]), hose([[9, -1.2, -1.5], [6.5, -3.2, -.6], [3.8, -3.4, .2], [1.2, -2.3, .4]])];
  berth.updateMatrixWorld(true);

  const hum = parts.map(() => 0); // how brightly each plate glows as it sings
  /** a: 0 lying dead in the dock, 1 awake and clear of it. */
  const pose = (a, t) => { const e = THREE.MathUtils.smoothstep(a, .25, 1), k = THREE.MathUtils.smoothstep(a, 0, .3); S.position.set(0, e * (1.3 + .12 * Math.sin(t * .7)), -e * 3.2); S.rotation.z = e * .035 * Math.sin(t * .45); S.rotation.x = e * .05; for (const [h, s] of clamps) h.rotation.z = -s * 1.1 * k; for (const h of hoses) h.visible = a < .05;
    for (const [m, c] of lights) m.color.copy(c).multiplyScalar(.03 + .97 * k * (.9 + .1 * Math.sin(t * 5))); marks.forEach((m, i) => { m.emissiveIntensity = .55 * hum[i] + .75 * THREE.MathUtils.smoothstep(a, i * .05, i * .05 + .12); }); };
  /** World position of a point on the ship, wherever it has got to. */
  const on = (x, y, z) => { S.updateWorldMatrix(true, false); return S.localToWorld(V(x, y, z)).toArray(); };
  return {berth, S, hum, groups: g, pose, on, top};
}
