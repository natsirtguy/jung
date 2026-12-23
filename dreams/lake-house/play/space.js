// Everything a long way off: stars, a planet, and whatever is out there with them.
import * as THREE from 'three';
import {adder} from './kit.js';
import {rand} from './lake.js';
const vert = 'varying vec3 d; varying vec3 nn; void main(){d=(modelMatrix*vec4(position,1.)).xyz; nn=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*vec4(d,1.);}';
const cloud = `${rand} float f3(vec3 p){return (n(p.xy)+n(p.yz+7.)+n(p.zx+13.))/3.;} float fb(vec3 p){return f3(p)*.5+f3(p*2.1)*.27+f3(p*4.3)*.15+f3(p*9.)*.08;}`;

export function space(scene, drift) {
  const add = adder(scene), plain = o => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; return o; }, g = new THREE.Group(); scene.add(g);
  plain(add(new THREE.SphereGeometry(190, 48, 32), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, vertexShader: vert, fragmentShader: `varying vec3 d; ${cloud}
    float stars(vec3 v,float s,float cut){vec3 a=abs(v); vec2 p=a.x>a.y&&a.x>a.z?v.yz/a.x+3.:a.y>a.z?v.xz/a.y+7.:v.xy/a.z+11.; p*=s; vec2 i=floor(p),f=fract(p)-.5; float r=h(i); vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7; float z=length(f-o); return step(cut,r)*(smoothstep(.055,.0,z)*1.5+smoothstep(.2,0.,z)*.05)*(.3+h(i+1.));}
    void main(){vec3 v=normalize(d); float a=fb(v*3.+4.),b=fb(v*5.+a*2.); vec3 c=vec3(.006,.010,.018); c+=vec3(.05,.12,.16)*smoothstep(.42,.75,a)*1.6; c+=vec3(.22,.11,.08)*smoothstep(.5,.75,b)*smoothstep(.4,.7,a);
      c+=vec3(.9,.95,1.)*(stars(v,26.,.84)+stars(v,60.,.80)*.6)+vec3(1.,.8,.6)*stars(v,18.,.93); gl_FragColor=vec4(c,1.);}`}), 0, 0, 0, g)).renderOrder = -5;
  // the planet: mostly weather
  const planet = plain(add(new THREE.SphereGeometry(62, 96, 64), new THREE.ShaderMaterial({uniforms: {t: drift}, vertexShader: vert, fragmentShader: `uniform float t; varying vec3 d,nn; ${cloud}
    void main(){vec3 N=normalize(nn),L=normalize(vec3(.75,.55,.25)),E=normalize(cameraPosition-d); float w=fb(N*vec3(3.,6.,3.)+vec3(t*.004,0.,0.)); w=fb(N*vec3(4.,9.,4.)+w*2.4+vec3(t*.006,0.,0.)); float s=max(0.,dot(N,L)); vec3 c=mix(vec3(.05,.16,.20),vec3(.62,.70,.70),smoothstep(.4,.62,w));
      gl_FragColor=vec4(c*(s*.5+.008)+vec3(.2,.5,.6)*pow(1.-max(0.,dot(N,E)),3.)*(s*1.2+.03),1.);}`}), -62, -58, -128, g));
  // far off to the west, not quite there
  const dim = {value: 0}, far = new THREE.Group(); far.position.set(-120, 7, 6); scene.add(far); const s = new THREE.Shape(); s.moveTo(0, .7); s.lineTo(.8, .5); s.lineTo(3.0, .9); s.lineTo(5.6, -1.7); s.lineTo(5.3, -2.2); s.lineTo(2.6, -.3); s.lineTo(.7, -.6); s.lineTo(0, -.9); s.lineTo(-.7, -.6); s.lineTo(-2.6, -.3); s.lineTo(-5.3, -2.2); s.lineTo(-5.6, -1.7); s.lineTo(-3, .9); s.lineTo(-.8, .5);
  const shape = plain(add(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({color: 0x01100a, transparent: true, side: 2}), 0, 0, 0, far)), spark = plain(add(new THREE.CircleGeometry(.16, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(.2, 1.3, .5), transparent: true, side: 2}), 0, .1, .1, far)); far.rotation.y = Math.PI / 2; far.scale.setScalar(1.2);
  return {g, planet, far, show(v) { dim.value = v; shape.material.opacity = v; spark.material.opacity = v * .8; }};
}
