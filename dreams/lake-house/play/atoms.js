// The atoms in the cabinet, and what they make when they are stuck together. An atom is drawn from its number and nothing else: balls, diamonds, triangles and squares, one kind for each place.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvas, srgb, TAU, V} from './kit.js';
import {print} from './theme.js';
/** What the cabinet holds. */
export const primes = [2, 3, 5, 7, 11, 13, 29, 61, 73, 109, 241, 503, 677, 977, 1201, 1987];
export const MOST = 8, WIDEST = 8;
export const product = list => list.reduce((a, p) => a * p, 1);
export const factors = n => { const out = []; for (let p = 2; n > 1; p++) while (n % p === 0) { out.push(p); n /= p; } return out; };
/** Whether the machine has room for these. */
export const fits = list => list.length <= MOST && String(product(list)).length <= WIDEST;
const NAMES = [['ball', 'balls'], ['diamond', 'diamonds'], ['triangle', 'triangles'], ['square', 'squares']], COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const digits = p => [...String(p)].reverse().map(Number);
/** An atom in words, as it looks. */
export const looks = p => digits(p).map((d, i) => d && `${COUNT[d]} ${NAMES[i][+(d > 1)]}`).filter(Boolean).reverse().join(', ').replace(/, ([^,]*)$/, ' and $1');
const TINT = [0xffcf4a, 0x58aefc, 0xff6250, 0x79dd86], tint = TINT.map(c => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .42, roughness: .35})), glass = new THREE.MeshStandardMaterial({color: 0x1a2440, emissive: 0x0c1428, roughness: .85}), rim = new THREE.MeshStandardMaterial({color: 0xb8863f, emissive: 0x4a3414, metalness: .7, roughness: .4}), groove = new THREE.MeshBasicMaterial({color: 0x35456e}), bond = new THREE.MeshStandardMaterial({color: 0xb9c2d0, emissive: 0x3a4152, metalness: .5, roughness: .35});
// ring and size of each place, by how many places there are
const PLAN = [, [[.5, .19]], [[.3, .1], [.7, .19]], [[.22, .08], [.49, .145], [.8, .17]], [[.2, .07], [.42, .12], [.66, .14], [.9, .15]]];
const arrow = new THREE.Shape([[0, 1], [.92, -.62], [-.92, -.62]].map(p => new THREE.Vector2(...p)));
const shape = [s => new THREE.SphereGeometry(s, 16, 12), s => { const g = new THREE.OctahedronGeometry(s); g.scale(.72, 1.08, .6); return g; }, s => { const g = new THREE.ExtrudeGeometry(arrow, {depth: .5, bevelEnabled: false}); g.scale(s, s, s); return g; }, s => new THREE.BoxGeometry(s * 1.7, s * 1.7, s)];
const parts = {}, disc = new THREE.CylinderGeometry(1, 1, .14, 48).rotateX(Math.PI / 2), edge = new THREE.TorusGeometry(1, .045, 10, 48);
const partsOf = p => parts[p] ??= digits(p).map((d, i, all) => { const [r, s] = PLAN[all.length][i]; if (!d) return null; return mergeGeometries(Array.from({length: d}, (_, k) => { const a = k * TAU / d, alone = !i && d === 1, g = shape[i](s * (alone && all.length === 1 ? 1.5 : 1)).toNonIndexed(); g.deleteAttribute('uv'); g.rotateZ(-a); g.translate(alone ? 0 : r * Math.sin(a), alone ? 0 : r * Math.cos(a), .1); return g; })); });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = false; return o; };
/** One atom, a unit from middle to edge, facing +z. */
export function atom(p) { const g = new THREE.Group(); g.add(mesh(disc, glass), mesh(edge, rim)); const n = digits(p).length; PLAN[n].forEach(([r]) => { const t = mesh(new THREE.TorusGeometry(r, .008, 6, 40), groove); t.position.z = .075; g.add(t); }); partsOf(p).forEach((q, i) => q && g.add(mesh(q, tint[i]))); return g; }
/** Atoms stuck together, the largest in the middle. The same atoms always make the same molecule. It fits in a circle of radius `room`, and no atom is larger than `most`. */
export function molecule(list, room, most) {
  const out = new THREE.Group(), inner = new THREE.Group(); out.add(inner); if (!list.length) return out; const all = [...list].sort((a, b) => b - a), m = all.length - 1, q = m > 2 ? Math.max(2.42, 1.16 / Math.sin(Math.PI / m)) : 2.42;
  const at = all.map((_, i) => { if (!i) return V(); const a = m === 1 ? 0 : m === 2 ? [.7, 2.44][i - 1] : Math.PI / 2 + (i - 1) * TAU / m; return V(q * Math.cos(a), q * Math.sin(a), 0); }), box = new THREE.Box3().setFromPoints(at), mid = box.getCenter(V());
  all.forEach((p, i) => { const a = atom(p); a.position.copy(at[i]).sub(mid); inner.add(a); if (i) { const b = mesh(new THREE.CylinderGeometry(.17, .17, q, 14), bond), d = at[i].clone().normalize(); b.quaternion.setFromUnitVectors(V(0, 1, 0), d); b.position.copy(at[i]).multiplyScalar(.5).sub(mid); b.position.z = -.16; inner.add(b); } });
  const far = Math.max(...at.map(p => p.distanceTo(mid))) + 1.06; inner.scale.setScalar(Math.min(most, room / far)); return out; }
/** The machine's windows, which show a number. */
export const windows = () => { const t = srgb(canvas(1200, 200, () => {})), g = t.image.getContext('2d'); let was; return {t, set(n) { const s = n ? String(n).padStart(WIDEST, ' ') : ' '.repeat(WIDEST); if (s === was) return; was = s; g.fillStyle = '#8f6a34'; g.fillRect(0, 0, 1200, 200); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 158px ${print}`; [...s].forEach((c, i) => { const q = g.createLinearGradient(0, 10, 0, 190); for (const [k, v] of c === ' ' ? [[0, '#0b0a0a'], [.5, '#23201c'], [1, '#0b0a0a']] : [[0, '#6f6857'], [.4, '#f3ead0'], [.6, '#f3ead0'], [1, '#6f6857']]) q.addColorStop(k, v); g.fillStyle = q; g.fillRect(i * 150 + 6, 10, 138, 180); g.fillStyle = '#17130f'; g.fillText(c, i * 150 + 75, 108); }); t.needsUpdate = true; }}; };
