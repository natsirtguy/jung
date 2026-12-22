// Turns 1 and 2. An abandoned observation deck, a warm chair, three unsteady stars and a locked hatch.
import * as THREE from 'three';
import {TAU, V, hash, fbm, canvas, srgb, tile, wear, adder, lightbox, materials, polish, blob, sunlight, dust} from './kit.js';
import {STARS, toward, addSky, beat} from './sky.js';
import {armchair} from './armchair.js';

const WIN = {y: 3.4, r: 3.45, inner: 1.2, z: -8};
const DIRS = [toward(17, -7), toward(6.5, 9), toward(15, 6.5)];
// Can point p see a sun in direction L through the window's ribs?
const OPEN = `float open(vec3 p,vec3 L){vec2 q=(p+L*((p.z+8.)/-L.z)).xy-vec2(0.,${WIN.y}); float r=length(q),a=mod(atan(q.y,q.x),.7854)-.3927; return smoothstep(${WIN.r - .1},${WIN.r - .2},r)*smoothstep(.05,.1,abs(r-${WIN.inner}))*max(step(r,${WIN.inner}),smoothstep(.04,.09,abs(r*sin(a))));}`;

export default function deck(game) {
  const S = game.state('deck', {dial: [0, 0, 0], open: false}), {tone, hiss} = game.sound;
  const scene = new THREE.Scene(), hot = {}, add = adder(scene), {brass, iron, wood, leather} = materials();
  lightbox(scene, game.renderer, 0x0b1216, [[0xffd9a0, 14, 3, 3, -1.5, 2, -7], [0x7fb4c8, 1.6, 9, 5, 0, 3, -9], [0xff9a55, 5, 1.5, 1.5, 3, 1, -7], [0x3a5560, 1, 8, 3, 0, 8, 2], [0x5a3a20, 1.2, 10, 6, 0, -5, 0]], .3);

  // ----- materials
  const panelBump = canvas(1024, 1024, (g, w) => {
    g.fillStyle = '#999'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 256, y = j * 512, s = hash(i, j + 3);
      g.fillStyle = `rgb(${[0, 0, 0].map(() => 140 + s * 34 | 0)})`; g.fillRect(x + 5, y + 5, 246, 502);
      g.strokeStyle = '#333'; g.lineWidth = 7; g.strokeRect(x + 1, y + 1, 254, 510);
      g.strokeStyle = '#ccc'; g.lineWidth = 2; g.strokeRect(x + 7, y + 7, 242, 498);
      if (s > .55) for (let k = 0; k < 9; k++) { g.fillStyle = '#444'; g.fillRect(x + 60, y + 330 + k * 16, 136, 7); }
      else if (s < .3) { g.strokeStyle = '#555'; g.lineWidth = 5; g.strokeRect(x + 50, y + 80, 156, 150); }
      for (const [a, b] of [[24, 24], [232, 24], [24, 488], [232, 488], [128, 24], [128, 488], [24, 256], [232, 256]]) {
        const q = g.createRadialGradient(x + a, y + b, 1, x + a, y + b, 8); q.addColorStop(0, '#fff'); q.addColorStop(.8, '#bbb'); q.addColorStop(1, '#666');
        g.fillStyle = q; g.beginPath(); g.arc(x + a, y + b, 8, 0, TAU); g.fill(); } }
  }, (u, v) => .9 + .2 * fbm(u * 60, v * 60));
  const paint = srgb(canvas(1024, 1024, (g, w) => { g.fillStyle = '#45625f'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(${hash(i, j) > .5 ? '90,120,112' : '20,34,36'},${.3 * hash(j, i + 7)})`; g.fillRect(i * 256, j * 512, 256, 512); }
    for (let k = 0; k < 170; k++) { const x = hash(k, 1) * w, y = hash(k, 2) * w; // rust weeping from the seams
      const l = 30 + 170 * hash(k, 3) ** 2, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(96,52,24,${.42 * hash(k, 4)})`); q.addColorStop(1, 'rgba(60,34,20,0)');
      g.fillStyle = q; g.fillRect(x, y, 1 + 7 * hash(k, 5), l); }
  }, (u, v) => .55 + .8 * fbm(u * 9, v * 9)));
  const enamel = (x, y) => new THREE.MeshStandardMaterial({map: tile(paint.clone(), x, y), bumpMap: tile(panelBump.clone(), x, y), bumpScale: 5,
    roughnessMap: tile(wear(.42, .95, 14, 14), x, y), metalness: .35, side: 2});

  // ----- hull: a barrel vault with a window at one end and a hatch at the other
  const R = 4.6, CY = 3.2, a0 = Math.asin(-CY / R) - .02, sweep = Math.PI - 2 * a0;
  { const g = new THREE.CylinderGeometry(R, R, 14, 96, 1, true, 0, sweep); g.rotateX(-Math.PI / 2); g.rotateZ(a0 + Math.PI / 2 - 0);
    // Rebuild positions explicitly: angle a runs from the right floor edge over the top to the left.
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const a = a0 + uv.getX(i) * sweep; p.setXYZ(i, Math.cos(a) * R, CY + Math.sin(a) * R, -8 + 14 * uv.getY(i)); uv.setXY(i, uv.getY(i), uv.getX(i)); }
    g.computeVertexNormals(); add(g, enamel(2, 3)); }
  for (let i = 0; i <= 6; i++) { const z = -7.7 + i * 2.22, t = add(new THREE.TorusGeometry(R - .05, .13, 10, 90, sweep), i % 2 ? iron : enamel(12, 1), 0, CY, z); t.rotation.z = a0; t.scale.z = 1.5;
    if (i % 2 === 0) { const b = add(new THREE.TorusGeometry(R - .19, .022, 8, 90, sweep), brass, 0, CY, z); b.rotation.z = a0; } }
  const pipe = (pts, r, m) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 10), m);
  for (const s of [-1, 1]) { [[.55, .07, iron], [.78, .045, brass], [.95, .03, iron]].forEach(([y, r, m]) => { const x = s * (Math.sqrt(R * R - (y - CY) ** 2) - .17); pipe([V(x, y, -7.9), V(x, y, -2), V(x, y, 6)], r, m); });
    for (let k = 0; k < 3; k++) pipe([V(s * 2.6, 6.75, -6 + k * 3.7), V(s * (2 - k * .2), 5.75 - .3 * hash(k, s), -4.6 + k * 3.7), V(s * 2.6, 6.75, -3.2 + k * 3.7)], .028, iron); }

  // end walls
  const wall = (hy, hr, z) => { const s = new THREE.Shape(); s.absarc(0, CY, R + .1, 0, TAU); const h = new THREE.Path(); h.absarc(0, hy, hr, 0, TAU, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, {depth: .3, bevelEnabled: false, curveSegments: 80}), m = enamel(.25, .25); return add(g, m, 0, 0, z); };
  wall(WIN.y, WIN.r, -8.3); wall(1.55, 1.2, 6);
  const ring = (r, t, y, z, m = brass) => add(new THREE.TorusGeometry(r, t, 14, 120), m, 0, y, z);
  ring(WIN.r, .14, WIN.y, -8); ring(WIN.r - .2, .03, WIN.y, -7.95); ring(WIN.inner, .06, WIN.y, -8);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, m = (WIN.r + WIN.inner) / 2, b = add(new THREE.BoxGeometry(WIN.r - WIN.inner, .085, .16), brass, Math.cos(a) * m, WIN.y + Math.sin(a) * m, -8); b.rotation.z = a;
    add(new THREE.SphereGeometry(.1, 20, 14), brass, Math.cos(a) * WIN.inner, WIN.y + Math.sin(a) * WIN.inner, -7.95); }
  for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; add(new THREE.SphereGeometry(.035, 10, 8), iron, Math.cos(a) * (WIN.r + .24), WIN.y + Math.sin(a) * (WIN.r + .24), -7.99); }

  // ----- hatch
  const hatch = new THREE.Group(); hatch.position.set(0, 1.55, 5.78); scene.add(hatch); hot.hatch = hatch;
  { const disc = add(new THREE.CylinderGeometry(1.34, 1.34, .22, 90), new THREE.MeshStandardMaterial({color: 0x1a2c2e, metalness: .6, roughness: 1, roughnessMap: tile(wear(.3, .75, 12, 12), 1, 1), bumpMap: wear(.85, 1, 60, 60), bumpScale: .8}), 0, 0, 0, hatch); disc.rotation.x = Math.PI / 2;
    const t = (r, w, m, z = -.12) => add(new THREE.TorusGeometry(r, w, 12, 90), m, 0, 0, z, hatch);
    t(1.3, .06, brass); t(.95, .03, brass); t(.42, .045, brass, -.3); add(new THREE.CylinderGeometry(.13, .16, .34, 30), brass, 0, 0, -.2, hatch).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .52; const s = add(new THREE.CylinderGeometry(.028, .028, .84, 12), brass, 0, 0, -.3, hatch); s.rotation.z = a; }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(new THREE.CylinderGeometry(.055, .055, .1, 6), iron, Math.cos(a) * 1.12, Math.sin(a) * 1.12, -.14, hatch).rotation.x = Math.PI / 2; } }
  ring(1.25, .09, 1.55, 6, iron);
  add(new THREE.CylinderGeometry(1.2, 1.2, 6, 60, 1, true), new THREE.MeshBasicMaterial({color: 0x010203, side: 1}), 0, 1.55, 9.2).rotation.x = Math.PI / 2;
  const beyond = add(new THREE.CircleGeometry(1.3, 40), new THREE.MeshBasicMaterial({color: 0}), 0, 1.55, 9); beyond.rotation.y = Math.PI; hot.beyond = beyond;
  add(new THREE.BoxGeometry(6.4, .1, .24), brass, 0, .14, 5.8); // the rail it rolls on
  const lampMat = new THREE.MeshStandardMaterial({color: 0x220a04, emissive: 0xff4a1c, emissiveIntensity: 5});
  add(new THREE.SphereGeometry(.07, 20, 14), lampMat, 0, 3.12, 5.9); ring(.1, .025, 3.12, 5.92);
  const hatchLight = new THREE.PointLight(0xff5a28, 5, 6, 1.8); hatchLight.position.set(0, 3.0, 5.4); scene.add(hatchLight);

  // ----- floor: dark stone, brass rings centred on the chair
  const FW = 6.8, CX = .55, CZ = -2.4;
  const floorDraw = metal => (g, w, h) => { const s = w / FW, X = (CX + FW / 2) * s, Y = (CZ + 8) * s;
    g.fillStyle = metal ? '#000' : '#2b3030'; g.fillRect(0, 0, w, h);
    if (!metal) for (let j = 0; j < 14; j++) for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(${hash(i, j) > .5 ? '76,82,78' : '8,12,14'},${.4 * hash(j, i)})`; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = metal ? '#000' : '#0b0e0f'; g.lineWidth = 5; for (let i = 0; i <= 14; i++) { g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); }
    g.strokeStyle = g.fillStyle = metal ? '#fff' : '#b08040';
    for (const [r, l] of [[1.75, .05], [1.9, .018], [2.75, .035], [4.4, .05], [4.55, .018]]) { g.lineWidth = l * s; g.beginPath(); g.arc(X, Y, r * s, 0, TAU); g.stroke(); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = i % 3 ? 1 : 3; g.beginPath(); g.arc(X + Math.cos(a) * 2.33 * s, Y + Math.sin(a) * 2.33 * s, q * .025 * s, 0, TAU); g.fill(); } };
  const floor = add(new THREE.PlaneGeometry(FW, 14), new THREE.MeshStandardMaterial({
    map: srgb(canvas(1024, 2108, floorDraw(false), (u, v) => .6 + .75 * fbm(u * 14, v * 28))), metalnessMap: canvas(1024, 2108, floorDraw(true)), metalness: 1,
    roughnessMap: tile(wear(.3, .8, 9, 18), 1, 1), roughness: 1}), 0, 0, -1);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const mirror = polish(FW, 14); mirror.position.z = -1; scene.add(mirror);

  // ----- rug
  const rug = srgb(canvas(1024, 1024, (g, w) => { const c = w / 2; g.translate(c, c);
    const band = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
    const petals = (n, r, l, wd, col) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); g.beginPath(); g.ellipse(r, 0, l, wd, 0, 0, TAU); g.fill(); g.restore(); } };
    band(510, '#1c1210'); band(494, '#7a2a1e'); petals(48, 470, 11, 11, '#d0a868'); band(446, '#18303a'); petals(32, 405, 32, 13, '#a04a2c'); petals(32, 405, 16, 5, '#e0c088');
    band(362, '#c29a5a'); band(354, '#5e1a18'); petals(16, 275, 66, 27, '#1d3c46'); petals(16, 275, 40, 13, '#c99a56'); g.rotate(TAU / 32); petals(16, 315, 20, 9, '#d8b070'); band(196, '#c29a5a'); band(188, '#18303a'); petals(8, 100, 84, 32, '#8a2f20'); petals(8, 100, 54, 14, '#d8b070'); band(38, '#e0c088'); band(24, '#5e1a18');
  }, (u, v) => (.5 + .65 * fbm(u * 8, v * 8)) * (.8 + .3 * hash(Math.floor(u * 400), Math.floor(v * 400)))));
  { const r = add(new THREE.CylinderGeometry(1.55, 1.57, .025, 90), [new THREE.MeshStandardMaterial({color: 0x2a1512, roughness: 1}), new THREE.MeshStandardMaterial({map: rug, roughness: 1, envMapIntensity: .3}), iron], CX, .013, CZ); r.castShadow = false; }

  // ----- the chair, facing the window
  const chair = armchair(add, {leather, wood, brass}); chair.position.set(CX, .03, CZ); hot.chair = chair; blob(add, 1.5, 1.4, CX, .03, CZ);

  // ----- the dials, set in the right armrest. Marks are drawn from data, so clue and answer can't disagree.
  const plateMap = srgb(canvas(512, 1152, (g, w, h) => { g.fillStyle = '#b58a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2410'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 2; g.strokeRect(32, 32, w - 64, h - 64);
    [66, 38, 13].forEach((r, i) => { const y = 220 + i * 356; g.fillStyle = '#25160a';
      g.beginPath(); g.arc(98, y, r * .72, 0, TAU); g.lineWidth = 7; i === 2 ? g.fill() : g.stroke();
      for (let n = 1; n <= 6; n++) { const a = -Math.PI / 2 + (n - 1) / 6 * TAU, cx = 318 + Math.cos(a) * 142, cy = y + Math.sin(a) * 142;
        for (let k = 0; k < n; k++) { const col = n < 4 ? n : Math.ceil(n / 2), row = Math.floor(k / col), inRow = Math.min(col, n - row * col), rows = Math.ceil(n / col);
          g.beginPath(); g.arc(cx + (k % col - (inRow - 1) / 2) * 17, cy + (row - (rows - 1) / 2) * 17, 6.3, 0, TAU); g.fill(); } } });
  }, (u, v) => .72 + .5 * fbm(u * 12, v * 26)));
  const plate = new THREE.Group(); plate.position.set(.41, .834, -.2); chair.add(plate); hot.plate = plate;
  add(new THREE.BoxGeometry(.17, .016, .3825), [brass, brass, new THREE.MeshStandardMaterial({map: plateMap, metalness: .75, roughness: .42}), brass, brass, brass], 0, 0, 0, plate);
  const knob = new THREE.MeshStandardMaterial({color: 0x9a6c30, metalness: 1, roughness: .38}), cream = new THREE.MeshStandardMaterial({color: 0xfff0cc, emissive: 0xffe2a8, emissiveIntensity: .35, roughness: .5});
  const dials = STARS.map((s, i) => { const d = new THREE.Group(); d.position.set((318 / 512 - .5) * .17, .008, ((220 + i * 356) / 1152 - .5) * .3825); plate.add(d);
    const k = []; for (let j = 0; j <= 96; j++) k.push(j); // knurled edge
    const sh = new THREE.Shape(k.map(j => { const a = j / 96 * TAU, r = .0275 + (j % 2 ? .0004 : -.0004); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
    add(new THREE.ExtrudeGeometry(sh, {depth: .014, bevelSize: .002, bevelThickness: .002, bevelSegments: 3}), knob, 0, 0, 0, d).rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(.0045, .002, .017), cream, 0, .0165, -.015, d);
    add(new THREE.CylinderGeometry(.0095, .011, .008, 30), knob, 0, .018, 0, d);
    d.traverse(o => o.receiveShadow = false);
    const hit = add(new THREE.CylinderGeometry(.05, .05, .04, 16), new THREE.MeshBasicMaterial(), 0, .01, 0, d); hit.visible = false; hit.userData.dial = i; d.userData.hit = hit;
    return d; });

  // ----- light, sky, dust
  const suns = [sunlight(scene, DIRS[0], STARS[0].color, 7.5, V(0, 2.5, -2), 7, 2048), sunlight(scene, DIRS[1], STARS[1].color, 2.4, V(0, 2.5, -2), 7, 1024)];
  scene.add(new THREE.HemisphereLight(0x5f8894, 0x3a2414, .32));
  const bounce = new THREE.PointLight(0xffc88a, 7, 9, 1.7); bounce.position.set(-.4, .5, -.5); scene.add(bounce); // sunlit floor throwing light back up
  for (const [x, z] of [[-3.95, -4.35], [3.95, 2.3]]) { add(new THREE.CapsuleGeometry(.05, .28, 8, 16), new THREE.MeshStandardMaterial({color: 0x221206, emissive: 0xffa850, emissiveIntensity: 2.2}), x, 2.3, z); const l = new THREE.PointLight(0xffa050, 2.6, 5, 1.8); l.position.set(x * .9, 2.3, z); scene.add(l); }
  const pulse = addSky(scene, DIRS); dust(scene, 420, V(-3, 0, -7.5), V(3, 5, 4.5), OPEN, DIRS[0]);

  // ----- playing it
  const shown = [0, 0, 0], last = [-1, -1, -1]; let roll = S.open ? 1 : 0;
  function turn(i) { if (S.open) return; S.dial[i] = (S.dial[i] + 1) % 6; hiss(.25, .05, 2600, 3); tone(620 - i * 90, .05, .09, 'triangle');
    if (STARS.every((s, k) => S.dial[k] + 1 === s.count)) { S.open = true; game.say('Behind you, something heavy begins to roll.');
      tone(41, .4, 5.4, 'sawtooth', 33); hiss(.8, 5, 95, .7); setTimeout(() => { tone(58, .5, 1.4, 'sine', 34); hiss(.5, .3, 300); }, 4900); } }
  dials.forEach((d, i) => hot['dial' + i] = d.userData.hit);
  const rattle = () => { if (S.open) return; tone(82, .3, .5, 'sine', 48); hiss(.2, .12, 420); game.say('It will not move. Something else is holding it.'); };

  return {scene, hot, dials, exposure: .8,
    shafts: {open: OPEN, end: 6, lights: [{dir: DIRS[0], tint: [.2, .156, .1]}, {dir: DIRS[1], tint: [.14, .063, .028]}]},
    names: {plate: 'dials in the armrest', beyond: 'open hatch', dial0: 'dial with the large mark', dial1: 'dial with the medium mark', dial2: 'dial with the tiny mark'},
    views: {
      entry: {at: [-1.15, 1.6, 4.3], look: [.12, 2.35, -8], fov: 62, line: 'An observation deck, long abandoned. Someone has left a chair facing the suns.', edges: {left: 'hatch', right: 'hatch'}, tap: {chair: 'chair'},
        hint: () => S.open ? {line: 'Cold air moves on the back of your neck.', toward: 'right'} : {line: 'Leather creaks, as if someone in the chair had shifted their weight.', toward: 'chair'}},
      chair: {at: [-1.0, 1.38, -4.95], look: [.62, .93, -1.6], fov: 58, line: 'Dust on everything except the chair. The leather is still warm.', edges: {left: 'entry', right: 'entry', down: 'entry'}, tap: {plate: 'seat', chair: 'seat', hatch: 'hatch'},
        hint: () => S.open ? {line: 'Air stirs from the far end of the deck.', toward: 'hatch'} : {line: 'The dent in the seat is about your size.', toward: 'chair'}},
      seat:  {at: [.55, 1.32, -2.75], look: [.42, 2.75, -8], fov: 82, line: 'From here you can see all three stars. They are not steady.', edges: {left: 'hatch', right: 'hatch', down: 'dials'},
        hint: n => S.open ? {line: 'Behind you, the rolling has stopped.', toward: 'right'} : n ? {line: 'You hear a small clicking below your right hand.', toward: 'down'} : {line: 'Each star chimes to its own count, rests, and begins again.'}},
      dials: {at: [.945, 1.4, -2.58], look: [.945, .864, -2.6], tall: 43, wide: 26, sway: .015, line: 'Three dials, set where a hand would rest.', edges: {up: 'seat'}, tap: {dial0: () => turn(0), dial1: () => turn(1), dial2: () => turn(2)},
        hint: n => S.open ? {line: 'The dials have gone still. Air moves above you.', toward: 'up'} : n ? {line: 'One of the dials trembles, not yet content.', toward: 'dial' + STARS.findIndex((s, i) => S.dial[i] + 1 !== s.count)} : {line: 'Large, medium, tiny. Something above you is chiming in the same three sizes.', toward: 'up'}},
      hatch: {at: [-.55, 1.6, .9], look: [.1, 1.62, 6], fov: 66, line: () => S.open ? 'The hatch has rolled aside.' : 'A round hatch. The wheel will not turn.', edges: {left: 'entry', right: 'entry'}, tap: () => S.open ? {beyond: 'dark'} : {hatch: rattle},
        hint: () => S.open ? {line: 'Something is breathing out of the dark. It smells of home.', toward: 'beyond'} : {line: 'The hatch is listening for something. Behind you, leather creaks.', toward: 'left'}},
      // A loose end. dream.js decides where it leads; unlinked, the next dreamer still has it to use.
      dark:  {at: [0, 1.55, 3.7], look: [0, 1.52, 9], fov: 62, line: 'It opens onto the dark. What is in there belongs to the next dreamer.', edges: {down: 'hatch'}, hint: {line: 'Nothing in there yet. The deck hums behind you.', toward: 'down'}},
    },
    peeks: [{mesh: beyond, to: 'dark', when: () => S.open}],
    update(dt, t, view) {
      const b = STARS.map((_, i) => beat(i, t)); b.forEach(([v, k], i) => { pulse.value[i] = v; if (k >= 0 && k !== last[i] && view === 'seat') { tone(STARS[i].hz, [.13, .09, .05][i], 1.6); tone(STARS[i].hz * 2.01, .02, 1); } last[i] = k; });
      suns.forEach((l, i) => l.intensity = l.userData.base * (.92 + .22 * b[i][0])); this.shafts.gain = [.92 + .3 * b[0][0], .92 + .3 * b[1][0]];
      dials.forEach((d, i) => { let e = -S.dial[i] * Math.PI / 3 - shown[i]; while (e > .01) e -= TAU; while (e < -TAU + .01) e += TAU; if (Math.abs(e) > Math.PI * 1.9) e = 0; shown[i] += e * Math.min(1, dt * 11); d.rotation.y = shown[i]; });
      if (S.open && roll < 1) roll = Math.min(1, roll + dt / 5); const r = roll * roll * (3 - 2 * roll) * 2.62; hatch.position.x = r; hatch.rotation.z = r / 1.34;
      lampMat.emissive.set(S.open ? 0x7fd8ff : 0xff4a1c); hatchLight.color.set(S.open ? 0x8fdcff : 0xff5a28); hatchLight.intensity = 5 * (S.open ? 1.5 : .85 + .15 * Math.sin(t * 2));
    },
    ambience(bed) { [36.7, 55, 73.6, 110.3].forEach((f, i) => bed.drone(f, [.16, .1, .05, .018][i], .04 + i * .027)); bed.hiss(.07, 260); },
  };
}
