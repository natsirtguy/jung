// The warm chair. It keeps turning up.
import * as THREE from 'three';
import {TAU, V, cushion} from './kit.js';

export function armchair(add, {leather, wood, brass}) {
  const chair = new THREE.Group(); add.scene.add(chair);
  { const c = (w, h, d, r, x, y, z, f) => add(cushion(w, h, d, r, f), leather, x, y, z, chair), o = V();
    c(.98, .26, .86, .05, 0, .33, 0);                                                    // frame
    c(.6, .2, .74, .075, 0, .52, -.05, (x, y) => o.set(0, y > 0 ? .035 * Math.cos(x * 4.4) - .055 * Math.exp(-(x * x) * 22) : 0, 0)); // seat, still dented
    const back = c(.74, .98, .2, .085, 0, .98, .36, (x, y, z) => { if (z > 0) return o.set(0, 0, 0);        // tufted back
      const row = Math.round((y + .05) / .15), px = x - (Math.round(x / .17 - (row % 2 ? .5 : 0)) + (row % 2 ? .5 : 0)) * .17, py = y + .05 - row * .15, d = Math.hypot(px, py), e = Math.min(1, (.37 - Math.abs(x)) * 9) * Math.min(1, (.47 - Math.abs(y)) * 9);
      return o.set(0, 0, -e * (.05 - .062 * Math.exp(-d * d * 900) - .016 * Math.exp(-((Math.abs(px) / .085 - Math.abs(py) / .15) ** 2) * 30))); });
    back.rotation.x = .16;
    for (let r = -2; r <= 3; r++) for (let k = -2; k <= 2; k++) { const x = (k + (r & 1 ? .5 : 0)) * .17; if (Math.abs(x) < .33) add(new THREE.SphereGeometry(.012, 10, 8), brass, x, r * .15 - .05, -.092, back); }
    for (const s of [-1, 1]) {
      const w = c(.1, .66, .34, .045, s * .41, 1.13, .22, (x, y, z) => o.set(s * .04 * Math.max(0, -z * 3), 0, z < 0 ? .16 * Math.max(0, -y) * 1.2 : 0)); w.rotation.x = .14; // wings
      c(.17, .34, .8, .05, s * .4, .55, -.03);                                            // arms
      const roll = add(new THREE.CapsuleGeometry(.1, .66, 12, 28), leather, s * .41, .73, -.03, chair); roll.rotation.x = Math.PI / 2;
      const scroll = add(new THREE.CylinderGeometry(.075, .075, .02, 32), wood, s * .41, .73, -.462, chair); scroll.rotation.x = Math.PI / 2;
      for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(.009, 8, 6), brass, s * .41 + Math.cos(i / 12 * TAU) * .064, .73 + Math.sin(i / 12 * TAU) * .064, -.474, chair);
      for (const z of [-.34, .34]) add(new THREE.LatheGeometry([[.018, 0], [.03, .02], [.022, .05], [.035, .11], [.045, .17], [.05, .22]].map(p => new THREE.Vector2(...p)), 24), wood, s * .4, 0, z, chair); }
    for (let i = 0; i < 34; i++) add(new THREE.SphereGeometry(.008, 8, 6), brass, -.46 + i * .0279, .225, -.432, chair);
  }
  return chair;
}
