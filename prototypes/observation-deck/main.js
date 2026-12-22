// The player: viewpoints, input, the puzzle, picture finishing and sound.
import * as THREE from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {build, STARS, WIN} from './deck.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer = new THREE.WebGLRenderer({canvas: $('view'), powerPreference: 'high-performance', preserveDrawingBuffer: true});
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const W = build(renderer), cam = new THREE.PerspectiveCamera(50, 1, .02, 200);

// ---------- viewpoints ----------
// at/look in metres; fov is horizontal on wide screens; `to` lists the ways out; `tap` maps objects to actions.
const VIEWS = {
  entry:  {at: [-1.15, 1.6, 4.3], look: [.12, 2.35, -8], fov: 62, line: 'An observation deck, long abandoned. Someone has left a chair facing the suns.', to: [['Turn around', 'hatch']], tap: {chair: 'chair', hatch: 'hatch'}},
  chair:  {at: [-1.0, 1.38, -4.95], look: [.62, .93, -1.6], fov: 58, line: 'Dust on everything except the chair. The leather is still warm.', to: [['Step back', 'entry'], ['Sit down', 'seat']], tap: {plate: 'seat', chair: 'seat', hatch: 'hatch'}},
  seat:   {at: [.55, 1.32, -2.75], look: [.42, 2.75, -8], fov: 82, line: 'From here you can see all three stars. They are not steady.', to: [['Stand up', 'entry'], ['Look down at the armrest', 'dials']], tap: {}},
  dials:  {at: [.945, 1.4, -2.68], look: [.945, .864, -2.6], fov: 0, line: 'Three dials, set where a hand would rest.', to: [['Look up', 'seat']], tap: {}},
  hatch:  {at: [-.55, 1.6, .9], look: [.1, 1.62, 6], fov: 66, line: 'A round hatch. The wheel will not turn.', to: [['Turn around', 'entry']], tap: {hatch: 'hatch'}},
  dark:   {at: [0, 1.55, 3.7], look: [0, 1.52, 9], fov: 62, line: 'It opens onto the dark. What is in there belongs to the next dreamer.', to: [['Step back', 'hatch']], tap: {}},
};
const S = {view: 'entry', dial: [0, 0, 0], open: false, started: false, roll: 0};
const solved = () => STARS.every((s, i) => S.dial[i] + 1 === s.count);

let lineTimer; function say(t, hold) { const l = $('line'); l.classList.remove('on'); clearTimeout(lineTimer);
  lineTimer = setTimeout(() => { l.textContent = t; l.classList.add('on'); if (!hold) lineTimer = setTimeout(() => l.classList.remove('on'), 7000); }, 500); }

function go(name, silent) {
  const g = $('ghost'), src = renderer.domElement; g.width = src.width; g.height = src.height; g.getContext('2d').drawImage(src, 0, 0); // dissolve, as Myst did
  g.style.transition = 'none'; g.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = `opacity ${calm ? .15 : .9}s ease`; g.style.opacity = 0; }));
  S.view = name; place(); menu();
  if (!silent) { say(name === 'hatch' && S.open ? 'The hatch has rolled aside.' : VIEWS[name].line, name === 'dark'); step(); }
}
function menu() { const n = $('nav'); n.replaceChildren(); if (!S.started) return;
  const ways = [...VIEWS[S.view].to]; if (S.view === 'hatch' && S.open) ways.push(['Go through', 'dark']);
  for (const [t, v] of ways) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => go(v); n.append(b); } }

const aim = new THREE.Vector2(), ease = new THREE.Vector2();
function place() { const v = VIEWS[S.view], a = cam.aspect, h = v.fov * Math.PI / 180;
  // Portrait screens keep most of the width by opening the lens vertically.
  cam.fov = Math.min(88, 2 * Math.atan(Math.tan(h / 2) / Math.max(a, .62) * (a < 1 ? 1 : Math.min(1, a / 1.5))) * 180 / Math.PI);
  if (S.view === 'dials') cam.fov = Math.max(43, 2 * Math.atan(.125 / .53 / a) * 180 / Math.PI);
  cam.position.set(...v.at); cam.up.set(0, 1, 0); const k = S.view === 'dials' ? .015 : .09; cam.position.x += ease.x * k; cam.position.y += ease.y * k * .5; cam.lookAt(...v.look); cam.updateProjectionMatrix(); }

// ---------- input ----------
const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
function pick(e) { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam);
  if (S.view === 'dials') { const h = ray.intersectObjects(W.dials.map(d => d.userData.hit)); return h[0] && {dial: h[0].object.userData.dial}; }
  if (S.view === 'hatch' && S.open) { const p = ray.ray.at((5.8 - cam.position.z) / ray.ray.direction.z, new THREE.Vector3()); if (Math.hypot(p.x, p.y - 1.55) < 1.2) return {go: 'dark'}; }
  let best; for (const [k, to] of Object.entries(VIEWS[S.view].tap)) { const h = ray.intersectObject(W.hot[k], true)[0]; if (h && (!best || h.distance < best.d)) best = {d: h.distance, go: to}; } return best; }
$('view').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); $('view').style.cursor = S.started && pick(e) ? 'pointer' : 'default'; });
$('view').addEventListener('click', e => { if (!S.started) return; const h = pick(e); if (!h) return;
  if (h.dial !== undefined) turn(h.dial); else if (h.go === S.view) { knock(); say(S.open ? 'The hatch has rolled aside.' : 'It will not move. Something else is holding it.'); } else go(h.go); });
function turn(i) { if (S.open) return; S.dial[i] = (S.dial[i] + 1) % 6; tick(i);
  if (solved()) { S.open = true; say('Behind you, something heavy begins to roll.'); rumble(); menu(); } }

// ---------- the stars' pulses ----------
/** Brightness 0..1 of star i at time t: `count` beats, then a rest. */
function beat(i, t) { const n = STARS[i].count, gap = 1.05, u = (t + i * 1.7) % (n * gap + 3.2), k = Math.floor(u / gap), f = u - k * gap; return [k < n ? Math.min(1, f * 9) * Math.exp(-f * 4.2) * 1.25 : 0, k < n ? k : -1]; }
const last = [-1, -1, -1];

// ---------- picture finishing ----------
const quad = new FullScreenQuad(), vert = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const half = {type: THREE.HalfFloatType};
const rt = new THREE.WebGLRenderTarget(4, 4, {...half, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType)}), fog = new THREE.WebGLRenderTarget(4, 4, half), mixed = new THREE.WebGLRenderTarget(4, 4, half);
// Light shafts: march each view ray, asking whether that point can see a sun through the window's actual ribs.
const shafts = new THREE.ShaderMaterial({vertexShader: vert, uniforms: {z: {value: rt.depthTexture}, inv: {value: new THREE.Matrix4()}, eye: {value: cam.position}, A: {value: STARS[0].dir}, B: {value: STARS[1].dir}, k: {value: new THREE.Vector2(1, 1)}, t: {value: 0}},
  fragmentShader: `varying vec2 u; uniform sampler2D z; uniform mat4 inv; uniform vec3 eye,A,B; uniform vec2 k; uniform float t;
    float open(vec3 p,vec3 L){vec2 q=(p+L*((p.z+8.)/-L.z)).xy-vec2(0.,${WIN.y}); float r=length(q),a=mod(atan(q.y,q.x),.7854)-.3927; return smoothstep(${WIN.r - .1},${WIN.r - .2},r)*smoothstep(.05,.1,abs(r-${WIN.inner}))*max(step(r,${WIN.inner}),smoothstep(.04,.09,abs(r*sin(a))));}
    float h(vec2 p){return fract(52.98*fract(dot(p,vec2(.0671,.00584))));}
    float ph(float c,float g){return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.08;}
    void main(){vec4 w=inv*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.); vec3 e=w.xyz/w.w-eye; float l=min(length(e),16.); vec3 d=normalize(e); if(d.z<0.) l=min(l,(eye.z+8.)/-d.z);
      float s=l/40., x=s*h(gl_FragCoord.xy); vec2 c=vec2(0.); for(int i=0;i<40;i++){vec3 p=eye+d*x; if(p.z<6.) {float m=.8+.4*sin(p.x*1.7+t*.12)*sin(p.y*2.1-t*.09+p.z); c+=vec2(open(p,A),open(p,B))*s*m;} x+=s;}
      gl_FragColor=vec4(vec3(1.,.78,.5)*c.x*(.022+min(ph(dot(d,A),.45),.22)*.32)*.2*k.x+vec3(1.,.45,.2)*c.y*(.018+min(ph(dot(d,B),.45),.22)*.3)*.14*k.y,1.);}`});
const blend = new THREE.ShaderMaterial({vertexShader: vert, uniforms: {a: {value: rt.texture}, b: {value: fog.texture}, p: {value: new THREE.Vector2()}},
  fragmentShader: `varying vec2 u; uniform sampler2D a,b; uniform vec2 p; void main(){vec3 f=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) f+=texture2D(b,u+vec2(i,j)*p*1.3).rgb; gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(30.))+f/9.,1.);}`});
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .75, 1.1);
const grade = new THREE.ShaderMaterial({vertexShader: vert, uniforms: {a: {value: mixed.texture}, t: {value: 0}, asp: {value: 1}, ex: {value: .8}},
  fragmentShader: `varying vec2 u; uniform sampler2D a; uniform float t,asp,ex; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
    vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 c=u-.5; vec3 x=vec3(texture2D(a,u+c*.0016).r,texture2D(a,u).g,texture2D(a,u-c*.0016).b)*ex; x*=1.-dot(c,c)*.95;
      x=aces(x*.82); float l=dot(x,vec3(.3,.6,.1)); x=mix(x+vec3(.0,.006,.009)*(1.-l),x*vec3(1.03,1.,.95),l); x=pow(x,vec3(1./2.2)); x+=(h(gl_FragCoord.xy)-.5)*.022; gl_FragColor=vec4(x,1.);}`});
const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); quad.render(renderer); };

let ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1.6);
function size() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); const x = w * ratio | 0, y = h * ratio | 0;
  rt.setSize(x, y); mixed.setSize(x, y); fog.setSize(x >> 1, y >> 1); bloom.setSize(x, y); blend.uniforms.p.value.set(2 / x, 2 / y); grade.uniforms.asp.value = w / h; W.hot.dust.uniforms.px.value = ratio * h / 700; place(); }
addEventListener('resize', size);

let clock = 0, prev = 0, slow = 0; const shown = [0, 0, 0];
function frame(now) {
  const dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; clock += dt; paint(dt);
  // On weak GPUs, trade sharpness for smoothness.
  slow = slow * .95 + dt * .05; if (clock > 4 && slow > .045 && ratio > .7) { ratio *= .8; slow = 0; clock = Math.max(clock, 4.01); size(); }
  requestAnimationFrame(frame);
}
function paint(dt) {
  const b = STARS.map((_, i) => beat(i, clock)); b.forEach(([v, k], i) => { W.sky.P.value[i] = v; if (k >= 0 && k !== last[i] && S.view === 'seat' && S.started) chime(i); last[i] = k; });
  W.sky.t.value = shafts.uniforms.t.value = clock; W.suns.forEach((l, i) => l.intensity = l.userData.base * (.92 + .22 * b[i][0])); shafts.uniforms.k.value.set(.92 + .3 * b[0][0], .92 + .3 * b[1][0]);
  W.dials.forEach((d, i) => { let e = -S.dial[i] * Math.PI / 3 - shown[i]; while (e > .01) e -= Math.PI * 2; while (e < -Math.PI * 2 + .01) e += Math.PI * 2; if (Math.abs(e) > Math.PI * 1.9) e = 0; shown[i] += e * Math.min(1, dt * 11); d.rotation.y = shown[i]; });
  if (S.open && S.roll < 1) S.roll = Math.min(1, S.roll + dt / 5); const r = S.roll * S.roll * (3 - 2 * S.roll) * 2.62; W.hatch.position.x = r; W.hatch.rotation.z = r / 1.34;
  W.lampMat.emissive.set(S.open ? 0x7fd8ff : 0xff4a1c); W.hatchLight.color.set(S.open ? 0x8fdcff : 0xff5a28); W.hatchLight.intensity = 5 * (S.open ? 1.5 : .85 + .15 * Math.sin(clock * 2));
  if (!calm) ease.lerp(aim, Math.min(1, dt * 2.5)); place(); cam.updateMatrixWorld();
  renderer.setRenderTarget(rt); renderer.render(W.scene, cam);
  shafts.uniforms.inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); draw(shafts, fog); draw(blend, mixed);
  bloom.render(renderer, null, mixed, dt, false); grade.uniforms.t.value = clock % 7; draw(grade, null);
}

// ---------- sound: all synthesised ----------
let ac, out, wet;
function noiseBuf(s, f) { const b = ac.createBuffer(2, ac.sampleRate * s, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (f ? f(i / d.length) : 1); } return b; }
function wake() { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination); const rv = ac.createConvolver(); rv.buffer = noiseBuf(4.5, x => (1 - x) ** 3.2); wet = ac.createGain(); wet.gain.value = .55; wet.connect(rv); rv.connect(out);
  const bed = ac.createGain(); bed.gain.value = 0; bed.gain.linearRampToValueAtTime(.5, ac.currentTime + 6); bed.connect(out); bed.connect(wet);
  [36.7, 55, 73.6, 110.3].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); o.frequency.value = f; g.gain.value = [.16, .1, .05, .018][i]; l.frequency.value = .04 + i * .027; m.gain.value = g.gain.value * .6; l.connect(m); m.connect(g.gain); o.connect(g); g.connect(bed); o.start(); l.start(); });
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf(5); n.loop = true; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = .07; n.connect(f); f.connect(g); g.connect(bed); n.start(); }
function tone(f, v, d, type = 'sine', to = f) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); g.connect(wet); o.start(); o.stop(t + d + .05); }
function hiss(v, d, f, q = 1) { if (!ac) return; const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; n.buffer = noiseBuf(d); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(g); g.connect(out); g.connect(wet); n.start(); }
const chime = i => { tone(STARS[i].hz, [.13, .09, .05][i], 1.6); tone(STARS[i].hz * 2.01, .02, 1); };
const step = () => hiss(.12, .18, 240), tick = i => { hiss(.25, .05, 2600, 3); tone(620 - i * 90, .05, .09, 'triangle'); }, knock = () => { tone(82, .3, .5, 'sine', 48); hiss(.2, .12, 420); };
function rumble() { tone(41, .4, 5.4, 'sawtooth', 33); hiss(.8, 5, 95, .7); setTimeout(() => { tone(58, .5, 1.4, 'sine', 34); hiss(.5, .3, 300); }, 4900); }

$('sound').onclick = () => { if (!ac) return; const off = ac.state === 'running'; off ? ac.suspend() : ac.resume(); $('sound').textContent = off ? 'Sound off' : 'Sound on'; };
$('enter').onclick = () => { S.started = true; $('title').classList.add('gone'); $('sound').hidden = false; wake(); go('entry'); };

// ---------- start; keep a player's place if the page is updated under them ----------
window.claude?.hot?.snapshot?.(() => ({view: S.view, dial: S.dial, open: S.open, started: S.started}));
function start(d) { if (d?.started) { Object.assign(S, {view: VIEWS[d.view] ? d.view : 'entry', dial: d.dial, open: d.open, started: true, roll: d.open ? 1 : 0}); $('title').classList.add('gone'); menu(); }
  size(); paint(0); $('enter').disabled = false; $('enter').textContent = 'Enter the Dream'; requestAnimationFrame(frame); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
window.dream = {pulses: () => STARS.map((_, i) => beat(i, clock)[0]), S, go, paint, VIEWS, W, cam, turn, tick(s) { clock += s; }}; // handles for the automated walkthrough
