// Shelves crammed with books. The house has them everywhere, and so does whatever the house opens on to.
import * as THREE from 'three';
import {canvas, srgb, hash} from './kit.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
/** Returns shelves(wall, x0, x1, y0, y1, seed), which fills that part of a wall facing +z. */
export function shelver(add, M) {
  const spines = new THREE.MeshStandardMaterial({roughness: .65, map: srgb(canvas(64, 256, (g, w, h) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff2c0'; for (const y of [24, 32, 78, 214, 224]) g.fillRect(0, y, w, 4); g.fillRect(14, 46, 36, 6); g.fillRect(20, 58, 24, 5); }))});
  return function shelves(g, x0, x1, y0, y1, seed) {
    const w = x1 - x0, c = (x0 + x1) / 2, rows = Math.round((y1 - y0) / .34), step = (y1 - y0) / rows, list = []; add(box(w, y1 - y0, .02), M.dark, c, (y0 + y1) / 2, .02, g);
    for (const x of [x0, x1]) add(box(.04, y1 - y0 + .04, .27), M.oak, x, (y0 + y1) / 2, .135, g); for (let r = 0; r <= rows; r++) add(box(w, .03, .27), M.oak, c, y0 + r * step, .135, g);
    for (let r = 0; r < rows; r++) for (let x = x0 + .03, i = 0; x < x1 - .05; i++) { const q = hash(i + seed * 31, r + seed), t = .018 + .035 * hash(i, r * 3 + seed), h = step * (.6 + .27 * hash(r + seed, i * 2)); if (q > .965) { x += .09; continue; } if (x + t > x1 - .025) break; list.push([x + t / 2, y0 + r * step + .015 + h / 2, .03 + .08 + .02 * q, t * .93, h, .15 + .03 * q, q > .93 ? .12 : 0, hash(q * 99, i)]); x += t; }
    const m = new THREE.InstancedMesh(box(1, 1, 1), spines, list.length), o = new THREE.Object3D(), col = new THREE.Color(); list.forEach(([x, y, z, a, b, d, lean, k], i) => { o.position.set(x, y, z); o.scale.set(a, b, d); o.rotation.z = lean; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(['#6d2523', '#24443c', '#2a3a5a', '#7a5a2c', '#4b2c40', '#8c7f63', '#3a2a20', '#94623a', '#2f5560'][k * 9 | 0])); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
}
