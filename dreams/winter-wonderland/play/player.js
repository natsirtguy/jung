// The player. Runs any set of rooms: viewpoints, dissolves, input, picture finishing and sound.
// See .claude/skills/build-dream/engine.md for what a room returns.
import * as THREE from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {time, px} from './kit.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, text) => Object.assign(document.createElement(tag), {textContent: text});
const val = x => typeof x === 'function' ? x() : x;
const EDGES = {left: 'Turn left', right: 'Turn right', up: 'Look up', down: 'Look down or step back'};

/** `about` is what the rooms menu says, a room at a time in the order they were made: {name, by, entry}, where `entry` is the viewpoint it leads to.
 *  `facts` are the public facts, one for each turn in turn order: {by, fact}. Players can read them all from the start.
 *  `state` is how things stand at `start`, by room. With ?at= in the address, everything is untouched instead.
 *  `end` is {at, next}: the newest room's loose end, where a card says the Dream stops for now, and who has the next turn. */
export function play({rooms, start, theme, about = {}, facts = [], links = {}, state = {}, end}) {
  for (const k of ['font', 'ink', 'night']) document.documentElement.style.setProperty('--' + k, theme[k]);
  const finished = state, at = new URLSearchParams(location.search).get('at'); if (rooms[at?.split('/')[0]]) { start = at; state = {}; }
  // The menu lists only rooms the player has reached. Those made before the one the page opens in count, unless everything is untouched.
  const order = Object.keys(about), reached = start === at ? [] : order.slice(0, order.indexOf((links[start] ?? start).split('/')[0]) + 1);
  const renderer = new THREE.WebGLRenderer({canvas: $('view'), powerPreference: 'high-performance', preserveDrawingBuffer: true});
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const cam = new THREE.PerspectiveCamera(50, 1, .02, 200), built = {}, saved = {}, asked = {};
  const S = {at: start, started: false, state: saved, reached};

  // ---------- sound: all synthesised ----------
  let ac, out, wet; const beds = {};
  const noise = (s, f) => { const b = ac.createBuffer(2, ac.sampleRate * s, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (f ? f(i / d.length) : 1); } return b; };
  const sound = {
    /** Whether the player can hear anything. */
    get on() { return ac?.state === 'running'; },
    /** The sound's own clock, in seconds. For keeping music in time. */
    get now() { return ac?.currentTime ?? 0; },
    /** A struck note, optionally sliding to another pitch. */
    tone(f, v, d, type = 'sine', to = f) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); g.connect(wet); o.start(); o.stop(t + d + .05); },
    /** A note for music: starts `at` seconds from now, swells over `attack` and fades by `d`. Silent, not queued, while the sound is off. */
    note(f, v, d, {type = 'sine', at = 0, attack = .015, pan = 0} = {}) { if (ac?.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; p.pan.value = pan; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + attack + d); o.connect(g); g.connect(p); p.connect(out); p.connect(wet); o.start(t); o.stop(t + attack + d + .05); },
    /** A plucked string: two strings a hair apart, struck near one end and left to ring (Karplus and Strong's way), worked out once for each pitch and then kept.
     *  As loud as a `note` of the same `v`. It rings by itself, the deep ones longest, and is stopped after `d`. `cut` softens whatever is above that many hertz. Silent, not queued, while the sound is off. */
    pluck: (kept => {
      const string = f => { const R = ac.sampleRate, ring = Math.min(2.8, Math.max(1.4, 520 / f)), L = Math.ceil(R * ring * .8), b = ac.createBuffer(1, L, R), y = b.getChannelData(0), fall = (t, k) => 10 ** (-3 * k / t);
        // Each turn round the loop loses a little, and the high parts lose most. The last filter makes the loop exactly one wave long, between samples too.
        for (const [h, by] of [[f, 1], [f * 1.0012, .4]]) { const w = 2 * Math.PI * h / R, top = 2 * Math.PI * 3000 / R, p = Math.min(.249, (1 - fall(.55, 1 / h) ** 2) / (2 - 2 * Math.cos(top))), s = (1 - Math.sqrt(1 - 4 * p)) / 2, late = Math.atan2(s * Math.sin(w), 1 - s + s * Math.cos(w)) / w;
          const n = Math.floor(R / h - late - .5), a = (R / h - late - n) * w, c = Math.sin((w - a) / 2) / Math.sin((w + a) / 2), keep = Math.min(.99999, fall(ring, 1 / h) / Math.hypot(1 - s + s * Math.cos(w), s * Math.sin(w))), loop = new Float64Array(n);
          let e = 0, x1 = 0, l1 = 0, a1 = 0; for (let k = 0; k < 2 * n; k++) { const i = k % n; e += .4 * ((i < n * .19 ? .81 : -.19) + (Math.random() - .5) * .12 - e); loop[i] = e; }
          for (let i = 0, j = 0; i < L; i++) { const x = loop[j], l = (1 - s) * x + s * x1; a1 = c * (l - a1) + l1; x1 = x; l1 = l; loop[j] = a1 * keep; y[i] += x * by; if (++j === n) j = 0; } }
        // The wooden body answers at two pitches of its own. Then all are made as loud as each other.
        for (const [at, q, v] of [[196, 2.2, .5], [410, 3, .3]]) { const w = 2 * Math.PI * at / R, r = 1 - w / (2 * q), g = 2 * v * (1 - r) * Math.sin(w); let u = 0, z = 0; for (let i = 0; i < L; i++) { const m = g * y[i] + 2 * r * Math.cos(w) * u - r * r * z; z = u; u = m; y[i] += m; } }
        let sum = 0; const m = R * .15 | 0; for (let i = 0; i < m; i++) sum += y[i] ** 2; const k = .45 / Math.sqrt(sum / m); for (let i = 0; i < L; i++) y[i] *= k * Math.min(1, i / (R * .0008), (L - i) / (R * .1)); return b; };
      return (f, v, d, {at = 0, pan = 0, cut = 0} = {}) => { if (ac?.state !== 'running') return; const t = ac.currentTime + at, n = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); n.buffer = kept[f] ??= string(f); p.pan.value = pan; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .045);
        if (cut) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 0; b.frequency.value = cut; n.connect(b); b.connect(g); } else n.connect(g); g.connect(p); p.connect(out); p.connect(wet); n.start(t); n.stop(t + d + .4); };
    })({}),
    /** A burst of coloured noise: steps, clicks, rumbles. Starts `at` seconds from now. */
    hiss(v, d, f, q = 1, at = 0) { if (!ac) return; const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; n.buffer = noise(d); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(g); g.connect(out); g.connect(wet); n.start(t); },
    /** The hint sound: small clicks from a direction. `pan` is -1 left to 1 right; `height` is 0 low to 1 high. */
    ticks(pan, height) { if (!ac) return; const p = ac.createStereoPanner(); p.pan.value = pan; p.connect(out); p.connect(wet);
      for (const s of [0, .22, .44, .9]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + s; o.type = 'triangle'; o.frequency.setValueAtTime(700 + 1500 * height, t); o.frequency.exponentialRampToValueAtTime(300, t + .05); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(g); g.connect(p); o.start(t); o.stop(t + .08); } },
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
  let lineTimer; function say(t) { const l = $('line'); l.classList.remove('on'); clearTimeout(lineTimer);
    lineTimer = setTimeout(() => { l.textContent = t; l.classList.add('on'); lineTimer = setTimeout(() => l.classList.remove('on'), 7000); }, 500); }
  /** Photograph a scene from a viewpoint {at, look, fov}. The result can be used as a texture anywhere. */
  function snapshot(scene, v, w, h) { const c = new THREE.PerspectiveCamera(v.fov, w / h, .02, 200), t = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8});
    c.position.set(...v.at); c.lookAt(...v.look); c.updateMatrixWorld(); const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); renderer.render(scene, c); renderer.setRenderTarget(was); return t.texture; }
  const game = {renderer, sound, say, snapshot, state: (k, first) => saved[k] ??= {...first, ...state[k]}, go: to => go(to), calm};
  const room = name => built[name] ??= rooms[name](game);
  /** Names are 'view' within the current room or 'room/view'. dream.js may link either to somewhere else. */
  const where = (to, from) => { const id = to.includes('/') ? to : from + '/' + to; return links[id] ?? id; };
  const here = () => { const [r, v] = S.at.split('/'); return {name: r, room: room(r), view: room(r).views[v], v}; };
  /** In a room that `walks`, moves within it are seen as turns and steps, not dissolves, so a player can tell which way they went. */
  let glide = null, alive = -1e9;
  function go(to) {
    const was = {name: here().name, at: cam.position.clone(), turn: cam.quaternion.clone(), fov: cam.fov};
    const g = $('ghost'), src = renderer.domElement; g.width = src.width; g.height = src.height; g.getContext('2d').drawImage(src, 0, 0); // dissolve, as Myst did
    glide = null; arrive(where(to, here().name)); const h = here(), far = cam.position.distanceTo(was.at);
    if (h.room.walks && !calm && h.name === was.name && far < (h.room.far ?? 16) && performance.now() - alive < 600) { glide = {...was, t: 0, long: (far < .4 ? .65 : Math.min(1.6, .7 + far * .1)) * (h.room.swims && far > 5 ? 1.5 : 1), strokes: h.room.swims && far > 5}; g.style.transition = 'none'; g.style.opacity = 0; }
    else { g.style.transition = 'none'; g.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = `opacity ${calm ? .15 : .9}s ease`; g.style.opacity = 0; })); }
    say(val(h.view.line)); sound.hiss(.12, .18, 240); ending();
  }
  /** At the Dream's loose end, once the caption has had a moment, say that the room is done and whose turn is next. */
  let endTimer; function ending() { clearTimeout(endTimer); $('end').hidden = true; if (!end || S.at !== end.at) return;
    endTimer = setTimeout(() => { $('end').hidden = false; $('end-line').textContent = end.next ? `The next turn is ${end.next}’s. What lies beyond here is theirs to dream.` : 'Nobody has dreamed any further.'; }, 3500); }
  $('end-close').onclick = () => { $('end').hidden = true; };
  function arrive(id) { S.at = id; const h = here(); if (!S.reached.includes(h.name)) S.reached.push(h.name); h.room.update(0, time.value, h.v);
    // An open doorway shows the room it leads to.
    for (const p of h.room.peeks ?? []) { const id = where(p.to, h.name); if (p.done || !val(p.when ?? true) || id.startsWith(h.name + '/')) continue;
      const [r, v] = id.split('/'), o = room(r); o.update(0, time.value, v); p.done = true; p.mesh.material = new THREE.MeshBasicMaterial({map: snapshot(o.scene, {...o.views[v], fov: p.fov ?? 60}, 768, 768)}); p.mesh.material.color.setScalar(p.gain ?? 1); }
    shafts = shaftsFor(h.room); grade.uniforms.ex.value = h.room.exposure ?? theme.exposure; place(); menu(); ambience(h.name); $('view').style.touchAction = h.view.drag ? 'none' : ''; }
  // Arrows at the screen's edges, and buttons only a keyboard or screen reader finds for the things in view.
  let shown = ''; function menu() { const {room, view} = here(), edges = S.started ? val(view.edges) ?? {} : {}, tap = S.started ? val(view.tap) ?? {} : {}, key = S.at + Object.keys(edges) + Object.keys(tap); if (key === shown) return; shown = key;
    const button = (name, act) => { const b = document.createElement('button'); b.setAttribute('aria-label', name); b.onclick = act; return b; };
    $('edges').replaceChildren(...Object.entries(edges).map(([side, to]) => { const b = button(EDGES[side], () => go(to)); b.className = side; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>'; return b; }));
    $('things').replaceChildren(...Object.keys(tap).map(k => { const b = button(room.names?.[k] ?? k, () => act(k)); b.onfocus = () => b.matches(':focus-visible') && glimmer(spot(k)); return b; })); }

  const aim = new THREE.Vector2(), ease = new THREE.Vector2();
  function place() { const v = here().view, a = cam.aspect, rad = Math.PI / 180;
    // `fov` is horizontal; portrait screens keep most of the width by opening the lens vertically.
    // Close-ups can instead give `tall` and `wide`, the angles that must stay in frame.
    cam.fov = v.tall ? Math.max(v.tall, 2 * Math.atan(Math.tan(v.wide / 2 * rad) / a) / rad) : Math.min(88, 2 * Math.atan(Math.tan(v.fov / 2 * rad) / Math.max(a, .62) * (a < 1 ? 1 : Math.min(1, a / 1.5))) / rad);
    const k = v.sway ?? .09, x = v.look[0] - v.at[0], z = v.look[2] - v.at[2], n = Math.hypot(x, z) || 1;
    cam.position.set(v.at[0] - z / n * ease.x * k, v.at[1] + ease.y * k * .5, v.at[2] + x / n * ease.x * k); cam.lookAt(...v.look);
    if (glide) { const x = Math.min(1, glide.t / glide.long), s = x * x * (3 - 2 * x), k = glide.strokes ? s - .05 * Math.sin(s * Math.PI * 4) : s; cam.position.lerpVectors(glide.at, cam.position.clone(), k); cam.quaternion.slerpQuaternions(glide.turn, cam.quaternion.clone(), k); cam.fov = glide.fov + (cam.fov - glide.fov) * k; }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

  // ---------- input ----------
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  /** What a click at (x, y) means: the name of an object the viewpoint can `tap`, else an edge of the screen, else undefined. */
  function hit(x, y) { pt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(pt, cam); const {room, view} = here(); let best;
    if (!glide) for (const k in val(view.tap) ?? {}) { const h = ray.intersectObject(room.hot[k], true)[0]; if (h && (!best || h.distance < best.d)) best = {d: h.distance, k}; }
    if (best) return best.k;
    const deep = {left: x / band(innerWidth), right: (innerWidth - x) / band(innerWidth), up: y / band(innerHeight), down: (innerHeight - y) / band(innerHeight)};
    return Object.keys(val(view.edges) ?? {}).filter(e => deep[e] < 1).sort((a, b) => deep[a] - deep[b])[0]; }
  const band = size => Math.min(170, Math.max(60, size * .15));
  /** A point on screen where a click means `key`, as near its middle as possible. Null if there is none. */
  function spot(key) { const w = innerWidth, h = innerHeight, near = [.5, .42, .58, .34, .66, .26, .74, .18, .82];
    if (key in EDGES) { const d = band(key === 'left' || key === 'right' ? w : h) * .45; for (const f of near) { const p = {left: [d, h * f], right: [w - d, h * f], up: [w * f, d], down: [w * f, h - d]}[key]; if (hit(...p) === key) return p; } return null; }
    const c = new THREE.Box3().setFromObject(here().room.hot[key]).getCenter(new THREE.Vector3()).project(cam), x = (c.x + 1) / 2 * w, y = (1 - c.y) / 2 * h; if (c.z < 1 && x > 0 && x < w && y > 0 && y < h && hit(x, y) === key) return [x, y];
    const all = []; for (let i = .5; i < 16; i++) for (let j = .5; j < 16; j++) all.push([i / 16 * w, j / 16 * h]);
    return all.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y)).find(p => hit(...p) === key) ?? null; }
  function act(key) { const {view} = here(), a = val(view.tap)?.[key] ?? val(view.edges)?.[key]; if (typeof a === 'string') go(a); else if (a) { a(); menu(); } }
  const over = key => { for (const b of $('edges').children) b.classList.toggle('on', b.className.split(' ')[0] === key); $('view').style.cursor = key ? 'pointer' : 'default'; };
  $('view').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; aim.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); over(S.started ? hit(e.clientX, e.clientY) : ''); });
  // Turning things by hand. A view's `drag` is {keys, about, radius, turn(angle), drop()}: a press on any of `keys` turns the object `about`, clockwise positive. A press that barely moves is still a click.
  // There, touches act as they lift: a browser may not send a click for a tap that comes soon after a drag.
  let held = null, eaten = false, tap = null; const letGo = e => { if (!held || e.pointerId !== held.id) return; eaten = held.moved > 9; held.drag.drop?.(); held = null; };
  $('view').addEventListener('pointerdown', e => { if (held) return; eaten = false; const drag = S.started && here().view.drag; tap = drag && e.pointerType === 'touch' ? {id: e.pointerId, x: e.clientX, y: e.clientY} : null; if (!drag || e.button || !drag.keys.includes(hit(e.clientX, e.clientY))) return; held = {id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, drag, at: S.at}; try { $('view').setPointerCapture(e.pointerId); } catch {} });
  $('view').addEventListener('pointermove', e => { if (!held || e.pointerId !== held.id) return; if (held.at !== S.at) return letGo(e);
    const {drag} = held, c = here().room.hot[drag.about].getWorldPosition(new THREE.Vector3()), edge = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(drag.radius).add(c).project(cam); c.project(cam);
    const cx = (c.x + 1) / 2 * innerWidth, cy = (1 - c.y) / 2 * innerHeight, min = .6 * (edge.x - c.x) / 2 * innerWidth, x = held.x - cx, y = held.y - cy, dx = e.clientX - held.x, dy = e.clientY - held.y;
    held.x = e.clientX; held.y = e.clientY; held.moved += Math.hypot(dx, dy); drag.turn((x * dy - y * dx) / Math.max(x * x + y * y, min * min)); });
  for (const k of ['pointerup', 'pointercancel']) $('view').addEventListener(k, letGo);
  $('view').addEventListener('pointerup', e => { if (!tap || e.pointerId !== tap.id) return; const still = !eaten && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12, key = still && hit(tap.x, tap.y); tap = null; eaten = true; if (key) act(key); });
  $('view').addEventListener('click', e => { if (eaten) return eaten = false; const key = S.started && hit(e.clientX, e.clientY); if (key) act(key); });
  addEventListener('keydown', e => { if (e.target.closest?.('#notes') || !$('rooms').hidden || !$('facts').hidden) return; const side = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'}[e.key]; if (S.started && side && val(here().view.edges)?.[side]) act(side); });

  // ---------- hints ----------
  function glimmer(p) { if (!p) return; const g = $('glimmer'); g.style.left = p[0] + 'px'; g.style.top = p[1] + 'px'; g.classList.remove('on'); void g.offsetWidth; g.classList.add('on'); }
  /** Asks the viewpoint for {line, toward}. `toward`, if given, is where the next action is: the hint sounds and glimmers from there. */
  function hint() { const {view} = here(), n = asked[S.at] ?? 0, h = typeof view.hint === 'function' ? view.hint(n) : view.hint; asked[S.at] = n + 1; if (!h) return;
    say(h.line); const p = h.toward && spot(h.toward); if (p) { glimmer(p); sound.ticks(p[0] / innerWidth * 2 - 1, 1 - p[1] / innerHeight); } return h; }
  const close = {}; // puts away the notes, the rooms menu or the facts when something else needs the space
  $('hint').onclick = () => { close.rooms(); close.facts(); hint(); };

  // ---------- the player's own notes: kept in this browser only, one pad for each Dream ----------
  { const pad = $('notes'), text = $('notes-text'), opener = $('notes-open'), key = 'dream-notes:' + location.pathname.replace(/[^/]*$/, ''), view = window.visualViewport;
    try { text.value = localStorage.getItem(key) ?? ''; } catch {}
    text.oninput = () => { try { localStorage.setItem(key, text.value); } catch {} };
    // On a phone, stay clear of the on-screen keyboard.
    const fit = () => { if (view && !pad.hidden) { pad.style.top = view.offsetTop + 62 + 'px'; pad.style.maxHeight = Math.max(120, view.height - 74) + 'px'; } };
    view?.addEventListener('resize', fit); view?.addEventListener('scroll', fit);
    const show = on => { pad.hidden = !on; opener.setAttribute('aria-expanded', on); if (on) { close.rooms(); close.facts(); fit(); text.focus(); } else opener.focus(); };
    close.notes = () => { pad.hidden = true; opener.setAttribute('aria-expanded', false); }; opener.onclick = () => show(pad.hidden); $('notes-close').onclick = () => show(false); pad.onkeydown = e => { if (e.key === 'Escape') show(false); }; }

  // ---------- the rooms menu: the rooms reached so far, in the order they were made ----------
  { const box = $('rooms'), opener = $('rooms-open'), ask = $('rooms-ask'), buttons = () => [...box.querySelectorAll('button')].filter(b => b.offsetParent);
    const fill = () => $('rooms-list').replaceChildren(...order.filter(r => S.reached.includes(r)).map(r => { const {name, by, entry} = about[r], li = el('li', ''), b = el('button', ''); b.dataset.room = r; b.append(el('b', name), ' ', el('span', 'by ' + by));
      if (r === here().name) { b.setAttribute('aria-current', 'location'); b.append(' ', el('i', 'You are here')); } b.onclick = () => { show(false); go(r + '/' + entry); }; li.append(b); return li; }));
    const asking = on => { ask.hidden = !on; $('rooms-first').hidden = on; if (on) { ask.scrollIntoView({block: 'nearest'}); $('rooms-no').focus(); } };
    const show = (on, back = true) => { if (on !== box.hidden) return; box.hidden = $('rooms-shade').hidden = !on; opener.setAttribute('aria-expanded', on); asking(false); if (on) { close.notes(); close.facts(); fill(); (box.querySelector('[aria-current]') ?? buttons()[0]).focus(); } else if (back) opener.focus(); };
    close.rooms = () => show(false, false); opener.onclick = () => show(box.hidden); $('rooms-close').onclick = $('rooms-shade').onclick = () => show(false);
    $('rooms-first').onclick = () => asking(true); $('rooms-no').onclick = () => { asking(false); $('rooms-first').focus(); };
    // Loading the page again is the one sure way to have every room untouched. Notes are kept by the browser, so they stay.
    $('rooms-yes').onclick = () => { const u = new URL(location.href); u.hash = ''; u.searchParams.set('at', order[0] + '/' + about[order[0]].entry); location.assign(u); };
    box.addEventListener('focusout', e => { if (e.relatedTarget && e.relatedTarget !== opener && !box.contains(e.relatedTarget)) show(false, false); });
    addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') return ask.hidden ? show(false) : $('rooms-no').click(); const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const all = buttons(), i = all.indexOf(document.activeElement); all[i < 0 ? 0 : (i + d + all.length) % all.length].focus(); }); }

  // ---------- the public facts: one for each turn, whatever the player has reached ----------
  { const box = $('facts'), opener = $('facts-open');
    $('facts-list').replaceChildren(...facts.map(({by, fact}, i) => { const li = el('li', ''); li.append(el('p', fact), el('span', `Turn ${i + 1}, ${by}`)); return li; }));
    const show = (on, back = true) => { if (on !== box.hidden) return; box.hidden = $('facts-shade').hidden = !on; opener.setAttribute('aria-expanded', on); if (on) { close.notes(); close.rooms(); box.scrollTop = 0; box.focus(); } else if (back) opener.focus(); };
    close.facts = () => show(false, false); opener.onclick = () => show(box.hidden); $('facts-close').onclick = $('facts-shade').onclick = () => show(false);
    box.addEventListener('focusout', e => { if (e.relatedTarget && e.relatedTarget !== opener && !box.contains(e.relatedTarget)) show(false, false); });
    addEventListener('keydown', e => { if (!box.hidden && e.key === 'Escape') show(false); }); }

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
  function frame(now) { const dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; time.value += dt; alive = performance.now(); if (glide && (glide.t += dt) >= glide.long) glide = null; paint(dt);
    // On weak GPUs, trade sharpness for smoothness.
    slow = slow * .95 + dt * .05; settle += dt; if (settle > 4 && slow > .045 && ratio > .7) { ratio *= .8; slow = settle = 0; size(); }
    requestAnimationFrame(frame); }
  function paint(dt) { const {room, v} = here(); room.update(dt, time.value, S.started ? v : ''); if (!calm) ease.lerp(aim, Math.min(1, dt * 2.5)); place();
    renderer.setRenderTarget(rt); renderer.render(room.scene, cam);
    if (shafts) { shafts.uniforms.inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); shafts.uniforms.k.value.fromArray(room.shafts.gain ?? [1, 1]); draw(shafts, fog); } else { renderer.setRenderTarget(fog); renderer.clear(); }
    draw(blend, mixed); bloom.render(renderer, null, mixed, dt, false); grade.uniforms.t.value = time.value % 7; draw(grade, null); }

  $('sound').onclick = () => { if (!ac) return; const off = ac.state === 'running'; off ? ac.suspend() : ac.resume(); $('sound').setAttribute('aria-pressed', !off); };
  const begin = () => { S.started = true; $('title').classList.add('gone'); $('sound').hidden = $('hint').hidden = $('notes-open').hidden = false; $('rooms-open').hidden = !order.length; $('facts-open').hidden = !facts.length; };
  $('enter').onclick = () => { begin(); wake(); shown = ''; go(S.at); };

  // Keep a player's place if the page is updated under them.
  const hotReload = window.claude?.hot; hotReload?.snapshot?.(() => S);
  function boot(d) { if (d?.started && d.state && rooms[d.at?.split('/')[0]]) { Object.assign(saved, d.state); S.at = d.at; S.reached = d.reached ?? reached; begin(); }
    arrive(S.at); size(); addEventListener('resize', size); paint(0); $('enter').disabled = false; $('enter').textContent = 'Enter the Dream'; requestAnimationFrame(frame); }
  hotReload?.ready ? hotReload.ready(boot) : boot(hotReload?.data);
  return {S, go, paint, room, cam, time, here, hit, spot, links, end, finished, about, facts, rooms: Object.keys(rooms)}; // handles for the tools
}
