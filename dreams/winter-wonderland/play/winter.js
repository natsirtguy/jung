// Things any snowy room of this Dream can use: sky, falling snow, ground, firs, string lights, prints in the snow.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {TAU, V, time, px, noise, fbm, hash, canvas, srgb, tile} from './kit.js';
import {theme} from './theme.js';

/** Dusk: indigo above, rose along the horizon to the north, a blurred moon. */
export function dusk(scene) {
  scene.fog = new THREE.FogExp2(theme.dusk, .032);
  const m = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(vec3(.13,.17,.44),vec3(.018,.03,.13),smoothstep(.1,.85,y));
        float r=.5-.5*v.z; c=mix(c,mix(vec3(.24,.24,.52),vec3(.95,.42,.45),r*r),exp(-y*5.));
        vec2 p=v.xz/(y+.35); float k=n(p*2.)*.6+n(p*4.7)*.4; c+=vec3(.1,.09,.2)*smoothstep(.45,.9,k)*smoothstep(.02,.3,y);
        float m=dot(v,normalize(vec3(.42,.72,-.62))); c+=vec3(.9,.92,1.1)*(smoothstep(.9965,.9985,m)*1.1+pow(max(m,0.),60.)*.28);
        gl_FragColor=vec4(c,1.);}`});
  const o = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), m); o.renderOrder = -1; scene.add(o); return o;
}

/** Falling snow that surrounds the camera wherever it goes. It never stops in this Dream. */
export function snowfall(scene, n = 1500, calm = false) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = hash(i, 3.7);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: time, px, k: {value: calm ? .4 : 1}},
    vertexShader: `uniform float t,px,k; varying float a; void main(){vec3 b=vec3(15.,9.,15.),p=position*b; float s=fract(position.x*91.7);
      p.y-=t*k*(.45+.5*s); p.x+=t*k*.12+.35*sin(t*k*.5+position.z*40.); p.z+=.3*cos(t*k*.4+position.x*50.);
      p=mod(p-cameraPosition+b*.5,b)-b*.5+cameraPosition; vec4 e=viewMatrix*vec4(p,1.); float d=-e.z;
      a=smoothstep(.5,1.4,d)*smoothstep(9.,5.,d)*(.45+.5*s)*step(0.,p.y); gl_PointSize=px*min(20.,(14.+15.*s)/max(d,.1)); gl_Position=projectionMatrix*e;}`,
    fragmentShader: 'varying float a; void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.86,.9,1.),a*smoothstep(.5,.12,r)*.85);}'});
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; scene.add(o); return o;
}

let snow; /** Settled snow, for the ground and for anything it has gathered on. */
export function snowMaterial() {
  if (snow) return snow;
  const bump = tile(canvas(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => .5 + .35 * fbm(u * 9, v * 9) + .15 * hash(Math.floor(u * 512), Math.floor(v * 512))), 1, 1);
  return snow = new THREE.MeshStandardMaterial({color: 0xe4ebf8, roughness: .92, bumpMap: bump, bumpScale: 1.2});
}
/** Ground following height(x, z). */
export function ground(scene, height, size = 60, cx = 0, cz = 0) {
  const g = new THREE.PlaneGeometry(size, size, 170, 170); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { p.setY(i, height(p.getX(i), p.getZ(i))); uv.setXY(i, p.getX(i) * .45, p.getZ(i) * .45); }
  g.computeVertexNormals(); const o = new THREE.Mesh(g, snowMaterial()); o.receiveShadow = true; scene.add(o); return o;
}

/** A fir's worth of drooping boughs with snow along them. About `h` metres tall. */
export function firGeometry(seed, h = 5, r = 1.6, count = 130) {
  const P = [], N = [], C = [], I = [], up = V(0, 1, 0), green = new THREE.Color(0x12302a), white = new THREE.Color(0xe2eaf8), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const t = Math.pow(i / count, .8), a = i * 2.39996 + hash(i, seed) * .7, len = r * (1 - t) ** .85 * (.8 + .4 * hash(seed, i)) + .1, y0 = .5 + t * (h - .5), dir = V(Math.cos(a), 0, Math.sin(a)), side = V(-dir.z, 0, dir.x), base = P.length / 3;
    for (let k = 0; k <= 5; k++) { const s = k / 5, w = len * .34 * (s < .25 ? .5 + s * 2 : (1 - s) * 1.33) * (k % 2 ? 1.25 : .8);
      for (const j of [-1, 0, 1]) { const v = dir.clone().multiplyScalar(len * s).addScaledVector(side, j * w); v.y = y0 + len * (.12 * s - .62 * s * s) - Math.abs(j) * w * .5; P.push(v.x, v.y, v.z);
        const n = dir.clone().multiplyScalar(.55).addScaledVector(side, j * .5).addScaledVector(up, .8).normalize(); N.push(n.x, n.y, n.z);
        c.copy(green).lerp(white, j ? .22 * hash(i * 3 + k, seed + j) : .55 + .45 * hash(i + k, seed)); C.push(c.r, c.g, c.b); }
      if (k) for (const j of [0, 1]) { const q = base + (k - 1) * 3 + j; I.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const paint = (q, hex) => { q.deleteAttribute('uv'); const k = new THREE.Color(hex), a = []; for (let i = 0; i < q.attributes.position.count; i++) a.push(k.r, k.g, k.b); q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return q; };
  const core = paint(new THREE.ConeGeometry(r * .5, h * .9, 9), 0x0a1c1a); core.translate(0, h * .47 + .3, 0); const trunk = paint(new THREE.CylinderGeometry(.09, .14, 1.2, 8), 0x2a1c18); trunk.translate(0, .4, 0);
  return mergeGeometries([g, core, trunk]);
}
/** Firs at [x, y, z, scale] places. */
export function firs(scene, places) {
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .95, side: THREE.DoubleSide}), kinds = [1, 2, 3].map(s => firGeometry(s, 4.6 + s * .4, 1.35 + s * .15)), o = new THREE.Object3D(), out = [];
  kinds.forEach((g, k) => { const mine = places.filter((_, i) => i % 3 === k), f = new THREE.InstancedMesh(g, m, mine.length); mine.forEach(([x, y, z, s], i) => { o.position.set(x, y - .1, z); o.rotation.y = hash(x, z) * TAU; o.scale.setScalar(s); o.updateMatrix(); f.setMatrixAt(i, o.matrix); }); f.castShadow = f.receiveShadow = true; f.frustumCulled = false; scene.add(f); out.push(f); });
  return out;
}

/** Small lights hung at the given points. Most are warm. */
export function lights(scene, points, size = .035) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshBasicMaterial({fog: false}), points.length), o = new THREE.Object3D(), c = new THREE.Color(), hues = [theme.lamp, theme.lamp, 0xffd9a0, 0xff5a4a, theme.lamp, 0x7fd0ff];
  points.forEach((p, i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(hues[i % 6]).multiplyScalar(2.6 + 1.6 * hash(i, 5))); }); m.frustumCulled = false; scene.add(m); return m;
}
/** Points along a wire that sags between a and b. */
export const swag = (a, b, n, sag) => Array.from({length: n}, (_, i) => { const t = (i + .5) / n; return a.clone().lerp(b, t).add(V(0, -sag * 4 * t * (1 - t), 0)); });

// ---------- prints ----------
/** Outlines of prints, in a unit square with the direction of travel upwards. Trails and carvings both draw from these. */
export const PRINTS = {
  bird(g) { g.lineWidth = .085; g.lineCap = 'round'; g.beginPath(); for (const [x, y] of [[.5, .08], [.14, .26], [.86, .26], [.5, .94]]) { g.moveTo(.5, .6); g.lineTo(x, y); } g.stroke(); },
  hare(g) { for (const [x, y, w, h] of [[.27, .27, .1, .22], [.73, .27, .1, .22], [.42, .67, .075, .1], [.56, .87, .075, .1]]) { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill(); } },
  fox(g) { g.beginPath(); g.moveTo(.5, .52); g.bezierCurveTo(.72, .54, .84, .92, .62, .9); g.quadraticCurveTo(.5, .82, .38, .9); g.bezierCurveTo(.16, .92, .28, .54, .5, .52); g.fill();
    for (const [x, y, a] of [[.16, .46, -.4], [.36, .21, -.1], [.64, .21, .1], [.84, .46, .4]]) { g.beginPath(); g.ellipse(x, y, .1, .16, a, 0, TAU); g.fill(); } },
  boot(g) { g.beginPath(); g.moveTo(.5, .04); g.bezierCurveTo(.76, .04, .78, .36, .67, .6); g.lineTo(.33, .6); g.bezierCurveTo(.22, .36, .24, .04, .5, .04); g.fill(); g.beginPath(); g.roundRect(.33, .68, .34, .26, .1); g.fill(); },
};
const pressed = {}; /** A print as pressed into snow, for laying on the ground. */
function pressedTexture(kind) { return pressed[kind] ??= srgb(canvas(256, 256, g => { g.scale(256, 256);
  g.translate(.1, .1); g.scale(.8, .8); for (const [dx, dy, c, b] of [[.03, .04, 'rgba(255,255,255,.75)', 8], [0, 0, 'rgba(34,46,104,.95)', 5]]) { g.save(); g.translate(dx, dy); g.fillStyle = g.strokeStyle = g.shadowColor = c; g.shadowBlur = b; PRINTS[kind](g); g.restore(); } })); }
/** A trail of prints along `path` ([x, z] points). `size` in metres; `every` is the stride; `spread` puts left and right feet apart, together if `pairs`. */
export function trail(scene, kind, path, height, {size, every, spread = 0, pairs = false}) {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, z]) => V(x, 0, z))), n = Math.floor(curve.getLength() / every), spots = [];
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n); for (const s of pairs ? [-1, 1] : [i % 2 ? 1 : -1]) spots.push([p.x - d.z * s * spread, p.z + d.x * s * spread, Math.atan2(-d.x, -d.z) + (hash(i, s) - .5) * .2, s]); }
  const g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({map: pressedTexture(kind), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), spots.length), o = new THREE.Object3D(), turn = new THREE.Quaternion(), e = .1;
  spots.forEach(([x, z, a], i) => { const n = V(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); o.position.set(x, height(x, z) + .012, z); o.quaternion.setFromUnitVectors(V(0, 1, 0), n).multiply(turn.setFromAxisAngle(V(0, 1, 0), a)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return m;
}

/** A limb or twig that narrows along a curve, with snow lying on its upper side. */
export function limb(points, r0, r1, bark = 0x5c4746, snowy = .55) {
  const curve = new THREE.CatmullRomCurve3(points), seg = points.length * 7, g = new THREE.TubeGeometry(curve, seg, 1, 9), p = g.attributes.position, n = g.attributes.normal, C = [], a = new THREE.Color(bark), w = new THREE.Color(0xe2eaf8), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 10) / seg, o = curve.getPointAt(k), r = (r0 + (r1 - r0) * k) * (.85 + .3 * noise(p.getX(i) * 7, p.getY(i) * 3 + p.getZ(i) * 7)); p.setXYZ(i, o.x + n.getX(i) * r, o.y + n.getY(i) * r, o.z + n.getZ(i) * r); c.copy(a).multiplyScalar(.7 + .6 * hash(i, 2)).lerp(w, THREE.MathUtils.smoothstep(n.getY(i), snowy, snowy + .25)); C.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
