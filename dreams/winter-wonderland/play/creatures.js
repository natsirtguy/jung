// Who lives round the clearing. Each returns a group with its feet at the origin, facing +z.
import * as THREE from 'three';
import {TAU, V, hash, noise, canvas, tile} from './kit.js';
import {limb, snowMaterial} from './winter.js';

const std = (color, roughness = .9, more) => new THREE.MeshStandardMaterial({color, roughness, ...more});
const furBump = () => tile(canvas(256, 256, (g, w) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.strokeStyle = `rgba(${hash(i, 1) > .5 ? '255,255,255' : '0,0,0'},.35)`; g.beginPath(); const x = hash(i, 2) * w, y = hash(i, 3) * w; g.moveTo(x, y); g.lineTo(x + 3 * hash(i, 4), y + 11); g.stroke(); } }), 2, 2);
const parts = () => { const o = new THREE.Group(); return [o, (g, m, x = 0, y = 0, z = 0, to = o) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; }]; };
const ball = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 28, 20); g.scale(sx, sy, sz); return g; };

/** Asleep, nose under tail. */
export function fox() {
  const [o, add] = parts(), bump = furBump(), fur = std(0xc4541c, .95, {bumpMap: bump, bumpScale: 3}), cream = std(0xf0dfc6, .95, {bumpMap: bump, bumpScale: 3}), dark = std(0x24140f);
  const ring = (R, from, to, r) => { const pts = Array.from({length: 9}, (_, i) => { const a = from + (to - from) * i / 8; return V(Math.cos(a) * R, .13, Math.sin(a) * R * .85); }), c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 40, 1, 16), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 17) / 40, q = c.getPointAt(k), w = r(k) * (.96 + .08 * noise(i * .7, k * 30)); p.setXYZ(i, q.x + n.getX(i) * w, q.y + n.getY(i) * w, q.z + n.getZ(i) * w); } g.computeVertexNormals(); return g; };
  add(ring(.2, -.3, -4.1, k => .175 * Math.sin(Math.min(1, k * 1.5 + .25) * Math.PI / 2) * (1 - .25 * k)), fur);
  add(ball(.16, 1, .85, 1), fur, .17, .13, -.02);
  const tail = add(ring(.33, .1, 2.3, k => .02 + .1 * Math.sin(Math.min(1, k * 1.1 + .06) * Math.PI) ** .7), fur, 0, -.03, .02); tail.name = 'tail';
  { const g = ball(.07, 1.7, .95, 1), q = add(g, cream, -.255, .1, .2); q.rotation.y = -.75; }
  const head = new THREE.Group(); head.position.set(.05, .24, .17); head.rotation.set(.25, -.5, .1); o.add(head);
  add(ball(.115, 1.05, .85, 1), fur, 0, 0, 0, head); const nose = add(new THREE.ConeGeometry(.066, .17, 18), fur, 0, -.03, .13, head); nose.rotation.x = Math.PI / 2 + .12;
  add(ball(.075, 1.25, .5, 1), cream, 0, -.055, .06, head); add(ball(.02), dark, 0, -.035, .215, head);
  for (const s of [-1, 1]) { const ear = add(new THREE.ConeGeometry(.05, .12, 4), fur, s * .07, .12, -.01, head); ear.rotation.set(-.15, .7, -s * .22); const tip = add(new THREE.ConeGeometry(.022, .05, 4), dark, s * .078, .16, -.012, head); tip.rotation.copy(ear.rotation);
    const lid = add(new THREE.TorusGeometry(.022, .005, 6, 12, Math.PI), dark, s * .056, .012, .1, head); lid.rotation.set(-.35, s * .5, Math.PI); }
  return o;
}

export function robin() {
  const [o, add] = parts(), brown = std(0x5b4330), breast = std(0xd3431a), pale = std(0xe8dccb), dark = std(0x120d0a, .3);
  add(ball(.075, .95, 1, 1.15), brown, 0, .1, 0); add(ball(.067, .95, 1, .8), breast, 0, .115, .034); add(ball(.05, 1, .8, 1), pale, 0, .06, .03);
  add(ball(.05), brown, 0, .185, .02); add(ball(.041), breast, 0, .175, .035); add(new THREE.ConeGeometry(.009, .035, 8), dark, 0, .185, .082).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { add(ball(.008), dark, s * .03, .2, .056); add(ball(.055, .3, .75, 1.3), brown, s * .066, .11, -.02).rotation.x = .3; const l = add(new THREE.CylinderGeometry(.004, .004, .06, 5), dark, s * .022, .02, 0); l.castShadow = false; }
  add(new THREE.BoxGeometry(.035, .01, .11), brown, 0, .1, -.12).rotation.x = .35; return o;
}

/** Only as much of it as shows from outside. */
export function rabbit() {
  const [o, add] = parts(), fur = std(0x9a8a80, .95, {bumpMap: furBump(), bumpScale: 2}), pink = std(0xb07a78), dark = std(0x0c0808, .15);
  add(ball(.12, .95, .95, 1), fur, 0, .12, 0); add(ball(.055, 1.2, .8, 1), std(0xcabfb6), 0, .085, .09); add(ball(.013), pink, 0, .11, .145);
  for (const s of [-1, 1]) { add(ball(.05, .75, 2.4, .4), fur, s * .055, .31, -.02).rotation.z = -s * .14; add(ball(.034, .7, 2.6, .3), pink, s * .055, .31, -.002).rotation.z = -s * .14; add(ball(.02), dark, s * .078, .145, .08); add(ball(.005), new THREE.MeshBasicMaterial({color: 0xffffff}), s * .08, .153, .099); } return o;
}

/** Its right arm (the player's left) is missing. */
export function snowman() {
  const [o, add] = parts(), snow = snowMaterial(), coal = std(0x101114, .7), wool = std(0x2d5a50, 1, {bumpMap: furBump(), bumpScale: 4}), felt = std(0x1c1a24, .85), leather = std(0x40241a, .55);
  const lump = (r, y) => { const g = new THREE.SphereGeometry(r, 40, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .09 * (noise(p.getX(i) * 5 + 9, p.getY(i) * 5 + p.getZ(i) * 5 + y * 7) - .5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .92, p.getZ(i) * k); } g.computeVertexNormals(); return add(g, snow, 0, y, 0); };
  add(ball(.78, 1, .2, 1), snow, 0, -.03, .1); lump(.52, .4); lump(.38, 1.06); lump(.27, 1.56);
  for (const s of [-1, 1]) add(ball(.032), coal, s * .095, 1.62, .235); for (let i = -2; i <= 2; i++) add(ball(.018), coal, i * .045, 1.47 + i * i * .009, .25 - i * i * .004); for (const y of [.94, 1.08, 1.22]) add(ball(.03), coal, 0, y, .37 - Math.abs(y - 1.06) * .12);
  add(new THREE.ConeGeometry(.036, .27, 14), std(0xd9691c, .7), .01, 1.555, .37).rotation.set(Math.PI / 2 + .06, 0, 0);
  const scarf = add(new THREE.TorusGeometry(.23, .062, 12, 32), wool, 0, 1.335, 0); scarf.rotation.x = Math.PI / 2 + .1; const end = add(new THREE.BoxGeometry(.13, .46, .035, 1, 8, 1), wool, .15, 1.1, .33); end.rotation.set(-.12, .3, .12);
  add(new THREE.CylinderGeometry(.27, .27, .022, 32), felt, 0, 1.76, -.02).rotation.x = -.08; add(new THREE.CylinderGeometry(.175, .165, .24, 32), felt, 0, 1.88, -.03).rotation.x = -.08; add(new THREE.CylinderGeometry(.172, .172, .045, 32), wool, 0, 1.79, -.025).rotation.x = -.08; add(ball(.17, 1, .22, 1), snow, 0, 2, -.04);
  const bark = std(0xffffff, .95, {vertexColors: true}); add(limb([V(.33, 1.14, 0), V(.55, 1.25, .05), V(.82, 1.5, .06)], .024, .012), bark); add(limb([V(.66, 1.34, .05), V(.8, 1.36, .12)], .012, .006), bark); add(limb([V(.68, 1.37, .05), V(.7, 1.52, .02)], .012, .006), bark);
  for (const s of [-1, 1]) { add(ball(.11, .85, .62, 1.5), leather, s * .17, .06, .56); add(new THREE.CylinderGeometry(.085, .08, .26, 20), leather, s * .17, .2, .48); add(new THREE.TorusGeometry(.085, .018, 8, 20), wool, s * .17, .33, .48).rotation.x = Math.PI / 2; }
  return o;
}

/** A twig nest, seen mostly from below. */
export function nest() {
  const o = new THREE.Group(), g = new THREE.CylinderGeometry(.006, .004, 1, 5), m = new THREE.InstancedMesh(g, std(0xffffff), 260), q = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < 260; i++) { const a = hash(i, 1) * TAU, k = hash(i, 2), R = .13 + .13 * k, l = .16 + .22 * hash(i, 5); q.position.set(Math.cos(a) * R, .02 + .19 * k * k + .03 * hash(i, 3), Math.sin(a) * R); q.rotation.set(0, -a, 0); q.rotateX(Math.PI / 2 + (hash(i, 6) - .5) * .7); q.rotateZ((hash(i, 7) - .5) * .7); q.scale.set(1, l, 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.setColorAt(i, c.set(hash(i, 8) > .3 ? 0x5a4230 : 0xb39a62).multiplyScalar(.6 + .7 * hash(i, 9))); }
  m.castShadow = m.receiveShadow = true; o.add(m); const bowl = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), std(0x2c1f18, 1, {side: 2})); bowl.position.y = .15; bowl.scale.y = .7; o.add(bowl); return o;
}
