// The world: everything you can see. Exports build(renderer) -> handles used by main.js.
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

export const WIN = {y: 3.4, r: 3.45, inner: 1.2, z: -8};
const TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a);

/** Unit vector toward a point on the sky, from elevation and azimuth in degrees. */
const sky = (el, az) => { el *= Math.PI / 180; az *= Math.PI / 180;
  return V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); };

// `count` is the puzzle's source of truth: how often each star pulses.
export const STARS = [
  {name: 'large',  dir: sky(17, -7), color: 0xffe3b5, size: .030, glow: 1,   count: 4, hz: 146.8},
  {name: 'medium', dir: sky(6.5, 9), color: 0xff9a52, size: .019, glow: .6,  count: 2, hz: 220},
  {name: 'tiny',   dir: sky(15, 6.5), color: 0xff3a22, size: .0065, glow: .3, count: 5, hz: 440},
];

// ---------- procedural textures ----------
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j,
  u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, y) => .5 * noise(x, y) + .27 * noise(x * 2.1, y * 2.1) + .15 * noise(x * 4.3, y * 4.3) + .08 * noise(x * 9, y * 9);

function canvas(w, h, draw, grain) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  if (grain) { const im = g.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const k = grain(x / w, y / h); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
    g.putImageData(im, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
const srgb = t => (t.colorSpace = THREE.SRGBColorSpace, t);
const tile = (t, x, y) => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t.repeat.set(x, y), t);

// ---------- geometry helpers ----------
/** A soft upholstered box. `push(x,y,z)` may return an offset vector for bulges, dents and tufts. */
function cushion(w, h, d, r, push) {
  const n = s => Math.max(6, Math.round(s * 46));
  let g = new THREE.BoxGeometry(w, h, d, n(w), n(h), n(d));
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = V(), c = V(), uv = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
    v.sub(c); if (v.lengthSq() > 1e-9) v.setLength(Math.min(r, Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)))); v.add(c);
    if (push) v.add(push(v.x, v.y, v.z));
    p.setXYZ(i, v.x, v.y, v.z); uv.push((v.x + v.z) * 3, (v.y + v.z) * 3);
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}

export function build(renderer) {
  const scene = new THREE.Scene(), hot = {};
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };

  // ----- reflections for the metals: a tiny lightbox seen only by the environment map
  { const e = new THREE.Scene(), box = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(0x0b1216);
    box(0xffd9a0, 14, 3, 3, -1.5, 2, -7); box(0x7fb4c8, 1.6, 9, 5, 0, 3, -9); box(0xff9a55, 5, 1.5, 1.5, 3, 1, -7);
    box(0x3a5560, 1, 8, 3, 0, 8, 2); box(0x5a3a20, 1.2, 10, 6, 0, -5, 0);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(e, .04).texture; scene.environmentIntensity = .3; }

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
  const wear = (a, b, su, sv) => canvas(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => a + (b - a) * THREE.MathUtils.smoothstep(fbm(u * su, v * sv), .25, .75));
  const paint = srgb(canvas(1024, 1024, (g, w) => { g.fillStyle = '#45625f'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(${hash(i, j) > .5 ? '90,120,112' : '20,34,36'},${.3 * hash(j, i + 7)})`; g.fillRect(i * 256, j * 512, 256, 512); }
    for (let k = 0; k < 170; k++) { const x = hash(k, 1) * w, y = hash(k, 2) * w; // rust weeping from the seams
      const l = 30 + 170 * hash(k, 3) ** 2, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(96,52,24,${.42 * hash(k, 4)})`); q.addColorStop(1, 'rgba(60,34,20,0)');
      g.fillStyle = q; g.fillRect(x, y, 1 + 7 * hash(k, 5), l); }
  }, (u, v) => .55 + .8 * fbm(u * 9, v * 9)));
  const enamel = (x, y) => new THREE.MeshStandardMaterial({map: tile(paint.clone(), x, y), bumpMap: tile(panelBump.clone(), x, y), bumpScale: 5,
    roughnessMap: tile(wear(.42, .95, 14, 14), x, y), metalness: .35, side: 2});
  const brass = new THREE.MeshStandardMaterial({color: 0xb8863f, metalness: 1, roughness: 1, roughnessMap: tile(wear(.22, .62, 20, 20), 2, 2)});
  const iron = new THREE.MeshStandardMaterial({color: 0x2c3536, metalness: .85, roughness: .55});
  const leatherBump = tile(canvas(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => .45 + .55 * Math.abs(noise(u * 90, v * 90) - noise(u * 60 + 9, v * 60))), 2, 2);
  const leather = new THREE.MeshPhysicalMaterial({color: 0x3f0f0e, roughness: .52, bumpMap: leatherBump, bumpScale: .7, clearcoat: .25, clearcoatRoughness: .5});
  const wood = new THREE.MeshStandardMaterial({color: 0x2a140b, roughness: .35});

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
  add(new THREE.CircleGeometry(1.3, 40), new THREE.MeshBasicMaterial({color: 0, side: 2}), 0, 1.55, 9);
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
  // Worn-polish reflection laid over the stone: blurred, patchy, stronger at grazing angles.
  const mirror = new Reflector(new THREE.PlaneGeometry(FW, 14), {textureWidth: 768, textureHeight: 768, multisample: 0, shader: {name: 'polish',
    uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, wear: {value: tile(wear(.1, 1, 9, 18), 1, 1)}},
    vertexShader: `uniform mat4 textureMatrix; varying vec4 q; varying vec2 u; varying vec3 w; void main(){u=uv;q=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse,wear; varying vec4 q; varying vec2 u; varying vec3 w;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 s=q.xy/q.w; float d=texture2D(wear,u).r, a=h(gl_FragCoord.xy)*6.28; vec3 c=vec3(0.);
        for(int i=0;i<12;i++){float f=float(i)+.5; vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4)*2.2)*sqrt(f/12.)*mix(.004,.016,d); c+=min(texture2D(tDiffuse,s+o).rgb,vec3(6.));}
        float g=dot(normalize(cameraPosition-w),vec3(0.,1.,0.)); float F=mix(.07,.75,pow(1.-g,3.));
        gl_FragColor=vec4(c/12.*F*mix(1.,.35,d),1.);}`}});
  mirror.material.transparent = true; mirror.material.blending = THREE.AdditiveBlending; mirror.material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, .003, -1); scene.add(mirror);

  // ----- rug
  const rug = srgb(canvas(1024, 1024, (g, w) => { const c = w / 2; g.translate(c, c);
    const band = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
    const petals = (n, r, l, wd, col) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); g.beginPath(); g.ellipse(r, 0, l, wd, 0, 0, TAU); g.fill(); g.restore(); } };
    band(510, '#1c1210'); band(494, '#7a2a1e'); petals(48, 470, 11, 11, '#d0a868'); band(446, '#18303a'); petals(32, 405, 32, 13, '#a04a2c'); petals(32, 405, 16, 5, '#e0c088');
    band(362, '#c29a5a'); band(354, '#5e1a18'); petals(16, 275, 66, 27, '#1d3c46'); petals(16, 275, 40, 13, '#c99a56'); g.rotate(TAU / 32); petals(16, 315, 20, 9, '#d8b070'); band(196, '#c29a5a'); band(188, '#18303a'); petals(8, 100, 84, 32, '#8a2f20'); petals(8, 100, 54, 14, '#d8b070'); band(38, '#e0c088'); band(24, '#5e1a18');
  }, (u, v) => (.5 + .65 * fbm(u * 8, v * 8)) * (.8 + .3 * hash(Math.floor(u * 400), Math.floor(v * 400)))));
  { const r = add(new THREE.CylinderGeometry(1.55, 1.57, .025, 90), [new THREE.MeshStandardMaterial({color: 0x2a1512, roughness: 1}), new THREE.MeshStandardMaterial({map: rug, roughness: 1, envMapIntensity: .3}), iron], CX, .013, CZ); r.castShadow = false; }

  // ----- the chair, facing the window
  const chair = new THREE.Group(); chair.position.set(CX, .03, CZ); scene.add(chair); hot.chair = chair;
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
  // contact shadow
  { const t = canvas(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.55, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    const m = add(new THREE.PlaneGeometry(1.5, 1.4), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false}), CX, .03, CZ); m.rotation.x = -Math.PI / 2; m.castShadow = false; }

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

  // ----- light
  const sun = (s, i, size) => { const l = new THREE.DirectionalLight(s.color, i); l.position.copy(s.dir).multiplyScalar(18).add(V(0, 2.5, -2)); l.target.position.set(0, 2.5, -2); l.castShadow = true;
    Object.assign(l.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 36}); l.shadow.mapSize.set(size, size); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 4; l.userData.base = i; scene.add(l, l.target); return l; };
  const suns = [sun(STARS[0], 7.5, 2048), sun(STARS[1], 2.4, 1024)];
  scene.add(new THREE.HemisphereLight(0x5f8894, 0x3a2414, .32));
  const bounce = new THREE.PointLight(0xffc88a, 7, 9, 1.7); bounce.position.set(-.4, .5, -.5); scene.add(bounce); // sunlit floor throwing light back up
  for (const [x, z] of [[-3.95, -4.35], [3.95, 2.3]]) { add(new THREE.CapsuleGeometry(.05, .28, 8, 16), new THREE.MeshStandardMaterial({color: 0x221206, emissive: 0xffa850, emissiveIntensity: 2.2}), x, 2.3, z); const l = new THREE.PointLight(0xffa050, 2.6, 5, 1.8); l.position.set(x * .9, 2.3, z); scene.add(l); }

  // ----- sky: drawn on a far quad-sphere, planet and suns included
  const skyMat = new THREE.ShaderMaterial({side: 1, depthWrite: false, uniforms: {t: {value: 0}, D: {value: STARS.map(s => s.dir)}, C: {value: STARS.map(s => new THREE.Color(s.color))}, S: {value: STARS.map(s => s.size)}, G: {value: STARS.map(s => s.glow)}, P: {value: [0, 0, 0]}},
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d; uniform vec3 D[3],C[3]; uniform float S[3],G[3],P[3],t;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);
        float w=f(v*3.+f(v*4.)*1.4), band=exp(-pow(dot(v,normalize(vec3(.62,.72,.25)))*2.6+(w-.5)*.9-.12,2.)*3.);
        vec3 c=vec3(.004,.008,.013)+band*(vec3(.028,.075,.085)*pow(w,2.)*3.2+vec3(.15,.06,.035)*pow(f(v*7.+2.),4.)*4.);
        for(int k=0;k<3;k++){float s=90.+float(k)*85.; vec3 q=v*s,i=floor(q); float r=h(i+float(k)*7.); if(r>.972-band*.03){vec3 o=vec3(h(i+1.3),h(i+2.7),h(i+4.1))*.6+.2; float m=length(fract(q)-o); c+=mix(vec3(.6,.8,1.),vec3(1.,.8,.55),h(i+9.))*smoothstep(.16,0.,m)*pow(h(i+5.),5.)*3.5;}}
        // planet
        vec3 pc=normalize(vec3(.32,-.78,-1.))*10.; float R=6.35,b=dot(v,pc),e=b*b-dot(pc,pc)+R*R, miss=sqrt(max(0.,dot(pc,pc)-b*b));
        if(b>0.){ if(e>0.){vec3 N=(v*(b-sqrt(e))-pc)/R; float l=dot(N,normalize(D[0]+vec3(0.,.25,.62))); float cl=f(vec3(N.x*3.,N.y*11.,N.z*3.)+f(N*5.)*1.6);
            c=mix(vec3(.05,.13,.14),vec3(.55,.47,.36),smoothstep(.3,.7,cl))*max(0.,l)*1.05; float rim=pow(1.-max(0.,dot(N,-v)),3.5); c+=vec3(.16,.5,.56)*rim*smoothstep(-.15,.5,l)*1.5;}
          else c+=vec3(.16,.5,.56)*exp(-(miss-R)*9.)*.8*smoothstep(-.9,.4,dot(v,D[0])-.5); }
        for(int i=0;i<3;i++){float a=acos(clamp(dot(v,D[i]),-1.,1.)),p=P[i]; vec3 k=C[i];
          c+=k*smoothstep(S[i]*1.12,S[i]*.9,a)*(i==2?9.:14.)*(1.+p*.8);
          c+=k*G[i]*(.0016/(a*a+.0009)*.35+exp(-a*13.)*.42)*(1.+p*1.3);
          c+=k*p*exp(-pow((a-S[i]-.018-.03*(1.-p))/.0045,2.))*(i==2?3.2:1.3); } // a ring breathes outward on each pulse
        gl_FragColor=vec4(c,1.);}`});
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), skyMat); dome.renderOrder = -1; scene.add(dome);

  // ----- dust in the light
  { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (hash(i, 1) - .5) * 6; p[i * 3 + 1] = hash(i, 2) * 5; p[i * 3 + 2] = -7.5 + hash(i, 3) * 12; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {t: skyMat.uniforms.t, px: {value: 1}, L: {value: STARS[0].dir}},
      vertexShader: `uniform float t,px; uniform vec3 L; varying float a; void main(){vec3 p=position; p+=.25*vec3(sin(t*.11+p.y*5.),sin(t*.07+p.x*4.),cos(t*.09+p.x*3.)); vec4 e=modelViewMatrix*vec4(p,1.);
        vec2 q=(p+L*((p.z+8.)/-L.z)).xy-vec2(0.,${WIN.y}); a=smoothstep(3.4,3.2,length(q))*smoothstep(.8,2.5,-e.z)*(.4+.6*sin(t*.5+p.x*40.)); gl_PointSize=px*9./-e.z; gl_Position=projectionMatrix*e;}`,
      fragmentShader: 'varying float a; void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.82,.55)*max(0.,a)*smoothstep(.5,0.,r)*.5,1.);}'});
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); hot.dust = m; }

  return {scene, hot, dials, hatch, hatchLight, lampMat, suns, bounce, sky: skyMat.uniforms, mirror};
}
