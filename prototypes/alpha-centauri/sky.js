// The sky over Alpha Centauri, shared by every room with a window: three pulsing stars and a planet.
import * as THREE from 'three';
import {V, time} from './kit.js';

/** Unit vector toward a point on the sky, from elevation and azimuth in degrees. */
export const toward = (el, az) => { el *= Math.PI / 180; az *= Math.PI / 180; return V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); };

// `count` is the deck puzzle's source of truth: how often each star pulses.
export const STARS = [
  {name: 'large',  color: 0xffe3b5, size: .030, glow: 1,    count: 4, hz: 146.8},
  {name: 'medium', color: 0xff9a52, size: .019, glow: .6,   count: 2, hz: 220},
  {name: 'tiny',   color: 0xff3a22, size: .0065, glow: .3,  count: 5, hz: 440},
];

/** [brightness 0..1, index of the current beat or -1] for star i at time t: `count` beats, then a rest. */
export function beat(i, t) { const n = STARS[i].count, gap = 1.05, u = (t + i * 1.7) % (n * gap + 3.2), k = Math.floor(u / gap), f = u - k * gap;
  return [k < n ? Math.min(1, f * 9) * Math.exp(-f * 4.2) * 1.25 : 0, k < n ? k : -1]; }

/** Adds the sky to a scene. `dirs` places the three stars; returns the uniform holding their pulse brightness. */
export function addSky(scene, dirs) {
  const skyMat = new THREE.ShaderMaterial({side: 1, depthWrite: false, uniforms: {t: time, D: {value: dirs}, C: {value: STARS.map(s => new THREE.Color(s.color))}, S: {value: STARS.map(s => s.size)}, G: {value: STARS.map(s => s.glow)}, P: {value: [0, 0, 0]}},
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
  return skyMat.uniforms.P;
}
