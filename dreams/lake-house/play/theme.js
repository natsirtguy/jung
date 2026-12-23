import * as THREE from 'three';
import {canvas, srgb, tile, fbm, noise} from './kit.js';
// What every room of this Dream shares. Captions: present tense, plain, a little dry; they notice things and never instruct.
export const theme = {font: "'IM Fell English', Georgia, serif", ink: '#eef0e6', night: '#070b10', exposure: 1.08, eye: 1.5};
/** Serif for anything painted into a texture (web fonts may not have loaded yet). */
export const print = "Georgia, 'Times New Roman', serif";

const plank = (base, su, sv) => srgb(canvas(512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); }, (u, v) => .62 + .5 * fbm(u * su, v * sv) + .16 * noise(u * su * 5, v * sv * 3)));
let made; /** Materials that belong to the house. */
export const house = () => made ??= {
  oak: new THREE.MeshStandardMaterial({map: plank('#7a5230', 3, 34), roughness: .55}),
  dark: new THREE.MeshStandardMaterial({map: plank('#4a2f1c', 3, 30), roughness: .5}),
  paint: new THREE.MeshStandardMaterial({map: plank('#3f5a55', 5, 5), roughness: .7}),
  white: new THREE.MeshStandardMaterial({map: plank('#cfcbbb', 4, 4), roughness: .6}),
  plaster: new THREE.MeshStandardMaterial({map: tile(plank('#b9ae98', 6, 6), 2, 1), roughness: .95}),
  brass: new THREE.MeshStandardMaterial({color: 0xb8863f, metalness: 1, roughness: .35}),
  iron: new THREE.MeshStandardMaterial({color: 0x1b1c1d, metalness: .6, roughness: .6}),
};
