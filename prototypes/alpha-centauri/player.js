// The player. Runs any set of rooms: viewpoints, dissolves, input, picture finishing and sound.
// See README.md for what a room returns.
import * as THREE from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {time, px} from './kit.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const val = x => typeof x === 'function' ? x() : x;

export function play({rooms, start, links = {}}) {
  const renderer = new THREE.WebGLRenderer({canvas: $('view'), powerPreference: 'high-performance', preserveDrawingBuffer: true});
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const cam = new THREE.PerspectiveCamera(50, 1, .02, 200), built = {}, saved = {};
  const S = {at: start, started: false, state: saved};

  // ---------- sound: all synthesised ----------
  let ac, out, wet; const beds = {};
  const noise = (s, f) => { const b = ac.createBuffer(2, ac.sampleRate * s, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (f ? f(i / d.length) : 1); } return b; };
  const sound = {
    /** A struck note, optionally sliding to another pitch. */
    tone(f, v, d, type = 'sine', to = f) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); g.connect(wet); o.start(); o.stop(t + d + .05); },
    /** A burst of coloured noise: steps, clicks, rumbles. */
    hiss(v, d, f, q = 1) { if (!ac) return; const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; n.buffer = noise(d); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(g); g.connect(out); g.connect(wet); n.start(); },
  };
  function wake() { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination); const rv = ac.createConvolver(); rv.buffer = noise(4.5, x => (1 - x) ** 3.2); wet = ac.createGain(); wet.gain.value = .55; wet.connect(rv); rv.connect(out); }
  /** Each room has a continuous bed of sound; only the current room's is audible. */
  function ambience(name) { if (!ac) return; if (!beds[name]) { const g = beds[name] = ac.createGain(); g.gain.value = 0; g.connect(out); g.connect(wet);
      const layer = v => { const l = ac.createGain(); l.gain.value = v; l.connect(g); return {fade: (to, s = 2) => l.gain.setTargetAtTime(to, ac.currentTime, s / 3), node: l}; };
      const wobble = (l, v, rate) => { const o = ac.createOscillator(), m = ac.createGain(); o.frequency.value = rate; m.gain.value = v * .6; o.connect(m); m.connect(l.node.gain); o.start(); };
      built[name].ambience?.({
        drone(f, v, rate = .05, type = 'sine') { const l = layer(v), o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(l.node); o.start(); wobble(l, v, rate); return l; },
        hiss(v, f, type = 'lowpass', q = 1) { const l = layer(v), n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = noise(5); n.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); b.connect(l.node); n.start(); return l; }}); }
    for (const [k, g] of Object.entries(beds)) g.gain.setTargetAtTime(k === name ? .5 : 0, ac.currentTime, k === name ? 1.6 : .5); }

  // ---------- rooms and viewpoints ----------
  let lineTimer; function say(t, hold) { const l = $('line'); l.classList.remove('on'); clearTimeout(lineTimer);
    lineTimer = setTimeout(() => { l.textContent = t; l.classList.add('on'); if (!hold) lineTimer = setTimeout(() => l.classList.remove('on'), 7000); }, 500); }
  /** Photograph a scene from a viewpoint {at, look, fov}. The result can be used as a texture anywhere. */
  function snapshot(scene, v, w, h) { const c = new THREE.PerspectiveCamera(v.fov, w / h, .02, 200), t = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8});
    c.position.set(...v.at); c.lookAt(...v.look); c.updateMatrixWorld(); const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); renderer.render(scene, c); renderer.setRenderTarget(was); return t.texture; }
  const game = {renderer, sound, say, snapshot, state: (k, first) => saved[k] ??= first, go: to => go(to)};
  const room = name => built[name] ??= rooms[name](game);
  /** Names are 'view' within the current room or 'room/view'. dream.js may link either to somewhere else. */
  const where = (to, from) => { const id = to.includes('/') ? to : from + '/' + to; return links[id] ?? id; };
  const here = () => { const [r, v] = S.at.split('/'); return {name: r, room: room(r), view: room(r).views[v], v}; };
  function go(to) {
    const g = $('ghost'), src = renderer.domElement; g.width = src.width; g.height = src.height; g.getContext('2d').drawImage(src, 0, 0); // dissolve, as Myst did
    g.style.transition = 'none'; g.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = `opacity ${calm ? .15 : .9}s ease`; g.style.opacity = 0; }));
    arrive(where(to, here().name)); const h = here(); say(val(h.view.line), !h.view.to); sound.hiss(.12, .18, 240);
  }
  function arrive(id) { S.at = id; const h = here(); h.room.update(0, time.value, h.v);
    // An open doorway shows the room it leads to.
    for (const p of h.room.peeks ?? []) { const id = where(p.to, h.name); if (p.done || !val(p.when ?? true) || id.startsWith(h.name + '/')) continue;
      const [r, v] = id.split('/'), o = room(r); o.update(0, time.value, v); p.done = true; p.mesh.material = new THREE.MeshBasicMaterial({map: snapshot(o.scene, {...o.views[v], fov: p.fov ?? 60}, 768, 768)}); p.mesh.material.color.setScalar(p.gain ?? 1); }
    shafts = shaftsFor(h.room); grade.uniforms.ex.value = h.room.exposure ?? .8; place(); menu(); ambience(h.name); }
  let shownMenu = ''; function menu() { const ways = S.started ? val(here().view.to) ?? [] : [], key = S.at + ways.map(w => w[0]); if (key === shownMenu) return; shownMenu = key;
    $('nav').replaceChildren(...ways.map(([t, v]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => go(v); return b; })); $('line').style.bottom = $('nav').offsetHeight + 26 + 'px'; }

  const aim = new THREE.Vector2(), ease = new THREE.Vector2();
  function place() { const v = here().view, a = cam.aspect, rad = Math.PI / 180;
    // `fov` is horizontal; portrait screens keep most of the width by opening the lens vertically.
    // Close-ups can instead give `tall` and `wide`, the angles that must stay in frame.
    cam.fov = v.tall ? Math.max(v.tall, 2 * Math.atan(Math.tan(v.wide / 2 * rad) / a) / rad) : Math.min(88, 2 * Math.atan(Math.tan(v.fov / 2 * rad) / Math.max(a, .62) * (a < 1 ? 1 : Math.min(1, a / 1.5))) / rad);
    const k = v.sway ?? .09, x = v.look[0] - v.at[0], z = v.look[2] - v.at[2], n = Math.hypot(x, z) || 1;
    cam.position.set(v.at[0] - z / n * ease.x * k, v.at[1] + ease.y * k * .5, v.at[2] + x / n * ease.x * k); cam.lookAt(...v.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  function pick(e) { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); const {room, view} = here(); let best;
    for (const [k, act] of Object.entries(view.tap ?? {})) { const h = ray.intersectObject(room.hot[k], true)[0]; if (h && (!best || h.distance < best.d)) best = {d: h.distance, act}; } return best?.act; }
  $('view').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); $('view').style.cursor = S.started && pick(e) ? 'pointer' : 'default'; });
  $('view').addEventListener('click', e => { const act = S.started && pick(e); if (typeof act === 'string') go(act); else if (act) { act(); menu(); } });

  // ---------- picture finishing ----------
  const quad = new FullScreenQuad(), vert = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', half = {type: THREE.HalfFloatType};
  const rt = new THREE.WebGLRenderTarget(4, 4, {...half, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType)}), fog = new THREE.WebGLRenderTarget(4, 4, half), mixed = new THREE.WebGLRenderTarget(4, 4, half);
  let shafts; const shaftMats = new Map();
  // Light shafts: march each view ray, asking the room whether that point can see a sun through its window.
  function shaftsFor(room) { if (!room.shafts) return null; if (!shaftMats.has(room)) { const L = room.shafts.lights, second = L[1] ?? {dir: L[0].dir, tint: [0, 0, 0]};
      shaftMats.set(room, new THREE.ShaderMaterial({vertexShader: vert, uniforms: {z: {value: rt.depthTexture}, inv: {value: new THREE.Matrix4()}, eye: {value: cam.position}, A: {value: L[0].dir}, B: {value: second.dir}, a: {value: new THREE.Vector3(...L[0].tint)}, b: {value: new THREE.Vector3(...second.tint)}, k: {value: new THREE.Vector2(1, 1)}, t: time},
        fragmentShader: `varying vec2 u; uniform sampler2D z; uniform mat4 inv; uniform vec3 eye,A,B,a,b; uniform vec2 k; uniform float t; ${room.shafts.open}
          float h(vec2 p){return fract(52.98*fract(dot(p,vec2(.0671,.00584))));}
          float ph(float c){return .02+min((1.-.2025)/pow(1.2025-.9*c,1.5)*.08,.22)*.31;}
          void main(){vec4 w=inv*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.); vec3 e=w.xyz/w.w-eye; float l=min(length(e),16.); vec3 d=normalize(e);
            float s=l/40., x=s*h(gl_FragCoord.xy); vec2 c=vec2(0.); for(int i=0;i<40;i++){vec3 p=eye+d*x; if(p.z<${(room.shafts.end ?? 99).toFixed(2)}&&p.z>${(room.shafts.start ?? -8).toFixed(2)}) {float m=.8+.4*sin(p.x*1.7+t*.12)*sin(p.y*2.1-t*.09+p.z); c+=vec2(open(p,A),open(p,B))*s*m;} x+=s;}
            gl_FragColor=vec4(a*c.x*ph(dot(d,A))*k.x+b*c.y*ph(dot(d,B))*k.y,1.);}`})); } return shaftMats.get(room); }
  const blend = new THREE.ShaderMaterial({vertexShader: vert, uniforms: {a: {value: rt.texture}, b: {value: fog.texture}, p: {value: new THREE.Vector2()}},
    fragmentShader: `varying vec2 u; uniform sampler2D a,b; uniform vec2 p; void main(){vec3 f=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) f+=texture2D(b,u+vec2(i,j)*p*1.3).rgb; gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(30.))+f/9.,1.);}`});
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .75, 1.1);
  const grade = new THREE.ShaderMaterial({vertexShader: vert, uniforms: {a: {value: mixed.texture}, t: {value: 0}, ex: {value: .8}},
    fragmentShader: `varying vec2 u; uniform sampler2D a; uniform float t,ex; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
      vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 c=u-.5; vec3 x=vec3(texture2D(a,u+c*.0016).r,texture2D(a,u).g,texture2D(a,u-c*.0016).b)*ex; x*=1.-dot(c,c)*.95;
        x=aces(x*.82); float l=dot(x,vec3(.3,.6,.1)); x=mix(x+vec3(.0,.006,.009)*(1.-l),x*vec3(1.03,1.,.95),l); x=pow(x,vec3(1./2.2)); x+=(h(gl_FragCoord.xy)-.5)*.022; gl_FragColor=vec4(x,1.);}`});
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); quad.render(renderer); };

  let ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.6);
  function size() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); const x = w * ratio | 0, y = h * ratio | 0;
    rt.setSize(x, y); mixed.setSize(x, y); fog.setSize(x >> 1, y >> 1); bloom.setSize(x, y); blend.uniforms.p.value.set(2 / x, 2 / y); px.value = ratio * h / 700; place(); }

  let prev = 0, slow = 0, settle = 0;
  function frame(now) { const dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; time.value += dt; paint(dt);
    // On weak GPUs, trade sharpness for smoothness.
    slow = slow * .95 + dt * .05; settle += dt; if (settle > 4 && slow > .045 && ratio > .7) { ratio *= .8; slow = settle = 0; size(); }
    requestAnimationFrame(frame); }
  function paint(dt) { const {room, v} = here(); room.update(dt, time.value, S.started ? v : ''); if (!calm) ease.lerp(aim, Math.min(1, dt * 2.5)); place();
    renderer.setRenderTarget(rt); renderer.render(room.scene, cam);
    if (shafts) { shafts.uniforms.inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); shafts.uniforms.k.value.fromArray(room.shafts.gain ?? [1, 1]); draw(shafts, fog); } else { renderer.setRenderTarget(fog); renderer.clear(); }
    draw(blend, mixed); bloom.render(renderer, null, mixed, dt, false); grade.uniforms.t.value = time.value % 7; draw(grade, null); }

  $('sound').onclick = () => { if (!ac) return; const off = ac.state === 'running'; off ? ac.suspend() : ac.resume(); $('sound').textContent = off ? 'Sound off' : 'Sound on'; };
  const begin = () => { S.started = true; $('title').classList.add('gone'); $('sound').hidden = false; };
  $('enter').onclick = () => { begin(); wake(); shownMenu = ''; go(S.at); };

  // Keep a player's place if the page is updated under them.
  const hotReload = window.claude?.hot; hotReload?.snapshot?.(() => S);
  function boot(d) { if (d?.started && d.state && rooms[d.at?.split('/')[0]]) { Object.assign(saved, d.state); S.at = d.at; begin(); }
    arrive(S.at); size(); addEventListener('resize', size); paint(0); $('enter').disabled = false; $('enter').textContent = 'Enter the Dream'; requestAnimationFrame(frame); }
  hotReload?.ready ? hotReload.ready(boot) : boot(hotReload?.data);
  return {S, go, paint, room, cam, time, here}; // handles for the tools
}
