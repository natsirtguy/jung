// Things any room can use: noise, painted textures, soft shapes, common materials, floor polish, dust.
// Nothing here is mandatory. A room only has to return a scene and some viewpoints (see README).
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

export const TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a);
export const time = {value: 0}, px = {value: 1}; // shader uniforms the player keeps up to date

// ---------- procedural textures ----------
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j,
  u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const fbm = (x, y) => .5 * noise(x, y) + .27 * noise(x * 2.1, y * 2.1) + .15 * noise(x * 4.3, y * 4.3) + .08 * noise(x * 9, y * 9);

export function canvas(w, h, draw, grain) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  if (grain) { const im = g.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const k = grain(x / w, y / h); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
    g.putImageData(im, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
export const srgb = t => (t.colorSpace = THREE.SRGBColorSpace, t);
export const tile = (t, x, y) => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t.repeat.set(x, y), t);

// ---------- geometry helpers ----------
/** A soft upholstered box. `push(x,y,z)` may return an offset vector for bulges, dents and tufts. */
export function cushion(w, h, d, r, push) {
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
/** Blotchy greyscale between a and b: worn roughness, patchy polish. */
export const wear = (a, b, su, sv) => canvas(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => a + (b - a) * THREE.MathUtils.smoothstep(fbm(u * su, v * sv), .25, .75));

/** Returns add(geometry, material, x, y, z, parent), which makes a shadowed mesh. */
export function adder(scene) {
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  add.scene = scene; return add;
}

/** What shiny things reflect. Panels are [colour, intensity, width, height, x, y, z], all facing the middle. */
export function lightbox(scene, renderer, ground, panels, intensity) {
  const e = new THREE.Scene(); e.background = new THREE.Color(ground);
  for (const [c, i, w, h, x, y, z] of panels) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(e, .04).texture; scene.environmentIntensity = intensity;
}

let shared; /** Materials that recur between rooms. */
export function materials() {
  if (shared) return shared;
  const brass = new THREE.MeshStandardMaterial({color: 0xb8863f, metalness: 1, roughness: 1, roughnessMap: tile(wear(.22, .62, 20, 20), 2, 2)});
  const iron = new THREE.MeshStandardMaterial({color: 0x2c3536, metalness: .85, roughness: .55});
  const leatherBump = tile(canvas(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); }, (u, v) => .45 + .55 * Math.abs(noise(u * 90, v * 90) - noise(u * 60 + 9, v * 60))), 2, 2);
  const leather = new THREE.MeshPhysicalMaterial({color: 0x3f0f0e, roughness: .52, bumpMap: leatherBump, bumpScale: .7, clearcoat: .25, clearcoatRoughness: .5});
  const wood = new THREE.MeshStandardMaterial({color: 0x2a140b, roughness: .35});
  return shared = {brass, iron, leather, wood};
}

/** Worn-polish reflection to lay over a floor: blurred, patchy, stronger at grazing angles. */
export function polish(w, d, strength = 1) {
  const m = new Reflector(new THREE.PlaneGeometry(w, d), {textureWidth: 768, textureHeight: 768, multisample: 0, shader: {name: 'polish',
    uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, amount: {value: strength}, wear: {value: wear(.1, 1, w * 1.3, d * 1.3)}},
    vertexShader: `uniform mat4 textureMatrix; varying vec4 q; varying vec2 u; varying vec3 w; void main(){u=uv;q=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float amount; uniform sampler2D tDiffuse,wear; varying vec4 q; varying vec2 u; varying vec3 w;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 s=q.xy/q.w; float d=texture2D(wear,u).r, a=h(gl_FragCoord.xy)*6.28; vec3 c=vec3(0.);
        for(int i=0;i<12;i++){float f=float(i)+.5; vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4)*2.2)*sqrt(f/12.)*mix(.004,.016,d); c+=min(texture2D(tDiffuse,s+o).rgb,vec3(6.));}
        float g=dot(normalize(cameraPosition-w),vec3(0.,1.,0.)); float F=mix(.07,.75,pow(1.-g,3.));
        gl_FragColor=vec4(c/12.*F*amount*mix(1.,.35,d),1.);}`}});
  m.material.transparent = true; m.material.blending = THREE.AdditiveBlending; m.material.depthWrite = false;
  m.rotation.x = -Math.PI / 2; m.position.y = .003; return m;
}

/** A soft dark smudge that seats an object on the floor. */
export function blob(add, w, d, x, y, z, dark = .95) {
  const t = canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 10, 64, 64, 64); q.addColorStop(0, `rgba(0,0,0,${dark})`); q.addColorStop(.55, `rgba(0,0,0,${dark * .63})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const m = add(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false}), x, y, z); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; return m;
}

/** A sun: parallel light from direction `dir`, covering `span` metres around `at`. */
export function sunlight(scene, dir, color, intensity, at, span, map) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.copy(dir).multiplyScalar(18).add(at); l.target.position.copy(at); l.castShadow = true;
  Object.assign(l.shadow.camera, {left: -span, right: span, top: span, bottom: -span, near: 1, far: 36}); l.shadow.mapSize.set(map, map); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 4;
  l.userData.base = intensity; scene.add(l, l.target); return l;
}

/** Dust that shows only where the sun reaches. `open` is the same GLSL the light shafts use. */
export function dust(scene, n, min, max, open, dir) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) ['x', 'y', 'z'].forEach((k, j) => p[i * 3 + j] = min[k] + hash(i, j + 1) * (max[k] - min[k]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {t: time, px, L: {value: dir}},
    vertexShader: `uniform float t,px; uniform vec3 L; varying float a; ${open} void main(){vec3 p=position; p+=.25*vec3(sin(t*.11+p.y*5.),sin(t*.07+p.x*4.),cos(t*.09+p.x*3.)); vec4 e=modelViewMatrix*vec4(p,1.);
      a=open(p,L)*smoothstep(.8,2.5,-e.z)*(.4+.6*sin(t*.5+p.x*40.)); gl_PointSize=px*9./-e.z; gl_Position=projectionMatrix*e;}`,
    fragmentShader: 'varying float a; void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.82,.55)*max(0.,a)*smoothstep(.5,0.,r)*.5,1.);}'});
  const o = new THREE.Points(g, m); o.frustumCulled = false; scene.add(o); return o;
}
