// The sky as seen from the helm. It stays where it is and the ship turns in it; also, what it looks like to go very fast.
import * as THREE from 'three';
import {adder, canvas, hash, px, TAU} from './kit.js';
import {rand} from './lake.js';
import {figures, ghostly, courses, tune} from './courses.js';
const smooth = THREE.MathUtils.smoothstep, FAR = 61, UNIT = 9, Q = (x, y, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), AHEAD = new THREE.Vector3(0, 0, -1);
const YAW = 16 * Math.PI / 180, PITCH = 13 * Math.PI / 180;
/** Which way the ship points after these runs of notes. The first run swings the nose to the side, the next lifts or drops it, the next swings it again, each from wherever it had got to. */
export const attitude = runs => runs.reduce((q, n, i) => q.multiply(i % 2 ? Q(n * PITCH, 0) : Q(0, -n * YAW)), new THREE.Quaternion());
// What each stretch of the journey looks like: two colours of cloud.
const skies = [[[.05, .12, .16], [.22, .11, .08]], [[.03, .2, .19], [.07, .10, .26]], [[.20, .07, .17], [.28, .15, .05]], [[.05, .08, .17], [.30, .19, .08]]];

export function heavens(scene, eye) {
  const dome = new THREE.Group(), add = adder(dome); dome.position.set(...eye); scene.add(dome); const plain = (o, order = -4) => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = order; return o; };
  const U = {dim: {value: 1}, A: {value: new THREE.Vector3()}, B: {value: new THREE.Vector3()}};
  plain(add(new THREE.SphereGeometry(185, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d; uniform float dim; uniform vec3 A,B; ${rand}
    float f3(vec3 p){return (n(p.xy)+n(p.yz+7.)+n(p.zx+13.))/3.;} float fb(vec3 p){return f3(p)*.5+f3(p*2.1)*.27+f3(p*4.3)*.15+f3(p*9.)*.08;}
    float stars(vec3 v,float s,float cut){vec3 a=abs(v); vec2 p=a.x>a.y&&a.x>a.z?v.yz/a.x+3.:a.y>a.z?v.xz/a.y+7.:v.xy/a.z+11.; p*=s; vec2 i=floor(p),f=fract(p)-.5; float r=h(i); vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7; float z=length(f-o); return step(cut,r)*(smoothstep(.055,.0,z)*1.2+smoothstep(.2,0.,z)*.04)*(.25+.75*h(i+1.));}
    void main(){vec3 v=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*normalize(d); float a=fb(v*3.+4.),b=fb(v*5.+a*2.); vec3 q=vec3(.006,.010,.018); q+=A*smoothstep(.42,.75,a)*1.5; q+=B*smoothstep(.48,.75,b)*smoothstep(.4,.7,a);
      q+=dim*(vec3(.8,.87,.95)*(stars(v,30.,.86)+stars(v,64.,.82)*.6)); gl_FragColor=vec4(q*(.45+.55*dim),1.);}`})), -9);

  // bright stars all over, and among them the figures, each lying where its course ends
  const spark = k => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {px, k}, vertexShader: 'attribute float lum; uniform float px; varying float l; void main(){l=lum; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=px*(9.+12.*lum);}', fragmentShader: 'varying float l; uniform float k; void main(){float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(.34,.05,r)*2.6+pow(max(0.,1.-r),3.)*.7; gl_FragColor=vec4(vec3(1.,.93,.78)*a*l*k,1.);}'});
  const dots = (pos, lum, k, to) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('lum', new THREE.BufferAttribute(lum, 1)); const p = plain(new THREE.Points(g, spark(k))); to.add(p); return p; };
  const all = {value: 1}, away_ = Object.keys(courses).map(k => AHEAD.clone().applyQuaternion(attitude(tune(k)))), wide = [], v = new THREE.Vector3(); for (let i = 0; wide.length < 230; i++) { const y = 2 * hash(i, 11) - 1, a = TAU * hash(i, 12), q = Math.sqrt(1 - y * y); v.set(q * Math.cos(a), y, q * Math.sin(a)); if (away_.every(d => d.angleTo(v) > .19)) wide.push(v.clone().multiplyScalar(150)); }
  dots(Float32Array.from(wide.flatMap(p => p.toArray())), Float32Array.from(wide, (_, i) => .16 + .5 * hash(i, 13) ** 3), all, dome);
  const o = new THREE.Object3D(), figs = Object.fromEntries(Object.keys(courses).map((key, n) => { const g = new THREE.Group(), f = figures[key], q = attitude(tune(key)), k = {value: 1}; g.quaternion.copy(q); g.position.copy(AHEAD).multiplyScalar(FAR).applyQuaternion(q); dome.add(g);
    const pos = new Float32Array(f.stars.length * 3), points = dots(pos, new Float32Array(f.stars.length).fill(1.1), k, g), thread = new THREE.MeshBasicMaterial({color: new THREE.Color(.5, .72, .9), transparent: true, depthWrite: false}), shade = new THREE.MeshBasicMaterial({map: ghostly(key), color: new THREE.Color(.42, .62, .85), transparent: true, depthWrite: false}), lines = plain(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), thread, f.lines.length), -5); g.add(lines); const ghost = plain(add(new THREE.PlaneGeometry(2.56 * UNIT, 2.56 * UNIT), shade, 0, 0, -.5, g), -6);
    let was; /** Set the stars out, some of them a little to one side. */ const set = (leg, astray) => { const id = leg + !!astray; if (id === was) return; was = id; const at = f.stars.map(([x, y], i) => [(x + .035 * leg * Math.sin(i * 2.3 + n) + (astray?.[i]?.[0] ?? 0)) * UNIT, (-y + .035 * leg * Math.cos(i * 3.1 + n) + (astray?.[i]?.[1] ?? 0)) * UNIT]); at.forEach(([x, y], i) => pos.set([x, y, 0], i * 3)); points.geometry.attributes.position.needsUpdate = true;
      f.lines.forEach(([a, b], i) => { const [p, q] = at[a], [r, s] = at[b]; o.position.set((p + r) / 2, (q + s) / 2, -.2); o.rotation.z = Math.atan2(s - q, r - p); o.scale.set(Math.max(.01, Math.hypot(r - p, s - q) - .9), .13, 1); o.updateMatrix(); lines.setMatrixAt(i, o.matrix); }); lines.instanceMatrix.needsUpdate = true; };
    set(0); return [key, {g, k, thread, shade, set, lit: 0, home: [g.position.clone(), q]}]; }));

  // things passed on the way
  const ball = (r, color, p, more) => { const m = plain(add(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Color(color)}}, vertexShader: 'varying vec3 nn,p; void main(){nn=normalize(mat3(modelMatrix)*normal); p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 c; varying vec3 nn,p; ${rand} void main(){float s=max(0.,dot(nn,normalize(vec3(.7,.5,.5)))); float w=n2(p); gl_FragColor=vec4(c*(s*s+.012)*w,1.);}`.replace('void main()', `float n2(vec3 p){return .6+.8*n(vec2(p.y*${(9 / r).toFixed(2)}+n(p.xz*${(2 / r).toFixed(2)})*1.4,3.));} void main()`)}), ...p), -3); if (more) more(m); return m; };
  const place = [[], [], [], []], put = (leg, m) => { place[leg].push(m); return m; };
  const far = (yaw, pitch, d = 130) => AHEAD.clone().applyQuaternion(Q(0, -yaw * Math.PI / 180).multiply(Q(pitch * Math.PI / 180, 0))).multiplyScalar(d).toArray();
  put(0, ball(5, 0x8fa9ad, far(38, 9))); put(0, ball(12, 0x5f7f8c, far(-70, 4))); put(0, ball(3, 0xc79a6a, far(100, 4)));
  put(1, ball(6, 0x4f8f88, far(48, 2))); put(1, ball(3, 0xc9b79a, far(-60, 14))); put(1, ball(9, 0xa9774e, far(-25, 9), m => { const r = plain(new THREE.Mesh(new THREE.RingGeometry(12, 19, 96, 1), new THREE.MeshBasicMaterial({color: 0x9a8468, side: 2, transparent: true, opacity: .5, map: canvas(256, 256, g => { for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${hash(i, 2)})`; g.lineWidth = 2.4; g.beginPath(); g.arc(128, 128, 79 + i * 1.2, 0, 7); g.stroke(); } })})), -3); r.rotation.set(-1.25, .3, 0); m.add(r); }));
  put(2, ball(15, 0x9fb8dc, far(29, 5))); put(2, ball(2.6, 0xb9a99a, far(-32, 24))); put(2, ball(7, 0xb0705c, far(-75, 30)));
  const wink = put(2, plain(add(new THREE.CircleGeometry(.32, 16), new THREE.MeshBasicMaterial({color: 0x33ff88, transparent: true}), ...far(-21, 5, 118)), -3));

  // speed
  const M = 900, sp = new Float32Array(M * 6), tail = new Float32Array(M * 2); for (let i = 0; i < M; i++) { const a = hash(i, 1) * TAU, r = 2.2 + 42 * hash(i, 2) ** 1.4, z = hash(i, 3) * 150; for (const j of [0, 1]) { sp.set([r * Math.cos(a), r * Math.sin(a), z], (i * 2 + j) * 3); tail[i * 2 + j] = j; } }
  const S = {go: {value: 0}, len: {value: 0}, k: {value: 0}}, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('tail', new THREE.BufferAttribute(tail, 1));
  const streaks = plain(new THREE.LineSegments(sg, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: S, vertexShader: 'attribute float tail; uniform float go,len; varying float a; varying vec3 c; void main(){vec3 p=position; float z=mod(p.z+go,150.); c=mix(vec3(.5,.75,1.2),vec3(1.2,.95,.7),step(.8,fract(p.z*7.))); p.z=z-154.-tail*len; a=(1.-tail)*smoothstep(0.,40.,z)*smoothstep(150.,130.,z); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float k; varying float a; varying vec3 c; void main(){gl_FragColor=vec4(c*a*k*1.7,1.);}'})), -2); streaks.position.set(...eye); scene.add(streaks);
  const glow = plain(adder(scene)(new THREE.PlaneGeometry(150, 150), new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: S, vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k; varying vec2 u; void main(){float r=length(u); gl_FragColor=vec4((vec3(.10,.22,.42)*pow(max(0.,1.-r),2.)+vec3(.9,1.,1.2)*exp(-r*r*160.))*k,1.);}'}), eye[0], eye[1], eye[2] - 150), -3);

  const cur = new THREE.Quaternion(), was = new THREE.Quaternion(), roll = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1); let lean = 0, veil = 1, off = 0;
  /** Bring the nose round to `goal`: a steady swing with a slight lean. When calm, no swing: the sky fades, and comes back seen from the new heading. */
  function turn(dt, goal, calm, snap) {
    off = cur.angleTo(goal); if (snap) { cur.copy(goal); off = lean = 0; veil = 1; } else if (calm) { if (off > .004) { veil = Math.max(0, veil - dt / .3); if (!veil) { cur.copy(goal); off = 0; } } else veil = Math.min(1, veil + dt / .5); }
    else if (dt > 0) { was.copy(cur); const step = Math.min(off * (1 - Math.exp(-dt * 3)), .85 * dt); if (off > 1e-5) cur.slerp(goal, step / off); const d = was.invert().multiply(cur), rate = 2 * d.y * Math.sign(d.w || 1) / dt; lean += (THREE.MathUtils.clamp(rate * .16, -.12, .12) - lean) * (1 - Math.exp(-dt * 3)); }
    dome.quaternion.copy(cur).multiply(roll.setFromAxisAngle(Z, lean)).invert(); }
  /** leg: which stretch of sky; runs: how the ship has been steered; key: the figure it has been steered to, if any; w: 0 to 1 through a jump, else 0; calm: no swinging and no rushing; above: looking up from the doorstep, at a figure whose stars are `astray`. */
  let half = false; function show(dt, t, {leg, runs, key, w, calm, hush, above, astray}) {
    const rush = w > 0 && !calm ? smooth(w, .06, .34) * (1 - smooth(w, .72, .97)) : 0, away = w > 0 ? smooth(w, .02, calm ? .45 : .24) : 0, back = w > 0 ? smooth(w, calm ? .55 : .8, 1) : 0, second = w >= .5, at = w > 0 && !second ? leg - 1 : leg; turn(dt, attitude(runs), calm, dt === 0 || second && !half); half = second;
    const dim = (w > 0 ? Math.max(1 - away, back) : 1) * veil; U.dim.value = dim; all.value = dim; U.A.value.set(...skies[at][0]); U.B.value.set(...skies[at][1]);
    S.go.value = (S.go.value + dt * (3 + 150 * rush)) % 150; S.len.value = .4 + 26 * rush; S.k.value = rush; streaks.visible = glow.visible = rush > 0;
    place.forEach((list, i) => list.forEach(m => { m.visible = i === at && dim > .02; m.scale.setScalar(w > 0 && !calm && second ? Math.max(.01, back) : 1); })); wink.material.opacity = smooth(Math.sin(t * .8), .6, .95) * .8; wink.visible &&= wink.material.opacity > 0;
    for (const [name, f] of Object.entries(figs)) { const up = above === name; f.g.visible = up || !hush && !above && dim > .01; if (!f.g.visible) { f.lit = 0; continue; } f.set(at, up ? astray : null); if (up) { f.g.position.set(-3 - eye[0], 44 - eye[1], -58 - eye[2]); f.g.rotation.set(.6, 0, 0); f.g.scale.setScalar(1.2); } else { f.g.position.copy(f.home[0]); f.g.quaternion.copy(f.home[1]); f.g.scale.setScalar(w > 0 && !second && !calm && name === key ? 1 + 5 * away * away : 1); }
      const near = 1 - smooth(cur.angleTo(f.home[1]), .1, .5), on = up || name === key && off < .12; f.lit = dt === 0 ? +on : Math.max(0, Math.min(1, f.lit + (on ? dt / 1.1 : -dt / .5))); f.k.value = dim * (.75 + .45 * f.lit); f.thread.opacity = dim * (.12 + .16 * near + .4 * f.lit); f.shade.opacity = dim * .17 * f.lit; }
    return {rush, away, back, at, dim, settled: off < .03}; }
  return {show, dome, figs, UNIT};
}
