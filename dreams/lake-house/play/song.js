// The music in the dock. Every wheel has a phrase of its own, told apart by its voice and how many notes it has.
// The notes climb when the wheel runs clockwise and fall when it runs the other way.
const D = 293.66, up = (f, s) => f * 2 ** (s / 12);
export const phrases = {
  cup: {base: D, steps: [0, 7], gap: .62, type: 'sine', v: .28, ring: 1.7},
  window: {base: up(D, 7), steps: [0, 5, 9], gap: .46, type: 'triangle', v: .13, ring: 1.2},
  lamp: {base: up(D, 12), steps: [0, 4, 7, 12], gap: .32, type: 'sine', v: .15, ring: 1.6},
  key: {base: up(D, 12), steps: [0, 2, 4, 7, 9], gap: .17, type: 'triangle', v: .12, ring: .45},
  book: {base: up(D, -5), steps: [0, 2, 4, 5, 7, 9], gap: .27, type: 'triangle', v: .19, ring: .7},
};
/** Play a wheel's phrase. `pan` is -1 left to 1 right. Returns how long it takes. */
export function sing(sound, kind, turn, {pan = 0, gain = 1} = {}) {
  const p = phrases[kind], notes = turn > 0 ? p.steps : [...p.steps].reverse();
  notes.forEach((s, i) => { const f = up(p.base, s), at = .05 + i * p.gap; sound.note(f, p.v * gain, p.ring, {type: p.type, at, pan}); sound.note(f * 2, p.v * gain * .22, p.ring * .5, {at, pan}); });
  return notes.length * p.gap;
}
/** The answer a wheel gets when it is where it should be: a low, settled chord. */
export const settle = (sound, at, pan) => { for (const s of [-12, -5, 0]) sound.note(up(D, s), .09, 1.6, {at, pan, attack: .04}); };
const chords = [[-12, -5, -3, 0], [-15, -8, -3, 0], [-17, -10, -5, -3], [-17, -10, -5, 0]], uneasy = [-17, -11, -5];
export const BAR = 7;
/** One slow chord of the bed underneath. */
export const pad = (sound, bar, {gain = 1, dark = false} = {}) => { for (const s of dark ? uneasy : chords[bar % 4]) for (const d of [.997, 1.003]) sound.note(up(D, s) * d, .015 * gain, BAR + 2, {type: 'triangle', attack: 2.6, pan: d > 1 ? .5 : -.5}); };
