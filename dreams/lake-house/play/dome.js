// The library's ceiling: the shelves do not stop at the top of the wall, but go on, row over row, round the inside of a dome.
import * as THREE from 'three';
import {canvas, srgb, hash, tile, TAU, V} from './kit.js';
const RAD = Math.PI / 180, BASE = 3.2 * RAD, STEP = 5.4 * RAD, ROWS = 14, OUTER = 3.93, FRONT = 3.68;
/** How high up the dome the middle of a row's books is, and the row nearest to a given height. Both in radians. */
export const middle = row => BASE + STEP * row + .165 / 3.8, rowAt = el => Math.round((el - middle(0)) / STEP);
/** The size of one of the readers' books: wide, high, deep. */
export const BOOK = [.135, .3, .2];
const COLOURS = ['#7d2c28', '#2a5046', '#33456b', '#8a662f', '#5a3550', '#9c8d6c', '#4a3428', '#a56c3e', '#3a6872'];
/** Fills the dome above `at`. `keep` lists places [az, row] to leave free for a book of the player's. Returns the spine texture. */
export function domeOfBooks(scene, M, at, keep) {
  const g = new THREE.Group(); g.position.set(...at); scene.add(g); const oak = new THREE.MeshStandardMaterial({map: tile(M.oak.map.clone(), 12, 1), roughness: .6, side: 2});
  const back = new THREE.Mesh(new THREE.SphereGeometry(OUTER, 64, 24, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({color: 0x2a1a10, roughness: 1, side: THREE.BackSide})); g.add(back);
  for (let k = 0; k <= ROWS; k++) { const e = BASE + STEP * k, p = (r, y) => new THREE.Vector2(r * Math.cos(e) - y * Math.sin(e), r * Math.sin(e) + y * Math.cos(e)); const m = new THREE.Mesh(new THREE.LatheGeometry([p(OUTER, 0), p(FRONT - .015, 0), p(FRONT - .015, -.024), p(OUTER, -.024)], 96), oak); m.receiveShadow = true; g.add(m); }
  const rib = to => { const s = new THREE.Shape(); s.absarc(0, 0, OUTER, 0, to, false); s.absarc(0, 0, FRONT - .03, to, 0, true); s.closePath(); const x = new THREE.ExtrudeGeometry(s, {depth: .055, bevelEnabled: false, curveSegments: 40}); x.translate(0, 0, -.0275); return x; }, long = rib(BASE + STEP * ROWS), short = rib(BASE + STEP * 8), wood = new THREE.MeshStandardMaterial({map: M.oak.map, roughness: .55});
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(i % 2 ? short : long, wood); m.rotation.y = Math.PI / 2 - i * TAU / 16; m.receiveShadow = true; g.add(m); }
  const rim = BASE + STEP * ROWS, ring = new THREE.Mesh(new THREE.TorusGeometry(FRONT * Math.cos(rim), .035, 12, 64), M.brass); ring.rotation.x = Math.PI / 2; ring.position.y = FRONT * Math.sin(rim); g.add(ring); const eye = new THREE.Mesh(new THREE.CircleGeometry(FRONT * Math.cos(rim), 48), new THREE.MeshBasicMaterial({color: 0x142448})); eye.rotation.x = Math.PI / 2; eye.position.y = FRONT * Math.sin(rim) + .06; g.add(eye);
  // the books, each standing on its own shelf, whichever way that is
  const list = []; for (let k = 0; k < ROWS; k++) { const e = BASE + STEP * k + .1 * RAD, round = 3.78 * Math.cos(e + STEP * .8); for (let i = 0; i < 8; i++) for (const half of k < 8 ? [0, 1] : [0]) { const span = TAU / (k < 8 ? 16 : 8), from = i * TAU / 8 + half * span + .035 / round, to = i * TAU / 8 + (half + 1) * span - .035 / round;
      for (let a = from, n = 0; ; n++) { const s = n + i * 41 + half * 17, w = .042 + .05 * hash(s, k * 3 + 1), h = .24 + .075 * hash(k + 5, s * 2), q = hash(s * 2, k + 9); if (a + w / round > to) break; const mid = a + w / round / 2; const taken = keep.find(([az, row]) => row === k && Math.abs(((az - mid + 3 * Math.PI) % TAU) - Math.PI) < (BOOK[0] / 2 + w / 2 + .004) / round); if (taken) { a = taken[0] + (BOOK[0] / 2 + .006) / round; continue; } if (q < .975) list.push([mid, e + (h / 2) / 3.8, w * .94, h, .19 + .03 * q, hash(q * 77, s)]); a += w / round; } } }
  const spine = new THREE.MeshStandardMaterial({roughness: .65, map: srgb(canvas(64, 256, (c, w, h) => { c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff2c0'; for (const y of [24, 32, 78, 214, 224]) c.fillRect(0, y, w, 4); c.fillRect(14, 46, 36, 6); c.fillRect(20, 58, 24, 5); }))}), many = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), spine, list.length), o = new THREE.Object3D(), col = new THREE.Color();
  list.forEach(([a, e, w, h, d, k], i) => { o.position.copy(toward(a, e)).multiplyScalar(OUTER - .01 - d / 2); o.quaternion.setFromRotationMatrix(basis(a, e)); o.scale.set(w, h, d); o.updateMatrix(); many.setMatrixAt(i, o.matrix); many.setColorAt(i, col.set(COLOURS[k * COLOURS.length | 0])); }); many.frustumCulled = false; many.receiveShadow = true; g.add(many);
  return {spine, count: list.length};
}
/** The way out from the middle of the dome: `az` clockwise from north, `el` up from the walls. */
export const toward = (az, el) => V(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
/** Axes for something on the dome that faces the middle, with its top toward the top. */
export const basis = (az, el) => { const out = toward(az, el), up = V(-Math.sin(el) * Math.sin(az), Math.cos(el), Math.sin(el) * Math.cos(az)), z = out.negate(); return new THREE.Matrix4().makeBasis(V().crossVectors(up, z), up, z); };
