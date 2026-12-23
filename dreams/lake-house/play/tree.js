// The Christmas tree: a trunk, tiers of drooping boughs, and needles on every twig. `hung` is where the birch slices go, as [x, y]
// of each slice's middle; the tree grows a bough out to hold each one and keeps its needles clear of the picture and label.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {adder, canvas, srgb, hash, TAU, V} from './kit.js';
const FOOT = .46, TOP = 2.3, UP = V(0, 1, 0);

export function fir(T, hung, M) {
  const add = adder(T), std = (color, roughness, more) => new THREE.MeshStandardMaterial({color, roughness, ...more});
  const reach = y => .8 * Math.max(0, (TOP + .04 - y) / (TOP - FOOT)) ** 1.06 + .015;
  // how far out each slice hangs: just clear of the boughs behind its label
  const out = hung.map(([x, y]) => Math.sqrt(Math.max(0, reach(y - .2) ** 2 - x * x)) + .05), hooks = hung.map(([x, y], i) => V(x, y + .165, out[i]));
  const covers = p => hung.some(([x, y], i) => Math.abs(p.x - x) < .125 && p.y > y - .2 && p.y < y + .105 && p.z > out[i] - .035);

  const wood = std(0x4a3320, 1), limbs = [], twigs = [], tips = []; add(new THREE.CylinderGeometry(.008, .048, TOP - .1, 12), wood, 0, .1 + TOP / 2, 0);
  const twig = (at, dir, face, length, shade) => { if (![.5, 1].some(k => covers(at.clone().addScaledVector(dir, length * k)))) twigs.push({at, dir, face, length, shade}); };
  /** A bough along `curve`, feathered with twigs on both sides, longest near the trunk. */
  function bough(curve, length, dense = 1) {
    limbs.push(new THREE.TubeGeometry(curve, 6, .0035 + .006 * length, 5)); const steps = Math.max(3, Math.round(length / .042 * dense)), seed = twigs.length;
    for (let i = 0; i <= steps; i++) { const s = .12 + .88 * i / steps, at = curve.getPoint(s), along = curve.getTangent(s), flat = V(along.x, 0, along.z).normalize(), face = flat.clone().multiplyScalar(.55).add(UP), shade = .4 + .7 * s;
      if (i % 2 === 0 || i === steps) twig(at, along, face, .04 + .07 * Math.min(1, length * 2.5), shade);
      if (i < steps) for (const side of [-1, 1]) { const j = hash(seed + i, side + 2), dir = along.clone().applyAxisAngle(UP, side * (.75 + .35 * j)); dir.y += .16 * (hash(i, seed + side) - .6); twig(at, dir.normalize(), face, (.02 + .1 * Math.min(1, length * 2.2) * .45 + .36 * length * (1 - s) ** .8) * (.8 + .4 * j), shade); } } }
  for (let y = FOOT, tier = 0; y < TOP - .06; tier++) { const L = reach(y), k = (y - FOOT) / (TOP - FOOT), n = Math.round(5 + 8 * (1 - k)), tilt = -.3 + .75 * k * k;
    for (let i = 0; i < n; i++) { const a = (i + .5 * (tier % 2) + .35 * (hash(i, tier) - .5)) / n * TAU, l = L * (.9 + .16 * hash(tier, i + 5)), y0 = y + .05 * (hash(i + 3, tier) - .5), p = s => V(Math.cos(a) * l * s, y0 + l * (tilt * s + .16 * s * s), Math.sin(a) * l * s), c = new THREE.QuadraticBezierCurve3(p(.02), p(.5).add(V(0, -.02 * l, 0)), p(1)); bough(c, l); if (y < TOP - .4) tips.push(p(1)); }
    y += .125 - .05 * k; }
  hooks.forEach(h => { const l = Math.hypot(h.x, h.z), end = h.clone(); end.z += .02; bough(new THREE.QuadraticBezierCurve3(V(0, h.y + .1 * l, 0), V(h.x * .55, h.y + .06 * l, h.z * .55), end), l, .8); });
  for (let i = 0; i < 4; i++) twig(V(0, TOP - .24 + i * .045, 0), UP, V(Math.cos(i * 1.6), 0, Math.sin(i * 1.6)), .12, 1);
  limbs.forEach(g => add(g, wood).castShadow = false);

  // One twig is two crossed cards of needles, lit as one soft round thing.
  const needles = srgb(canvas(192, 512, (g, w, h) => { g.fillStyle = '#2c4a2a'; g.globalAlpha = .004; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.lineCap = 'round'; for (let y = h - 4; y > 40; y -= 4.5) for (const s of [-1, 1]) { const q = hash(y, s), m = 78 * Math.min(1, .5 + (h - y) / 160) * Math.min(1, .45 + y / 190) * (.8 + .3 * q), a = .75 + .3 * hash(s, y); g.strokeStyle = `hsl(${104 + 34 * q},${26 + 14 * hash(y, 5)}%,${23 + 20 * hash(y, s + 8)}%)`; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + s * Math.sin(a) * m, y - Math.cos(a) * m); g.stroke(); } g.strokeStyle = '#5a4526'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 40); g.stroke(); }));
  const card = turn => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, .5, 0); g.rotateY(turn); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, .25, .97); return g; };
  const mat = std(0xffffff, .85, {map: needles, alphaTest: .4, side: 2}); mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  const mesh = new THREE.InstancedMesh(mergeGeometries([card(.5), card(-1.07)]), mat, twigs.length), m = new THREE.Matrix4(), c = new THREE.Color(), X = V(), Z = V();
  twigs.forEach(({at, dir, face, length, shade}, i) => { X.crossVectors(dir, face).normalize(); Z.crossVectors(X, dir); const w = .078 + .1 * length; m.makeBasis(X.clone().multiplyScalar(w), dir.clone().multiplyScalar(length + .03), Z.normalize().multiplyScalar(w)).setPosition(at); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.setScalar(shade * (.85 + .4 * hash(i, 8)))); });
  mesh.castShadow = mesh.receiveShadow = true; T.add(mesh);

  // A string of lights wound round, on its wire.
  const turns = 8, path = []; for (let i = 0; i <= 240; i++) { const k = i / 240, y = FOOT + .02 + (TOP - .1 - FOOT) * k, a = k * turns * TAU, r = reach(y) * .97 + .025 * i / 240 + .012 * Math.sin(i * 1.7); path.push(V(Math.cos(a) * r, y + .015 * Math.sin(i * .9), Math.sin(a) * r)); }
  const wire = new THREE.CatmullRomCurve3(path); add(new THREE.TubeGeometry(wire, 700, .0022, 4), std(0x18301c, .8)).castShadow = false;
  const lights = wire.getSpacedPoints(130).filter(p => !covers(p.clone().add(V(0, 0, .05)))), bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.0085, 8, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(7, 4, 1.6)}), lights.length); lights.forEach((p, i) => bulbs.setMatrixAt(i, m.makeTranslation(p.x * 1.03, p.y + .008, p.z * 1.03))); T.add(bulbs);

  // Glass balls, each hanging from the end of a bough.
  const ends = tips.filter((p, i) => i % 5 < 2 && !hung.some(([x, y]) => p.z > 0 && Math.abs(p.x - x) < .17 && p.y > y - .26 && p.y < y + .24)), glass = new THREE.InstancedMesh(new THREE.SphereGeometry(.038, 22, 18), std(0xffffff, .12, {metalness: .75}), ends.length), caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(.008, .01, .014, 10), M.brass, ends.length);
  ends.forEach((p, i) => { const x = p.x * .97, z = p.z * .97; glass.setMatrixAt(i, m.makeTranslation(x, p.y - .06, z)); glass.setColorAt(i, c.set(['#a3231f', '#c79a3c', '#8fa6ad'][i * 5 % 3])); caps.setMatrixAt(i, m.makeTranslation(x, p.y - .018, z)); }); glass.castShadow = true; T.add(glass, caps);

  // The star, on a brass socket pushed down over the top.
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .043 : .1; s[i ? 'lineTo' : 'moveTo'](Math.sin(i * TAU / 10) * r, Math.cos(i * TAU / 10) * r); }
  const gilt = std(0xe0b050, .35, {metalness: .6, emissive: 0xffa53a, emissiveIntensity: .35}); add(new THREE.ExtrudeGeometry(s, {depth: .008, bevelSize: .012, bevelThickness: .016, bevelSegments: 1}), gilt, 0, TOP + .13, -.004); add(new THREE.CylinderGeometry(.008, .02, .13, 14), gilt, 0, TOP + .02, 0);
  return {hooks, out};
}
