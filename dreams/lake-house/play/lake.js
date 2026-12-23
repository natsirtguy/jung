// Outside the window: the lake, the far shore, a jetty and the weather. `flow` is the clock the weather runs on.
import * as THREE from 'three';
import {canvas, srgb, fbm, noise, adder} from './kit.js';
const vert = 'varying vec2 u; varying vec3 w; void main(){u=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;}';
export const rand = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';

export function outside(scene, flow, M) {
  const add = adder(scene), flat = o => { o.castShadow = false; return o; };
  const above = flat(add(new THREE.PlaneGeometry(260, 90), new THREE.MeshBasicMaterial({color: new THREE.Color(0x76838c).multiplyScalar(1.25), fog: false}), 0, 92, -95.5)); above.receiveShadow = false;
  // far shore: hills behind hills, a line of pines, one house
  const shore = srgb(canvas(2048, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#76838c'); s.addColorStop(.7, '#aab4b6'); s.addColorStop(1, '#bcc3c1'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    [['#98a5a9', 210, 130, 3], ['#7d8c90', 130, 110, 5], ['#5f7074', 60, 80, 9]].forEach(([c, up, tall, f], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, h - up - tall * (fbm(x / w * f + k * 7, k) - .3)); g.lineTo(w, h); g.fill(); });
    for (let x = 0; x < w; x += 7) { const t = 26 + 44 * noise(x * .02, 4) + 16 * noise(x, 9); g.fillStyle = noise(x, 3) > .5 ? '#3d4d4e' : '#465758'; g.beginPath(); g.moveTo(x - 8, h); g.lineTo(x, h - t); g.lineTo(x + 8, h); g.fill(); }
    g.fillStyle = '#2f3a3b'; g.fillRect(1082, h - 32, 40, 32); g.beginPath(); g.moveTo(1075, h - 30); g.lineTo(1102, h - 54); g.lineTo(1129, h - 30); g.fill(); g.fillStyle = '#ffd48a'; g.fillRect(1096, h - 23, 11, 11); }, (u, v) => .93 + .14 * fbm(u * 14, v * 5)));
  const back = flat(add(new THREE.PlaneGeometry(200, 50), new THREE.MeshBasicMaterial({map: shore, fog: false}), 0, 23.4, -95)); back.material.color.setScalar(1.25); back.receiveShadow = false;
  const water = flat(add(new THREE.PlaneGeometry(200, 92), new THREE.ShaderMaterial({uniforms: {t: flow}, vertexShader: vert, fragmentShader: `uniform float t; varying vec3 w; ${rand}
    float ring(vec2 p){float s=0.; for(int k=0;k<2;k++){vec2 q=p*(1.3+float(k)*.7)+float(k)*7.3, i=floor(q), f=fract(q)-.5; float ph=t*.7+h(i)*9., c=floor(ph), a=fract(ph); vec2 o=(vec2(h(i+c),h(i-c))-.5)*.5; float d=length(f-o); s+=smoothstep(.05,.0,abs(d-a*.24))*(1.-a);} return s;}
    void main(){float far=clamp(-w.z/95.,0.,1.); vec2 p=vec2(w.x*.35,w.z*1.1); float r=n(p*1.2+vec2(t*.2,t*.3))*.6+n(p*3.1-vec2(t*.3,-t*.2))*.4;
      vec3 c=mix(vec3(.10,.15,.17),vec3(.42,.48,.49),smoothstep(.02,.75,far)+ (r-.5)*.35*(1.-far*.7)); c=mix(c,vec3(.12,.17,.17),smoothstep(.72,1.,far)*.75);
      c+=ring(w.xz)*.22*smoothstep(.34,.04,far); float x=(w.x-7.5)/(1.+2.*(1.-far)); c+=vec3(1.,.6,.22)*exp(-x*x*3.)*smoothstep(.5,.75,r)*smoothstep(.45,1.,far)*.7;
      gl_FragColor=vec4(c,1.);}`}), 0, -1.6, -49)); water.rotation.x = -Math.PI / 2; water.receiveShadow = false;
  // jetty and boat
  const wet = new THREE.MeshStandardMaterial({color: 0x4b463f, roughness: .3}); const J = new THREE.Group(); J.position.set(-.5, 0, -3); J.rotation.y = .16; scene.add(J);
  for (let i = 0; i < 34; i++) flat(add(new THREE.BoxGeometry(1.3, .06, .27), wet, 0, -1.02 + .012 * noise(i, 2), -2 - i * .3, J)); for (let i = 0; i < 6; i++) for (const s of [-.62, .62]) flat(add(new THREE.CylinderGeometry(.06, .07, 1.5, 8), wet, s, -1.2, -2.4 - i * 1.9, J));
  const hull = new THREE.SphereGeometry(1, 24, 12, 0, 7, Math.PI / 2, Math.PI / 2), boat = new THREE.Group(); hull.scale(.5, .4, 1.35); const B = flat(add(hull, new THREE.MeshStandardMaterial({color: 0x7a2f28, roughness: .5, side: 2}), 0, 0, 0, boat)); B.receiveShadow = false; const well = flat(add(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({color: 0x5a4634}), 0, -.13, 0, boat)); well.rotation.x = -Math.PI / 2; well.scale.set(.47, 1.28, 1); for (const z of [-.5, .35]) flat(add(new THREE.BoxGeometry(.85, .04, .22), wet, 0, -.08, z, boat)); boat.position.set(1.55, -1.32, -8.5); boat.rotation.y = 1.15; scene.add(boat);
  flat(add(new THREE.BoxGeometry(40, .4, 4), new THREE.MeshBasicMaterial({color: 0x2f3830}), 0, -1.5, -4.6));
  // rain in the air
  for (const [z, s, a] of [[-4.2, 1, .2], [-9, 1.9, .16]]) { const m = flat(add(new THREE.PlaneGeometry(16 * s, 9 * s), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: flow}, vertexShader: vert, fragmentShader: `uniform float t; varying vec2 u; ${rand}
    void main(){float s=0.; for(int k=0;k<3;k++){float f=float(k); vec2 p=vec2((u.x+u.y*.03)*(230.+110.*f),u.y*(2.2+f)); float i=floor(p.x); p.y+=t*(2.6+f+h(vec2(i,f)))+h(vec2(i,f+3.))*9.; float r=h(vec2(i,floor(p.y))); s+=step(.55,r)*smoothstep(.5,.1,abs(fract(p.x)-.5))*smoothstep(0.,.12,fract(p.y))*smoothstep(.4,.12,fract(p.y));} gl_FragColor=vec4(vec3(.8,.88,.9),s*${a.toFixed(2)});}`}), 0, 1.5, z)); m.receiveShadow = false; }
  /** Water on the glass itself. */
  return (w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: flow}, vertexShader: vert, fragmentShader: `uniform float t; varying vec3 w; ${rand}
    void main(){vec2 p=w.xy; float d=0.,e=0.; vec2 q=p*46.,i=floor(q),f=fract(q)-.5; float r=h(i); vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.6; float z=length(f-o)/(.08+.2*r); if(r>.6){d+=smoothstep(1.,.7,z); e+=smoothstep(1.,.0,length(f-o-vec2(-.05,.06))/.1);}
      for(int k=0;k<2;k++){float s=k==0?11.:17.; float c=floor(p.x*s),g=h(vec2(c,float(k))); if(g>.35){float y=p.y*1.1+t*(.10+.16*g)+g*17.; float cell=floor(y),fy=fract(y); float x=(fract(p.x*s)-.5)+.22*sin(p.y*9.+g*20.)+.1*sin(p.y*23.); float on=step(.3,h(vec2(c,cell+9.)));
        d+=on*smoothstep(.15,.05,length(vec2(x,(fy-.12)*s/1.1*.55)))*1.2; d+=on*.32*smoothstep(.09,.0,abs(x))*smoothstep(.1,.16,fy)*smoothstep(.75,.2,fy); e+=on*smoothstep(.07,.0,length(vec2(x+.04,(fy-.135)*s*.6)));}}
      gl_FragColor=vec4(mix(vec3(.26,.32,.34),vec3(1.2),clamp(e,0.,1.)),clamp(d*.5+e*.6,0.,.8));}`}));
}
