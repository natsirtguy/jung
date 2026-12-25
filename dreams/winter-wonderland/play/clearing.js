// A clearing at dusk: a chairlift that has stopped, a door on its own, and a key hung too high.
import * as THREE from 'three';
import {TAU, V, hash, noise, canvas, srgb, adder, lightbox, materials, sunlight, wear, tile} from './kit.js';
import {theme} from './theme.js';
import {dusk, snowfall, ground, snowMaterial, firs, firGeometry, lights, swag, trail, limb, PRINTS} from './winter.js';
import {fox, robin, rabbit, snowman, nest} from './creatures.js';

const smooth = THREE.MathUtils.smoothstep;
export const height = (x, z) => { const r = Math.hypot(x, z - 3); return .16 * (noise(x * .35 + 7, z * .35 + 3) - .5) * smooth(Math.hypot(x, z + 1.5), 1.5, 5) + smooth(r, 9.5, 19) * (1.5 + 2 * noise(x * .15, z * .15 + 5)); };

// Each of the lift's levers went off with somebody. The trail, the mark by its socket and the place it is found all come from here.
const LEVERS = {
  boot: {socket: [1, 1], view: 'snowman', from: 'The arm from the snowman. Its mitten is still on.', took: 'It lets go of its arm quite easily. The arm is a lever, painted red.', trail: [[[-.5, -.45], [.65, -.1], [1.8, .8], [3, 2.4], [4.45, 3.1]], {size: .34, every: .5, spread: .12}]},
  fox: {socket: [-1, 1], view: 'den', from: 'The lever the fox was sleeping on. Orange hairs cling to it.', took: 'It slides out from under the tail. The fox sighs, and sleeps on.', trail: [[[-.6, .05], [.25, 1.1], [.9, 2.5], [.95, 4.4], [.1, 6.2], [-.9, 7.6], [-1.35, 8.5]], {size: .2, every: .32, spread: .045}]},
  hare: {socket: [1, -1], view: 'burrow', from: 'The lever from the burrow. It has been nibbled at one end.', took: 'You lift the bar from the burrow. Nobody inside objects.', trail: [[[-.95, .3], [-.75, 1.6], [-.8, 3], [-.8, 4.4], [.1, 6.1], [1.15, 7.4], [1.62, 8.35]], {size: .4, every: .66}]},
  bird: {socket: [-1, -1], view: 'nest', from: 'The lever from the nest. Bits of straw are stuck to it.', took: 'The robin gives it a tug, and lets it drop into your hands.', trail: [[[-1.45, -.1], [-2.2, .9], [-3.5, 2.2], [-5.1, 2.75]], {size: .19, every: .3, spread: .085, pairs: true}]},
};
const ALL = Object.keys(LEVERS), KEY = V(.72, 2.5, -2.95), DOOR = V(-1.3, 0, -4.6), P = [0, theme.eye, 3.4];
const LINE = .05, BACK = -.65, ROPE = [[11.5, 3], [-.9, 4.1], [-9, 8.96], [-20, 12.8], [-36, 17.5]], HANG = 3.4; // the lift: where its two ropes run, their height along z, and how far below them the seat is
const ropeAt = z => { const i = Math.max(1, ROPE.findIndex(p => p[0] <= z)), [a, b] = [ROPE[i - 1], ROPE[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
const BOX = V(-1.15, .6, -.78), BOTTOM = -.2, TOP = -2.75, PARKED = -1.95;

export default function clearing(game) {
  const {sound, say, go, renderer, calm} = game, s = game.state('clearing', {seen: false, levers: {boot: 0, fox: 0, hare: 0, bird: 0}, held: '', key: false, open: false}); // levers: 0 where it was left, 1 with the player, 2 in the box
  const count = n => ALL.filter(k => s.levers[k] >= n).length, runs = () => count(2) === 4, scene = new THREE.Scene(), add = adder(scene), hot = {}, M = materials(), snow = snowMaterial();
  const std = (color, roughness = .8, more) => new THREE.MeshStandardMaterial({color, roughness, ...more});

  // ---------- light and land ----------
  dusk(scene); snowfall(scene, 1500, calm); ground(scene, height, 60, 0, 3);
  lightbox(scene, renderer, 0x1a2350, [[0xffb060, 5, 4, 4, 6, 3, -8], [0x8fa8ff, 1.6, 14, 8, 0, 12, 0], [0xff9a90, 1, 14, 4, 0, 2, -12]], .5);
  scene.add(new THREE.HemisphereLight(0x8c9cf0, 0x7080c0, 1.25));
  const moon = sunlight(scene, V(.5, .72, -.5).normalize(), 0xb9c8ff, 1.5, V(0, 0, 2.5), 11, 2048); moon.shadow.autoUpdate = false;
  const lampLight = new THREE.PointLight(theme.lamp, 26, 16, 1.9); lampLight.position.set(1.42, 3.12, -2.95); scene.add(lampLight);

  const woods = []; for (let i = 0; i < 62; i++) { const a = i * 2.39996, r = 10.2 + 11 * (i / 62) + hash(i, 4), x = Math.cos(a) * r, z = 3 + Math.sin(a) * r; if (Math.hypot(x - 1.8, z - 10.4) < 2.6 || Math.hypot(x + 6.2, z - 2.6) < 2.6) continue; if (Math.abs(x + .3) < 2.3 && (z < -5 || z > 10.6)) continue; woods.push([x, height(x, z), z, .85 + .75 * hash(i, 9)]); }
  woods.push([-3.7, 0, -6.6, 1], [2.9, 0, -6.4, 1.15], [-2.7, 0, 10.6, 1.05]); firs(scene, woods);
  const spiral = (x, z, k) => Array.from({length: 46}, (_, i) => { const t = i / 46, a = t * 30, r = (1.5 * (1 - t) ** .85 + .1) * k * .86; return V(x + Math.cos(a) * r, (.45 + t * 4.4) * k, z + Math.sin(a) * r); });

  // ---------- lamp-post, with a hook for the key ----------
  { const iron = M.iron, x = 1.42, z = -2.95, post = (r, h, y, r2 = r) => add(new THREE.CylinderGeometry(r2, r, h, 16), iron, x, y, z);
    post(.13, .3, .15, .1); post(.055, 2.5, 1.5, .042); post(.075, .06, .36); post(.07, .05, 1.3); post(.07, .05, 2.72, .1);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.17, .11, .38, 6), new THREE.MeshBasicMaterial({color: new THREE.Color(theme.lamp).multiplyScalar(2.1)})); glass.position.set(x, 2.96, z); scene.add(glass);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, bar = add(new THREE.CylinderGeometry(.009, .009, .4, 5), iron, x + Math.sin(a) * .143, 2.96, z + Math.cos(a) * .143); bar.rotation.set(Math.cos(a) * .155, 0, -Math.sin(a) * .155); }
    add(new THREE.ConeGeometry(.24, .17, 6), iron, x, 3.24, z); add(new THREE.SphereGeometry(.2, 20, 10, 0, TAU, 0, 1.3), snow, x, 3.15, z); add(new THREE.SphereGeometry(.03, 10, 8), iron, x, 3.37, z);
    const arm = new THREE.CatmullRomCurve3([V(x, 2.6, z), V(x - .3, 2.8, z), V(x - .6, 2.84, z), V(KEY.x, 2.78, z), V(KEY.x - .02, 2.69, z), V(KEY.x + .04, 2.68, z)]); add(new THREE.TubeGeometry(arm, 40, .015, 8), iron);
    add(new THREE.SphereGeometry(.34, 18, 10, 0, TAU, 0, 1.4), snow, x, -.14, z); }
  const key = hot.key = new THREE.Group(); key.position.copy(KEY); scene.add(key);
  { const b = new THREE.MeshStandardMaterial({color: 0xe0ac50, metalness: .9, roughness: .3, emissive: 0x6a3c08, emissiveIntensity: .5}), a = (...q) => add(...q, key); a(new THREE.TorusGeometry(.05, .012, 10, 28), b, 0, 0, 0); a(new THREE.CylinderGeometry(.011, .011, .2, 10), b, 0, -.15, 0); a(new THREE.BoxGeometry(.05, .02, .012), b, .03, -.235, 0); a(new THREE.BoxGeometry(.038, .02, .012), b, .025, -.2, 0); a(new THREE.TorusGeometry(.016, .005, 6, 14), b, 0, -.055, 0);
    const ribbon = std(theme.red, .6, {side: 2}); a(new THREE.TorusGeometry(.07, .006, 6, 24), ribbon, 0, .11, 0).scale.x = .4; const pad = a(new THREE.SphereGeometry(.17, 8, 6), new THREE.MeshBasicMaterial(), 0, -.05, 0); pad.visible = false; }

  // ---------- the door ----------
  const door = new THREE.Group(); door.position.copy(DOOR); scene.add(door);
  const grain = tile(canvas(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => .6 + .4 * noise(u * 60, v * 4)), 1, 1), paint = std(0x2f7482, .55, {bumpMap: grain, bumpScale: 2}), trim = std(0xcdbfa6, .75, {bumpMap: grain, bumpScale: 2}), D = (g, m, x, y, z, to = door) => add(g, m, x, y, z, to), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  for (const x of [-.56, .56]) { D(box(.14, 2.26, .2), trim, x, 1.13, 0); D(box(.2, .2, .24), trim, x, .1, 0); } D(box(1.36, .16, .22), trim, 0, 2.3, 0); D(box(1.5, .06, .28), trim, 0, 2.4, 0); D(box(1, .05, .3), trim, 0, .02, 0);
  { const g = new THREE.SphereGeometry(1, 30, 12, 0, TAU, 0, Math.PI / 2); g.scale(.78, .15, .17); D(g, snow, 0, 2.42, 0); for (const x of [-.6, .62]) { const h = new THREE.SphereGeometry(.42, 18, 10, 0, TAU, 0, Math.PI / 2); h.scale(1, .5, .8); D(h, snow, x * 1.15, -.03, .02); } }
  const leaf = new THREE.Group(), way = hot.door = new THREE.Group(); leaf.position.set(-.48, 0, .02); door.add(way); way.add(leaf); // a tap on the leaf or on the opening means the door
  D(box(.96, 2.2, .055), paint, .48, 1.12, 0, leaf); const bevel = std(0x245c69, .5);
  for (const [x, y, h] of [[.27, .52, .7], [.69, .52, .7], [.27, 1.5, .98], [.69, 1.5, .98]]) for (const z of [-1, 1]) { D(box(.33, h, .012), bevel, x, y, z * .03, leaf); D(box(.25, h - .08, .02), paint, x, y, z * .034, leaf); }
  for (const z of [-1, 1]) { D(new THREE.SphereGeometry(.038, 18, 14), M.brass, .87, 1.02, z * .085, leaf); D(new THREE.CylinderGeometry(.014, .014, .07, 10), M.brass, .87, 1.02, z * .05, leaf).rotation.x = Math.PI / 2; D(box(.065, .22, .012), M.brass, .87, .965, z * .034, leaf); }
  D(new THREE.CircleGeometry(.012, 14), new THREE.MeshBasicMaterial({color: 0}), .87, .915, .042, leaf); D(box(.011, .04, .002), new THREE.MeshBasicMaterial({color: 0}), .87, .897, .042, leaf);
  { const wreath = new THREE.Group(); wreath.position.set(.48, 1.53, .075); leaf.add(wreath); const sprig = new THREE.ConeGeometry(.022, .15, 5), m = new THREE.InstancedMesh(sprig, std(0xffffff, .9), 240), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < 240; i++) { const a = i * 2.39996, b = hash(i, 1) * TAU; o.position.set(Math.cos(a) * .2 + Math.cos(b) * .035 * Math.cos(a), Math.sin(a) * .2 + Math.cos(b) * .035 * Math.sin(a), .03 * Math.sin(b)); o.rotation.set((hash(i, 2) - .5) * 1.4 + .3, (hash(i, 7) - .5), a + (hash(i, 3) - .5) * 1.5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(0x1f5238).multiplyScalar(.6 + .8 * hash(i, 4)).lerp(new THREE.Color(0xe2eaf8), Math.sin(a) > .2 && hash(i, 5) > .6 ? .8 : 0)); } m.castShadow = true; wreath.add(m);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; for (const d of [0, .12]) D(new THREE.SphereGeometry(.016, 10, 8), std(0xb3120e, .3), Math.cos(a + d) * .2, Math.sin(a + d) * .2, .055, wreath); }
    for (const q of [-1, 1]) { const l = D(new THREE.TorusGeometry(.045, .016, 8, 18), std(theme.red, .5), q * .05, -.2, .06, wreath); l.scale.set(1.2, .8, .6); D(box(.03, .13, .008), std(theme.red, .5), q * .03, -.28, .055, wreath).rotation.z = q * .25; } }
  // Whatever is past the door, for whoever comes next: only a warm dark, and snow falling in it.
  const past = {t: {value: 0}}, doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.24), new THREE.ShaderMaterial({uniforms: past, vertexShader: 'varying vec3 w; void main(){w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t; varying vec3 w; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      void main(){vec3 d=normalize(w-cameraPosition); vec3 c=vec3(0.); vec3 e=w+d*3.; float g=exp(-1.1*length(vec2(e.x+1.3,(e.y-1.)*.8))); c=mix(vec3(.02,.015,.045),vec3(1.05,.45,.14),g*.75);
        for(int i=0;i<5;i++){float k=float(i),s=.3+k*.75; vec3 p=w+d*(s/max(.2,-d.z)); vec2 q=p.xy*(3.2+k*.3)+vec2(sin(t*.3+k)*.3+k*3.7,t*(1.1-.1*k)); vec2 j=floor(q),f=fract(q)-.5; float a=h(j+k*17.); vec2 o=(vec2(a,h(j+7.+k))-.5)*.7; c+=vec3(1.,.8,.62)*step(.45,a)*smoothstep(.055,.015,length(f-o))*(.75-.1*k);}
        gl_FragColor=vec4(c,1.);}`})); doorway.position.set(0, 1.13, -.06); doorway.userData.opening = true; way.add(doorway);
  const spill = new THREE.PointLight(0xff9a50, 0, 5, 1.8); spill.position.set(DOOR.x, 1.1, DOOR.z + .5); scene.add(spill);

  // ---------- lights in the trees ----------
  { const a = V(1.42, 3.4, -2.95), d1 = V(-.62, 2.55, -4.6), d0 = V(-2, 2.55, -4.6), pts = [...swag(a, d1, 15, .28), ...swag(d0, V(-3.6, 3.4, -5.6), 11, .22), ...swag(a, V(2.9, 3.7, -5.6), 14, .3), ...spiral(-3.7, -6.6, 1), ...spiral(2.9, -6.4, 1.15), ...spiral(-2.7, 10.6, 1.05)]; lights(scene, pts);
    const wire = new THREE.LineBasicMaterial({color: 0x11162c}); for (const [p, q, sag] of [[a, d1, .28], [d0, V(-3.6, 3.4, -5.6), .22], [a, V(2.9, 3.7, -5.6), .3]]) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, ...swag(p, q, 24, sag).map(v => v.add(V(0, .03, 0))), q]), wire)); }

  // ---------- the old tree, the snowman, the fox, the burrow ----------
  const bark = std(0xffffff, .95, {vertexColors: true}), tree = hot.tree = new THREE.Group(); tree.position.set(-6, 0, 2.6); scene.add(tree);
  for (const [r0, r1, ...p] of [[.34, .2, [0, -.2, 0], [.05, .8, .05], [-.05, 1.8, -.03], [.1, 2.75, 0]], [.17, .03, [.05, 2.5, 0], [.45, 3.1, .35], [.8, 3.9, .9], [.75, 4.9, 1.4]], [.17, .03, [.05, 2.5, 0], [.1, 3.3, -.5], [.4, 4.1, -1.1], [.3, 5.3, -1.5]], [.15, .03, [.05, 2.6, 0], [-.5, 3.4, 0], [-.7, 4.6, .3], [-.5, 5.8, .2]], [.06, .012, [.7, 3.6, .75], [1.3, 4, .9], [1.7, 4.6, 1.2]], [.06, .012, [.3, 3.8, -.9], [.9, 4.1, -1.5], [1.2, 4.7, -2]], [.05, .01, [-.02, 1.9, .1], [.2, 2.25, .8], [.3, 2.8, 1.3]], [.05, .01, [.38, 4.6, -1.3], [.9, 5.2, -1.2], [1.1, 5.9, -.9]], [.05, .01, [.78, 4.4, 1.2], [.3, 5.1, 1.7], [.3, 5.8, 2]], [.13, .03, [.1, .15, .1], [.45, .06, .25], [.8, -.1, .3]], [.13, .03, [.1, .15, -.1], [.4, .05, -.4], [.6, -.1, -.7]]]) add(limb(p.map(q => V(...q)), r0, r1), bark, 0, 0, 0, tree);
  { const h = new THREE.SphereGeometry(.75, 24, 10, 0, TAU, 0, 1.3); h.scale(1, .3, 1); add(h, snow, -.1, -.1, 0, tree); const n = nest(); n.position.set(.27, 2.9, .02); tree.add(n); for (const y of [0]) add(limb([V(.1, 2.7, 0), V(.22, 2.84, .03), V(.34, 2.92, 0)], .06, .03), bark, 0, y, 0, tree); const b = robin(); b.position.set(.42, 3.12, -.2); b.rotation.y = 1.1; b.scale.setScalar(1.15); tree.add(b); tree.userData.robin = b; }
  const man = hot.snowman = snowman(); man.position.set(5.2, height(5.2, 3.2), 3.2); man.rotation.y = -Math.PI / 2 - .12; scene.add(man);
  const den = hot.fox = fox(); den.position.set(-1.5, height(-1.5, 9.1) + .02, 9.1); den.rotation.y = Math.PI + .25; den.scale.setScalar(1.25); scene.add(den);
  const burrow = hot.burrow = new THREE.Group(); burrow.position.set(1.75, 0, 8.8); burrow.rotation.y = Math.PI + .1; scene.add(burrow);
  { const g = new THREE.SphereGeometry(1.55, 50, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * (noise(p.getX(i) * 1.6 + 4, p.getY(i) * 1.6 + p.getZ(i) * 1.6) - .5); p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * .72, p.getZ(i) * k); } g.computeVertexNormals(); add(g, snow, 0, 0, -1.55, burrow);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.36, 32), new THREE.MeshBasicMaterial({color: 0x05060f})); hole.position.set(0, .35, .05); hole.rotation.x = -.12; burrow.add(hole);
    const rim = new THREE.TorusGeometry(.4, .1, 14, 44), q = rim.attributes.position; for (let i = 0; i < q.count; i++) { const n = 1 + .16 * (noise(q.getX(i) * 6 + 3, q.getY(i) * 6 + 5) - .5); q.setXYZ(i, q.getX(i) * n, q.getY(i) * n, q.getZ(i) * 1.6); } rim.computeVertexNormals(); add(rim, snow, 0, .35, 0, burrow).rotation.x = -.12;
    const r = rabbit(); r.position.set(.04, .13, .17); burrow.add(r); burrow.userData.rabbit = r; }

  // ---------- trails ----------
  for (const k of ALL) trail(scene, k, LEVERS[k].trail[0], height, LEVERS[k].trail[1]);
  // Snow shaken down off the rope.
  const shaken = (() => { const n = 90, m = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 7, 5), snow, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const z = PARKED + (BOTTOM - PARKED) * i / n, x = LINE + (hash(i, 1) + hash(i, 2) - 1) * .16; o.position.set(x, height(x, z) + .008, z); o.scale.setScalar(.5 + 1.3 * hash(i, 3)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; })();

  // ---------- the lift: pylons, ropes and wheels ----------
  const steel = std(0x6f9391, .55, {metalness: .15}), dark = std(0x161b22, .6, {metalness: .6}), wheels = [];
  const between = (a, b, rad, m, to = scene) => { const g = new THREE.CylinderGeometry(rad, rad, a.distanceTo(b), 8), o = add(g, m, 0, 0, 0, to); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; };
  for (const x of [LINE, BACK]) for (let i = 1; i < ROPE.length; i++) between(V(x, ROPE[i - 1][1], ROPE[i - 1][0]), V(x, ROPE[i][1], ROPE[i][0]), .016, dark).castShadow = false;
  const sheaves = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); add(box(.03, .07, .62), steel, .06, .02, 0, g); between(V(.06, .02, 0), V(.06, .2, 0), .02, steel, g); for (const q of [-.24, 0, .24]) { const w = add(new THREE.CylinderGeometry(.09, .09, .05, 22), dark, 0, -.105, q, g); w.rotation.z = Math.PI / 2; w.position.y = -.1 + .0 * q; const cap = add(new THREE.CylinderGeometry(.03, .03, .062, 12), std(theme.red, .5), 0, -.1, q, g); cap.rotation.z = Math.PI / 2; } return g; };
  const pylon = (px, z) => { const y = ropeAt(z), h = y + .3, g0 = height(px, z) - .2; add(new THREE.CylinderGeometry(.075, .13, h - g0, 14), steel, px, (h + g0) / 2, z - .12); const l = Math.min(px, BACK) - .2, w = LINE + .3 - l; add(box(w, .11, .12), steel, l + w / 2, h, z - .06); { const c = new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2); c.scale(w * .49, .07, .075); add(c, snow, l + w / 2, h + .05, z - .06); } for (const x of [LINE, BACK]) sheaves(x, y + .12, z).rotation.x = .28; add(new THREE.SphereGeometry(.36, 18, 10, 0, TAU, 0, 1.4), snow, px, height(px, z) - .16, z - .1); };
  pylon(BOX.x, -.9); pylon(-.3, -9); pylon(-.3, -20); for (let i = 0; i < 9; i++) add(box(.26, .02, .02), dark, BOX.x, 1.75 + i * .27, -.93); // rungs
  add(new THREE.CylinderGeometry(.08, .13, 3.2, 14), steel, -.3, 1.45, 11.5); { const w = new THREE.Group(); w.position.set(-.3, 3, 11.5); scene.add(w); wheels.push(w); const t = add(new THREE.TorusGeometry(.35, .04, 10, 40), std(theme.red, .5), 0, 0, 0, w); t.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) add(box(.68, .03, .05), steel, 0, 0, 0, w).rotation.y = i * Math.PI / 3; add(new THREE.SphereGeometry(.13, 16, 8, 0, TAU, 0, 1.5), snow, 0, .02, 0, w); }

  // ---------- its chair: slats on a bent frame, facing uphill, hung from the rope ----------
  const lacquer = new THREE.MeshPhysicalMaterial({color: theme.red, roughness: .5, roughnessMap: wear(.55, 1, 9, 9), clearcoat: .45, clearcoatRoughness: .35, emissive: 0x4a0604, emissiveIntensity: .8}), raw = std(0xd2a872, .8, {bumpMap: grain, bumpScale: 2, emissive: 0x5a3d20, emissiveIntensity: .9}), gilt = std(0xd9a94c, .4, {metalness: .6});
  const chair = hot.chair = new THREE.Group(), body = new THREE.Group(); scene.add(chair); chair.add(body); body.position.y = -HANG; const tube = (pts, rad, m = steel) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 48, rad, 10), m, 0, 0, 0, body);
  { const frame = [[-.46, .05], [-.4, -.01], [-.15, -.02], [.08, -.03], [.2, .03], [.25, .2], [.29, .42], [.33, .62]]; for (const x of [-.43, 0, .43]) tube(frame.map(([z, y]) => [x, y, z]), .018);
    for (const z of [-.38, -.27, -.16, -.05, .06]) { const l = add(box(.96, .024, .092), lacquer, 0, .012, z, body); l.rotation.x = .03; } for (const [y, z] of [[.18, .225], [.3, .25], [.42, .272], [.55, .296]]) { const l = add(box(.96, .095, .024), lacquer, 0, y, z, body); l.rotation.x = .19; }
    for (const q of [-1, 1]) tube([[q * .46, .5, .3], [q * .485, .42, .12], [q * .485, .27, -.12], [q * .47, .24, -.34], [q * .455, .04, -.44]], .015);
    // The arm that holds it: up behind the back, over, and on to the rope.
    tube([[0, -.02, .1], [0, .1, .28], [0, .5, .37], [0, .95, .38], [0, 1.4, .26], [0, 1.75, .06], [0, 2.3, 0], [0, HANG - .06, 0]], .026); tube([[-.43, .6, .325], [-.2, .72, .36], [0, .8, .385], [.2, .72, .36], [.43, .6, .325]], .015);
    add(box(.075, .13, .26), dark, 0, HANG, 0, body); add(new THREE.SphereGeometry(.03, 12, 8), gilt, 0, HANG - .1, 0, body);
    const flake = new THREE.Group(); flake.position.set(.24, .553, .312); flake.rotation.x = .19; body.add(flake); for (let i = 0; i < 3; i++) add(box(.007, .08, .005), gilt, 0, 0, 0, flake).rotation.z = i * Math.PI / 3; const other = flake.clone(); other.position.x = -.24; body.add(other);
    const pad = add(box(1.06, .85, .85), new THREE.MeshBasicMaterial(), 0, .3, -.05, body); pad.visible = false; }

  // ---------- the box that works it, on the near pylon ----------
  const panel = hot.box = new THREE.Group(); panel.position.set(BOX.x, BOX.y + .32, BOX.z); scene.add(panel); const face0 = new THREE.Group(); face0.rotation.x = -1.72; panel.add(face0); const C = (g, m, x, y, z) => add(g, m, x, y, z, face0);
  C(box(.56, .035, .54), lacquer, 0, .06, 0); for (const z of [-.255, .255]) C(box(.56, .075, .03), lacquer, 0, .02, z); for (const x of [-.265, .265]) C(box(.03, .075, .5), lacquer, x, .02, 0); C(box(.505, .012, .485), raw, 0, .036, 0);
  add(box(.5, .46, .2), steel, 0, -.02, -.16, panel); add(box(.64, .03, .3), lacquer, 0, .31, -.1, panel); { const c = new THREE.SphereGeometry(1, 24, 10, 0, TAU, 0, Math.PI / 2); c.scale(.32, .1, .16); add(c, snow, 0, .32, -.1, panel); }
  const bulbs = [0xff3a20, 0x59ff8a].map((c, i) => { const m = new THREE.MeshBasicMaterial({color: c}); const b = add(new THREE.SphereGeometry(.024, 14, 10), m, i ? .06 : -.06, .31, .06, panel); b.castShadow = false; return [m, new THREE.Color(c)]; });
  { const wood2 = std(0x8a6244, .85, {bumpMap: grain, bumpScale: 2}); add(box(.76, .6, .58), std(0x2a1c16, .95), 0, -.66, .56, panel); add(box(.8, .035, .62), wood2, 0, -.33, .56, panel); // a crate to lay things on
    for (const y of [-.44, -.6, -.76, -.92]) { add(box(.79, .135, .02), wood2, 0, y, .86, panel); for (const x of [-.39, .39]) add(box(.02, .135, .6), wood2, x, y, .56, panel); } for (const x of [-.36, .36]) add(box(.07, .6, .02), wood2, x, -.67, .875, panel); }
  { const ski = std(0xc58a2c, .4), g = new THREE.BoxGeometry(.085, 1.75, .018, 1, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.max(0, p.getY(i) - .6) / .275; p.setZ(i, p.getZ(i) + .13 * t * t); p.setX(i, p.getX(i) * (1 - .55 * Math.max(0, t - .4))); } g.computeVertexNormals(); for (const q of [-1, 1]) { const o = add(g, ski, -1.78 + q * .06, .72, -1.35); o.rotation.set(-.08, .2, q * -.05); add(box(.09, .16, .05), dark, 0, -.05, .025, o); add(box(.088, .06, .021), std(theme.red, .5), 0, .45, 0, o); } }
  const socketAt = k => V(LEVERS[k].socket[0] * .205, .028, LEVERS[k].socket[1] * .195);
  for (const k of ALL) { const [sx, sz] = LEVERS[k].socket, spot = hot['socket ' + k] = new THREE.Group(), p = socketAt(k); face0.add(spot);
    const face = (g, m, x, y, z) => { const o = add(g, m, x, y, z, spot); o.rotation.x = Math.PI / 2; o.castShadow = false; return o; };
    face(new THREE.RingGeometry(.022, .036, 28), std(0x7a5227), p.x, .0292, p.z); face(new THREE.CircleGeometry(.023, 24), new THREE.MeshBasicMaterial({color: 0x0a0503}), p.x, .0288, p.z);
    const mark = face(new THREE.PlaneGeometry(.15, .15), new THREE.MeshStandardMaterial({map: srgb(canvas(256, 256, g => { g.scale(256, 256); g.translate(.06, .06); g.scale(.88, .88); g.fillStyle = g.strokeStyle = g.shadowColor = '#1d0b04'; g.shadowBlur = 5; PRINTS[k](g); })), transparent: true, roughness: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), sx * .095, .0288, sz * .1); mark.receiveShadow = false;
    const pad = face(new THREE.PlaneGeometry(.26, .25), new THREE.MeshBasicMaterial(), sx * .14, .02, sz * .135); pad.visible = false; }

  // ---------- its levers ----------
  const profile = [[0, .04], [.019, .04], [.019, 0], [.03, -.004], [.031, -.07], [.022, -.085], [.033, -.105], [.022, -.125], [.027, -.19], [.021, -.33], [.029, -.345], [.021, -.36], [.018, -.42], [.024, -.44], [.02, -.452], [0, -.452]].map(([r, y]) => new THREE.Vector2(r, y)), levers = {};
  for (const k of ALL) { const l = levers[k] = hot['lever ' + k] = new THREE.Group(), a = (...q) => add(...q, l); scene.add(l); a(new THREE.LatheGeometry(profile, 24), lacquer, 0, 0, 0); a(new THREE.TorusGeometry(.024, .005, 8, 24), gilt, 0, -.085, 0).rotation.x = Math.PI / 2; a(new THREE.TorusGeometry(.0225, .005, 8, 24), gilt, 0, -.36, 0).rotation.x = Math.PI / 2;
    const pad = a(new THREE.CylinderGeometry(.075, .075, .52, 6), new THREE.MeshBasicMaterial(), 0, -.21, 0); pad.visible = false; }
  { const wool = std(0x2f7a62, 1); const g = new THREE.SphereGeometry(.055, 18, 14); g.scale(1, 1.35, .6); add(g, wool, 0, -.44, 0, levers.boot); const t = new THREE.SphereGeometry(.024, 12, 10); t.scale(1, 1.6, .9); add(t, wool, .055, -.42, 0, levers.boot).rotation.z = .6; add(new THREE.CylinderGeometry(.04, .036, .045, 18), std(0xe9e2d2, 1), 0, -.375, 0, levers.boot);
    const hair = (l, color, n, y0, y1, len) => { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0018, .0012, 1, 4), std(color), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const b = hash(i, 1) * TAU; o.position.set(Math.cos(b) * .029, y0 + (y1 - y0) * hash(i, 2), Math.sin(b) * .029); o.rotation.set((hash(i, 3) - .5) * 2.4, 0, (hash(i, 4) - .5) * 2.4); o.scale.set(1, len * (.6 + .8 * hash(i, 5)), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } l.add(m); };
    hair(levers.fox, 0xe0702a, 70, -.32, -.16, .035); hair(levers.bird, 0xd8bd78, 34, -.34, -.14, .1);
    for (let i = 0; i < 9; i++) { const b = i * 2.4; add(new THREE.SphereGeometry(.011, 8, 6), raw, Math.cos(b) * .019, -.45 + .007 * i, Math.sin(b) * .019, levers.hare); } }

  // Where things stand, worked out afresh from `s` whenever it or the viewpoint changes.
  let ride = 0; // 0 at the bottom, 1 beside the hook
  const along = () => ride ? BOTTOM + (TOP - BOTTOM) * smooth(ride, 0, 1) : s.open && runs() ? -1.6 : PARKED + (BOTTOM - PARKED) * count(1) / 4, seatY = () => ropeAt(along()) - HANG;
  const homes = { // world position and rotation of each lever, where its taker left it
    boot: () => { const p = man.localToWorld(V(-.3, 1.2, .08)); return [p, new THREE.Euler(0, man.rotation.y, -2.05, 'YXZ')]; },
    fox: () => [den.localToWorld(V(-.34, .05, .36)), new THREE.Euler(0, den.rotation.y - .18, 1.5, 'YXZ')],
    hare: () => [burrow.localToWorld(V(-.24, .22, .38)), new THREE.Euler(0, burrow.rotation.y, 1.25, 'YXZ')],
    bird: () => [tree.localToWorld(V(.45, 3.02, -.02)), new THREE.Euler(-2.6, 0, 0, 'XYZ')]};
  let was = '', wiggle = 0, hum, creak = 14, tune = 5;
  function arrange(view) {
    const near = view === 'box', k = JSON.stringify(s) + near + ride; if (k === was) return; was = k; scene.updateMatrixWorld();
    const z = along(); chair.position.set(LINE, ropeAt(z), z); chair.rotation.y = ride || runs() ? (s.open && !ride ? .3 : 0) : .6 - .12 * count(1);
    for (const n of ALL) { const l = levers[n], v = s.levers[n]; (v === 2 ? face0 : scene).add(l); l.visible = v !== 1 || near;
      if (v === 0) { const [p, r] = homes[n](); l.position.copy(p); l.rotation.copy(r); }
      else if (v === 1) { const i = ALL.indexOf(n); l.position.set(BOX.x - .255 + .17 * i, BOX.y + .05 + (s.held === n ? .13 : 0), BOX.z + .4 + (s.held === n ? -.04 : 0)); l.rotation.set(-Math.PI / 2 + (s.held === n ? .25 : .04), 0, (i - 1.5) * .07, 'XYZ'); }
      else { l.position.copy(socketAt(n)); l.rotation.set(LEVERS[n].socket[1] * -.06, 0, LEVERS[n].socket[0] * .06); } }
    shaken.count = Math.round(90 * Math.min(1, count(1) / 4)); bulbs.forEach(([m, c], i) => m.color.copy(c).multiplyScalar(!!i === runs() ? 2.2 : .12)); hum?.fade(runs() ? .3 : 0);
    key.visible = !s.key; doorway.visible = s.open; moon.shadow.needsUpdate = true; }

  // ---------- what the player does ----------
  const chime = (...f) => f.forEach((x, i) => sound.note(x, .09, 1.6, {at: i * .11})), wood = () => { sound.tone(210, .16, .12, 'triangle', 150); sound.hiss(.12, .06, 900, 2); };
  const take = k => () => { s.levers[k] = 1; wood(); chime(523, 784); if (k === 'bird') { sound.tone(2600, .05, .1, 'sine', 3600); setTimeout(() => sound.tone(3100, .05, .14, 'sine', 2400), 150); } say(LEVERS[k].took); };
  const hold = k => () => { s.held = s.held === k ? '' : k; wood(); if (s.held) say(LEVERS[k].from); };
  const fit = k => () => { if (s.levers[k] === 2) return say('That lever is firm.'); if (!s.held) { sound.hiss(.1, .08, 500); return say(count(1) > count(2) ? 'An empty socket, with a mark beside it.' : 'An empty socket, with a mark beside it. Somebody left a mark like that in the snow.'); }
    if (s.held !== k) { s.held = ''; wiggle = 1; wood(); setTimeout(wood, 170); return say('It goes in, wobbles, and drops out again. Not this one.'); }
    s.levers[k] = 2; s.held = ''; wood(); chime(...[392, 523, 659, 784].slice(0, count(2))); if (runs()) { chime(523, 659, 784, 1047); sound.tone(48, .2, 2.4, 'sawtooth', 66); go('chair'); } else say(['', 'It fits as if it had never been away.', 'Two.', 'Three. Somewhere overhead a wheel clicks.'][count(2)]); };
  const push = () => { wiggle = 1; sound.tone(190, .1, .5, 'triangle', 140); say(seatY() > 1.1 ? 'Your fingertips just reach it. It swings, and settles.' : 'You sit, and swing a little. The lift is not running. You get off again.'); };
  const tryDoor = () => { if (s.key) { s.open = true; sound.hiss(.2, .1, 1800, 3); setTimeout(() => sound.tone(95, .16, 1.4, 'sawtooth', 70), 250); chime(392, 494, 587, 784); say('The key turns. Past the door it is dark and warm, and snowing there too.'); } else { sound.tone(120, .2, .12, 'square', 80); setTimeout(() => sound.tone(110, .16, .12, 'square', 75), 140); say('Locked. The handle rattles, and a little snow falls off the frame.'); } };

  // ---------- hints ----------
  const missing = () => ALL.find(k => !s.levers[k]), step = (n, soft, plain) => n ? plain : soft;
  /** From one of the four facings: which way next, and what to notice. */
  function around(facing) { return n => {
    const TURN = {north: {east: 'right', west: 'left', south: 'right'}, east: {north: 'left', south: 'right', west: 'right'}, south: {east: 'left', west: 'right', north: 'right'}, west: {north: 'right', south: 'left', east: 'left'}}[facing], to = (dir, thing, soft, plain) => facing === dir ? {line: step(n, soft, plain), toward: thing} : {line: step(n, ...{north: ['Behind you the lamp hums.', 'The chair and the door are the other way.'], east: ['Boot prints go off to one side.', 'Follow the boot prints round.'], south: ['Two trails run past you, and on behind.', 'Whoever made those trails went behind you.'], west: ['Something chirps, over by the old tree.', 'Follow the little three-toed prints round.']}[dir]), toward: TURN[dir]};
    if (!s.seen) return to('north', 'box', 'A small red light is on, over by the pylon.', 'The box under the red light is worth a closer look.');
    const k = missing(); if (k === 'boot') return to('east', 'snowman', 'The boot prints stop at the snowman. One of its arms is very red.', 'That arm is not really an arm.'); if (k === 'fox') return to('south', 'fox', 'Two trails cross here. One was made by paws.', 'The paw prints go to something orange, asleep under the lit tree.');
    if (k === 'hare') return to('south', 'burrow', 'The other trail goes in long hops.', 'The hops end at a hole in the snowbank. Something red bars it.'); if (k === 'bird') return to('west', 'tree', 'A chirp, from the old tree.', 'The three-toed prints go to the foot of the tree.');
    if (!runs()) return to('north', 'box', 'You have four levers under your arm. The box on the pylon has none.', 'Four levers, four sockets. They belong in the box.');
    if (!s.key) return to('north', 'chair', 'Something small and gold turns in the lamplight, high up.', 'The lift is running now. It goes up past the key.');
    return to('north', 'door', 'The key is cold in your hand. The door has a keyhole.', s.open ? 'The door is open.' : 'Try the key in the door.'); }; }
  const legHint = (k, soft, plain) => n => s.levers[k] ? {line: 'That is all there is here. The trails go other ways too.', toward: 'down'} : {line: step(n, soft, plain), toward: 'lever ' + k};

  const taken = (k, thing) => s.levers[k] ? {} : {['lever ' + k]: take(k)}, vec = (dx, y, dz) => { const c = place(); return [c.x + dx, y, c.z + dz]; };
  const views = {
    north: {at: P, look: [0, 1.5, -2.5], fov: 62, line: () => s.open ? 'The door stands open. It is still snowing.' : runs() ? 'The cable hums. The chair is waiting at the bottom of the lift.' : count(1) ? 'A lamp, a door, a chairlift. The snow goes on falling.' : 'Snow, and a door with no house. A red chair hangs from a cable. It has no legs, and the lift has stopped.',
      edges: {left: 'west', right: 'east'}, tap: () => ({chair: 'chair', box: () => { s.seen = true; wood(); go('box'); }, door: 'door', ...(s.key ? {} : {key: 'hook'})}), hint: around('north')},
    east: {at: P, look: [6, .95, 3.15], fov: 62, line: 'A snowman. Boot prints go right up to it, and none come back.', edges: {left: 'north', right: 'south'}, tap: () => ({snowman: 'snowman'}), hint: around('east')},
    south: {at: P, look: [.1, .75, 9], fov: 74, line: 'Two trails cross in the snow, and go their own ways.', edges: {left: 'east', right: 'west'}, tap: {fox: 'den', burrow: 'burrow'}, hint: around('south')},
    west: {at: P, look: [-6, 1.6, 2.8], fov: 62, line: 'An old bare tree. Small three-toed prints hop towards it.', edges: {left: 'south', right: 'north'}, tap: {tree: 'trunk'}, hint: around('west')},

    snowman: {at: [3.3, 1.5, 3], look: [5.2, 1, 3.18], fov: 58, line: () => s.levers.boot ? 'The snowman looks pleased with its one arm.' : 'One arm is a stick. The other is a red lever, wearing a mitten.', edges: {down: 'east'}, tap: () => taken('boot'), hint: legHint('boot', 'One of its arms is painted red.', 'The red arm is a lever off the lift. The snowman might not mind.')},
    den: {at: [-1.25, 1.15, 7.5], look: [-1.5, .2, 9.05], fov: 50, line: () => s.levers.fox ? 'The fox sleeps on, a little flatter than before.' : 'The paw prints end at a fox, fast asleep. It has made itself a pillow.', edges: {down: 'south'}, tap: () => taken('fox'), hint: legHint('fox', 'Something red sticks out from under the tail.', 'The fox is sleeping on a lever from the lift. It is a very sound sleeper.')},
    burrow: {at: [1.5, 1, 7.1], look: [1.7, .38, 8.8], fov: 50, line: () => s.levers.hare ? 'Two ears, and a dark hole. The way in is open now.' : 'The long hops end at a burrow. Somebody has barred the door with a red lever.', edges: {down: 'south'}, tap: () => taken('hare'), hint: legHint('hare', 'The bar across the hole is painted red.', 'The bar is a lever from the lift. It is only resting there.')},
    trunk: {at: [-4, 1.5, 2.95], look: [-5.7, .55, 2.65], fov: 60, line: 'The three-toed prints stop at the trunk. Nothing walked away.', edges: {up: 'nest', down: 'west'}, tap: {}, hint: n => s.levers.bird ? {line: 'The tree has nothing more to say.', toward: 'down'} : {line: step(n, 'A flutter, somewhere above you.', 'Whoever made these prints can fly.'), toward: 'up'}},
    nest: {at: [-4.2, 2.45, 2.75], look: [-5.6, 3.12, 2.6], fov: 46, line: () => s.levers.bird ? 'The robin has begun looking for another roof beam.' : 'A robin, and a nest. One of the twigs is much too big.', edges: {down: 'trunk'}, tap: () => taken('bird'), hint: legHint('bird', 'The biggest twig is painted red.', 'That is a lever in the nest. The robin has an eye on you.')},

    chair: {get at() { return [LINE + 1.15, 1.6, along() + 2]; }, get look() { return [LINE, seatY() + .42, along()]; }, fov: 58, line: () => s.key ? 'The chair rocks on its cable.' : runs() ? 'The cable hums and tugs. The seat is just the right height to sit on.' : seatY() > 1.1 ? 'A chairlift with one chair. No legs, and it hangs too high to climb into. There is no snow on the seat.' : 'The chair hangs quite low, rocking a little. There is no snow on the seat.', edges: {left: 'west', right: 'east', down: 'north'}, tap: () => ({chair: runs() ? 'perch' : push}),
      hint: n => s.key ? {line: 'You have the key. The door is past the chair.', toward: 'down'} : runs() ? {line: step(n, 'The seat bumps gently, as if to say hurry up.', 'The lift goes up past the key. Take a seat.'), toward: 'chair'} : {line: step(n, 'The cable runs to a pylon, and the pylon has a box on it.', 'The lift has stopped. The box on the pylon is what works it.'), toward: 'down'}},
    box: {at: [BOX.x + .02, 1.62, BOX.z + 1.62], look: [BOX.x, .81, BOX.z + .3], tall: 50, wide: 36, line: () => runs() ? 'Four levers, and a green light.' : !count(1) ? 'The box that works the lift. Its four levers are gone. A mark is burnt beside each empty socket.' : count(1) > count(2) ? 'Four sockets, four marks. You lay the levers you have found on the crate.' : 'The marks are the same as the prints in the snow.', edges: {left: 'west', right: 'east', down: 'north'},
      tap: () => ({...Object.fromEntries(ALL.filter(k => s.levers[k] === 1).map(k => ['lever ' + k, hold(k)])), ...(runs() ? {} : Object.fromEntries(ALL.map(k => ['socket ' + k, fit(k)])))}),
      hint: n => { if (runs()) return {line: 'The lift is running.', toward: 'down'}; const k = s.held || ALL.find(k => s.levers[k] === 1), rest = {boot: 'the snowman', fox: 'the fox', hare: 'the burrow', bird: 'the nest'};
        if (missing() && !s.held) return {line: step(n, 'Each mark is a print. Prints like these lead away across the snow.', 'Four trails, four marks. Somebody at the end of each trail has a lever.'), toward: 'down'};
        if (!s.held) return {line: step(n, 'Which lever came from whom? Each taker left prints.', `One of these came from ${rest[k]}.`), toward: 'lever ' + k}; return {line: step(n, `This lever came from ${rest[k]}. Think of the prints that led there.`, `The prints that led to ${rest[k]} looked like this mark.`), toward: 'socket ' + k}; }},
    hook: {at: [.45, 1.55, -.95], look: [.75, 2.45, -2.95], fov: 54, line: () => s.key ? 'An empty hook.' : 'A brass key on a red ribbon, higher than you can reach. The chairlift goes right past it.', edges: {down: 'north'}, tap: () => s.key ? {} : {key: () => { sound.hiss(.1, .15, 700); say('You stretch. It is about a chair too high.'); }}, hint: n => ({line: runs() ? 'The lift is running now. It would take you up here.' : step(n, 'If only something would lift you up.', 'The chairlift passes right by the key. It would have to be running.'), toward: 'down'})},
    perch: {get at() { return [LINE, seatY() + .74, along() - .12]; }, get look() { const k = smooth(ride, .45, 1); return [LINE + .02 + .6 * k, seatY() + .62 + (KEY.y + .02 - seatY() - .62) * k, along() - 2 + (KEY.z - along() + 2) * k]; }, fov: 58, sway: .03, line: () => s.key ? 'From up here you can see how far the snow goes. It goes all the way.' : 'You sit. The seat is warm. The ground lets go of your feet.', edges: {down: 'north'}, tap: () => s.key || ride < .85 ? {} : {key: () => { s.key = true; chime(1319, 1568, 2093); say('The ribbon slips off the hook. The key is yours.'); }}, hint: n => s.key ? {line: 'The door below has a keyhole.', toward: 'down'} : ride < .85 ? {line: 'Up you go. Something glints ahead.'} : {line: step(n, 'The key turns on its ribbon, close enough to touch.', 'It is only hanging there.'), toward: 'key'}},
    door: {at: [-1.3, 1.5, -2.35], look: [-1.3, 1.2, -4.6], fov: 58, line: () => s.open ? 'Past the door it is dark and warm, and snowing there too.' : 'A door in a frame, and only trees behind it. There is a keyhole under the handle.', edges: {down: 'north'}, tap: () => ({door: s.open ? 'beyond' : tryDoor}), hint: n => s.open ? {line: 'Snow drifts in over the sill, as if it knew the way.', toward: 'door'} : s.key ? {line: step(n, 'The key is cold, and the keyhole is just its size.', 'The key fits this door.'), toward: 'door'} : {line: step(n, 'The keyhole is brass. So is something hanging by the lamp.', 'The key hangs from the lamp-post.'), toward: 'down'}},
    beyond: {at: [-1.3, 1.5, -3.85], look: [-1.3, 1.42, -6], fov: 60, line: 'You stand on the sill. Somebody has yet to dream the rest.', edges: {left: 'behind', right: 'behind', down: 'door'}, tap: {}, hint: {line: 'Nothing past here yet but the snow. The next dreamer will know.'}},
    behind: {at: [-1.3, 1.5, -3.85], look: [-.2, 1.2, 0], fov: 66, line: 'The clearing, the way you came. One step down, and you are back in the snow.', edges: {left: 'door', right: 'door', down: 'south'}, tap: {}, hint: {line: 'Warm air on the back of your neck, from the doorway.', toward: 'right'}},
  };

  const faces = ['north', 'chair', 'box', 'hook', 'perch', 'behind'];
  let last = '';
  function update(dt, t, view) {
    if (view) ride = view !== 'perch' ? 0 : calm ? 1 : Math.min(1, ride + dt / 8); arrange(last = view || last); past.t.value = t; const ease = 1 - Math.exp(-dt * 2.4), want = s.open ? -1.95 : 0; leaf.rotation.y += (want - leaf.rotation.y) * ease; if (Math.abs(want - leaf.rotation.y) > .01) moon.shadow.needsUpdate = true; spill.intensity += ((s.open ? 7 : 0) - spill.intensity) * ease;
    lampLight.intensity = 26 * (1 + (calm ? 0 : .03 * Math.sin(t * 7) + .03 * Math.sin(t * 11.3)));
    if (!calm) { key.rotation.y = Math.sin(t * .8) * .7; den.scale.y = 1.25 * (1 + .018 * Math.sin(t * 1.5)); const r = tree.userData.robin; r.rotation.y = 1.1 + .5 * Math.sign(Math.sin(t * .9)) * smooth(Math.sin(t * 2.3), .2, .5); burrow.userData.rabbit.rotation.z = .05 * Math.sin(t * 5) * smooth(Math.sin(t * .7), .7, .9); }
    if (wiggle > 0) { wiggle = Math.max(0, wiggle - dt * (last === 'chair' ? .6 : 2)); panel.rotation.z = last === 'box' ? Math.sin(wiggle * 26) * .02 * wiggle : 0; }
    chair.rotation.x = (calm ? 0 : .012 * Math.sin(t * 1.1) + (last === 'perch' ? .01 * Math.sin(t * 2.3) : 0)) + (last === 'chair' ? .07 * wiggle * Math.sin(wiggle * 14) : 0); chair.rotation.z = calm ? 0 : .008 * Math.sin(t * .83); if (runs() && !s.open) for (const w of wheels) w.rotation.y += dt * 1.6;
    if (!sound.on || !view) return;
    if ((tune -= dt) < 0) { const n = [392, 440, 587, 659, 784, 880, 1175][Math.random() * 7 | 0], pan = Math.random() * 1.2 - .6; sound.note(n, .022, 3.5, {pan}); sound.note(n * 2, .008, 2.5, {pan}); if (Math.random() < .5) sound.note(n * 1.5, .014, 3, {at: .35, pan}); tune = 3.5 + Math.random() * 6; }
    if (!faces.includes(view) && (creak -= dt) < 0) { sound.tone(170, .035, .3, 'sawtooth', 125); sound.hiss(.07, .7, 420, 1.5); creak = 16 + Math.random() * 16; } }

  return {scene, update, views, hot, ambience: a => { a.hiss(.05, 380); a.hiss(.012, 2600, 'bandpass', .6); a.drone(98, .02, .07); a.drone(147, .012, .05); hum = a.hiss(0, 130); hum.fade(runs() ? .3 : 0); },
    names: {chair: 'The red chair on the cable', box: 'The box on the pylon', door: 'The door', key: 'The key', snowman: 'The snowman', fox: 'Something orange, asleep', burrow: 'A hole in the snowbank', tree: 'The old tree', 'lever boot': 'The mittened lever', 'lever fox': 'The lever with orange hairs', 'lever hare': 'The nibbled lever', 'lever bird': 'The lever with straw on it', 'socket boot': 'The socket marked with a boot print', 'socket fox': 'The socket marked with a paw print', 'socket hare': 'The socket marked with two long prints and two short', 'socket bird': 'The socket marked with a three-toed print'}};
}
