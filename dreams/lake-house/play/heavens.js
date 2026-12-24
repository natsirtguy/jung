// The sky as seen from the helm: a turning field of stars, a handful that will not keep still, and what it looks like to go very fast.
import * as THREE from 'three';
import {adder, canvas, hash, px, TAU} from './kit.js';
import {rand} from './lake.js';
import {figures, ghostly} from './courses.js';
const smooth = THREE.MathUtils.smoothstep, N = 16, FAR = 60, UNIT = 8.6;
// What each stretch of the journey looks like: two colours of cloud.
const skies = [[[.05, .12, .16], [.22, .11, .08]], [[.03, .2, .19], [.07, .10, .26]], [[.20, .07, .17], [.28, .15, .05]], [[.05, .08, .17], [.30, .19, .08]]];

export function heavens(scene, eye) {
  const add = adder(scene), plain = (o, order = -4) => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = order; return o; };
  const U = {yaw: {value: 0}, dim: {value: 1}, A: {value: new THREE.Vector3()}, B: {value: new THREE.Vector3()}};
  plain(add(new THREE.SphereGeometry(185, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d; uniform float yaw,dim; uniform vec3 A,B; ${rand}
    float f3(vec3 p){return (n(p.xy)+n(p.yz+7.)+n(p.zx+13.))/3.;} float fb(vec3 p){return f3(p)*.5+f3(p*2.1)*.27+f3(p*4.3)*.15+f3(p*9.)*.08;}
    float stars(vec3 v,float s,float cut){vec3 a=abs(v); vec2 p=a.x>a.y&&a.x>a.z?v.yz/a.x+3.:a.y>a.z?v.xz/a.y+7.:v.xy/a.z+11.; p*=s; vec2 i=floor(p),f=fract(p)-.5; float r=h(i); vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7; float z=length(f-o); return step(cut,r)*(smoothstep(.055,.0,z)*1.2+smoothstep(.2,0.,z)*.04)*(.25+.75*h(i+1.));}
    void main(){vec3 v=normalize(d); float c=cos(yaw),s=sin(yaw); v.xz=mat2(c,-s,s,c)*v.xz; float a=fb(v*3.+4.),b=fb(v*5.+a*2.); vec3 q=vec3(.006,.010,.018); q+=A*smoothstep(.42,.75,a)*1.5; q+=B*smoothstep(.48,.75,b)*smoothstep(.4,.7,a);
      q+=dim*(vec3(.8,.87,.95)*(stars(v,30.,.86)+stars(v,64.,.82)*.6)); gl_FragColor=vec4(q*(.45+.55*dim),1.);}`}), ...eye), -9);

  // the bright ones: they wander as the wheel turns, and come to rest as a figure when a course is right
  const field = new THREE.Group(); field.position.set(eye[0], eye[1] + (FAR + 1) * Math.tan(.044), eye[2] - FAR - 1); scene.add(field);
  const pos = new Float32Array(N * 3), lum = new Float32Array(N), star = Array.from({length: N}, (_, i) => ({x: -2.9 + 5.8 * ((i * .618) % 1), y: -.9 + 1.8 * hash(i, 3), rate: .3 + .42 * hash(i, 5), size: .7 + .6 * hash(i, 7), a: 0, b: 0, l: 1}));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('lum', new THREE.BufferAttribute(lum, 1));
  const spark = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {px, k: {value: 1}}, vertexShader: 'attribute float lum; uniform float px; varying float l; void main(){l=lum; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=px*(13.+9.*lum);}', fragmentShader: 'varying float l; uniform float k; void main(){float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(.34,.05,r)*2.6+pow(max(0.,1.-r),3.)*.7; gl_FragColor=vec4(vec3(1.,.93,.78)*a*l*k,1.);}'}); const dots = plain(new THREE.Points(geo, spark)); field.add(dots);
  const thread = new THREE.MeshBasicMaterial({color: new THREE.Color(.5, .72, .9), transparent: true, depthWrite: false, opacity: 0}), shade = new THREE.MeshBasicMaterial({color: new THREE.Color(.42, .62, .85), transparent: true, depthWrite: false, opacity: 0});
  const lines = plain(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), thread, 20), -5); field.add(lines); const figure = plain(add(new THREE.PlaneGeometry(2.56 * UNIT, 2.56 * UNIT), shade, 0, 0, -.5, field), -6), maps = {}, o = new THREE.Object3D();
  let shown = null, drawn = 0;
  /** `key` is the figure the stars are making, or null while they wander; `heading` is where the wheel is. `astray` moves some of a figure's stars. */
  function stars(dt, heading, key, k = 1, astray) {
    const f = key && figures[key], snap = dt === 0; spark.uniforms.k.value = k; if (key !== shown) { drawn = 0; shown = key; if (key) { shade.map = maps[key] ??= ghostly(key); shade.needsUpdate = true; } }
    star.forEach((s, i) => { let x, y, l; if (f && i < f.stars.length) { [x, y] = f.stars[i]; y = -y; if (astray?.[i]) { x += astray[i][0]; y += astray[i][1]; } l = 1.25; } else { x = ((s.x - heading * s.rate + 3.2) % 6.4 + 6.4) % 6.4 - 3.2; y = s.y; l = f ? 0 : s.size * smooth(3.2 - Math.abs(x), 0, .4); }
      const q = snap || Math.abs(x - s.a) > 3.4 ? 1 : 1 - Math.exp(-dt * (f ? 2.6 : 5)); s.a += (x - s.a) * q; s.b += (y - s.b) * q; s.l += (l - s.l) * q; pos.set([s.a * UNIT, s.b * UNIT, 0], i * 3); lum[i] = s.l; }); geo.attributes.position.needsUpdate = geo.attributes.lum.needsUpdate = true;
    drawn = f ? snap ? 2.6 : Math.min(2.6, drawn + dt) : 0; const a = smooth(drawn, .9, 2.2); thread.opacity = .6 * a * k; shade.opacity = .16 * a * k; lines.visible = figure.visible = a > 0 && k > 0; if (f && lines.visible) { lines.count = f.lines.length; f.lines.forEach(([p, r], i) => { const A = star[p], B = star[r], dx = (B.a - A.a) * UNIT, dy = (B.b - A.b) * UNIT; o.position.set((A.a + B.a) / 2 * UNIT, (A.b + B.b) / 2 * UNIT, -.2); o.rotation.z = Math.atan2(dy, dx); o.scale.set(Math.max(.01, Math.hypot(dx, dy) - .9) * smooth(drawn, .9 + i * .04, 1.5 + i * .06), .13, 1); o.updateMatrix(); lines.setMatrixAt(i, o.matrix); }); lines.instanceMatrix.needsUpdate = true; }
  }

  // things passed on the way
  const ball = (r, color, p, more) => { const m = plain(add(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Color(color)}}, vertexShader: 'varying vec3 nn,p; void main(){nn=normalize(mat3(modelMatrix)*normal); p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 c; varying vec3 nn,p; ${rand} void main(){float s=max(0.,dot(nn,normalize(vec3(.7,.5,.5)))); float w=n2(p); gl_FragColor=vec4(c*(s*s+.012)*w,1.);}`.replace('void main()', `float n2(vec3 p){return .6+.8*n(vec2(p.y*${(9 / r).toFixed(2)}+n(p.xz*${(2 / r).toFixed(2)})*1.4,3.));} void main()`)}), ...p), -3); if (more) more(m); return m; };
  const place = [[], [], [], []], put = (leg, m) => { place[leg].push(m); return m; };
  put(1, ball(9, 0xa9774e, [-56, 21, -118], m => { const r = plain(new THREE.Mesh(new THREE.RingGeometry(12, 19, 96, 1), new THREE.MeshBasicMaterial({color: 0x9a8468, side: 2, transparent: true, opacity: .5, map: canvas(256, 256, g => { for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${hash(i, 2)})`; g.lineWidth = 2.4; g.beginPath(); g.arc(128, 128, 79 + i * 1.2, 0, 7); g.stroke(); } })})), -3); r.rotation.set(-1.25, .3, 0); m.add(r); }));
  put(2, ball(15, 0x9fb8dc, [62, 9, -110])); put(2, ball(2.6, 0xb9a99a, [-46, 28, -110]));
  const wink = put(2, plain(add(new THREE.CircleGeometry(.32, 16), new THREE.MeshBasicMaterial({color: 0x33ff88, transparent: true}), -44, 5, -110), -3));

  // speed
  const M = 900, sp = new Float32Array(M * 6), tail = new Float32Array(M * 2); for (let i = 0; i < M; i++) { const a = hash(i, 1) * TAU, r = 2.2 + 42 * hash(i, 2) ** 1.4, z = hash(i, 3) * 150; for (const j of [0, 1]) { sp.set([r * Math.cos(a), r * Math.sin(a), z], (i * 2 + j) * 3); tail[i * 2 + j] = j; } }
  const S = {go: {value: 0}, len: {value: 0}, k: {value: 0}}, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('tail', new THREE.BufferAttribute(tail, 1));
  const streaks = plain(new THREE.LineSegments(sg, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: S, vertexShader: 'attribute float tail; uniform float go,len; varying float a; varying vec3 c; void main(){vec3 p=position; float z=mod(p.z+go,150.); c=mix(vec3(.5,.75,1.2),vec3(1.2,.95,.7),step(.8,fract(p.z*7.))); p.z=z-154.-tail*len; a=(1.-tail)*smoothstep(0.,40.,z)*smoothstep(150.,130.,z); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float k; varying float a; varying vec3 c; void main(){gl_FragColor=vec4(c*a*k*1.7,1.);}'})), -2); streaks.position.set(eye[0], eye[1] + .1, eye[2]); scene.add(streaks);
  const glow = plain(add(new THREE.PlaneGeometry(150, 150), new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: S, vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k; varying vec2 u; void main(){float r=length(u); gl_FragColor=vec4((vec3(.10,.22,.42)*pow(max(0.,1.-r),2.)+vec3(.9,1.,1.2)*exp(-r*r*160.))*k,1.);}'}), field.position.x, field.position.y, eye[2] - 150), -3);

  let yaw = 0;
  /** leg: which stretch of sky; heading: the wheel; w: 0 to 1 through a jump, else 0; calm: no rushing, only a slow dimming. */
  function show(dt, t, {leg, heading, key, w, calm, astray, hush}) {
    const rush = w > 0 && !calm ? smooth(w, .06, .34) * (1 - smooth(w, .72, .97)) : 0, away = w > 0 ? smooth(w, .02, calm ? .45 : .24) : 0, back = w > 0 ? smooth(w, calm ? .55 : .8, 1) : 0, at = w > 0 && w < .5 ? leg - 1 : leg;
    yaw = dt === 0 ? heading : yaw + (heading - yaw) * (1 - Math.exp(-dt * 5)); U.yaw.value = -yaw * .06 - at * 1.7; U.dim.value = w > 0 ? Math.max(1 - away, back) : 1; U.A.value.set(...skies[at][0]); U.B.value.set(...skies[at][1]);
    S.go.value = (S.go.value + dt * (3 + 150 * rush)) % 150; S.len.value = .4 + 26 * rush; S.k.value = rush; streaks.visible = glow.visible = rush > 0;
    place.forEach((list, i) => list.forEach(m => { m.visible = i === at && (w === 0 || U.dim.value > .02); m.scale.setScalar(w > 0 && !calm ? Math.max(.01, w < .5 ? 1 + away * 2 : back) : 1); })); wink.material.opacity = smooth(Math.sin(t * .8), .6, .95) * .8; wink.visible &&= wink.material.opacity > 0;
    field.scale.setScalar(w > 0 && w < .5 && !calm ? 1 + 5 * away * away : 1); stars(w >= .5 && w < .6 ? 0 : dt, heading, w > 0 && w >= .5 ? null : key, hush ? 0 : w > 0 ? w < .5 ? 1 - away : back : 1, astray); return {rush, away, back, at}; }
  return {show, field, UNIT};
}
