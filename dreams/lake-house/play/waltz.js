// A struck string, a flourish, and a waltz.
/** One struck string. `midi` is the note's number, 60 for middle C. */
export function strike(sound, midi, v = .3, at = 0) { const f = 440 * 2 ** ((midi - 69) / 12), long = 3.4 - Math.max(0, midi - 48) * .05, pan = (midi - 66) / 40; [[1, 1, 1], [2, .42, .7], [3, .2, .5], [4, .1, .35], [5.02, .05, .25]].forEach(([k, a, d], i) => { for (const s of i ? [1] : [.9992, 1.0009]) sound.note(f * k * s, v * a * (i ? 1 : .55), long * d, {at, attack: .004, pan, type: i ? 'sine' : 'triangle'}); }); if (!at) sound.hiss(v * .12, .03, 1400, 1); }
const f = m => 440 * 2 ** ((m - 69) / 12), BEAT = .47;
export const BAR3 = BEAT * 3;
const strings = (sound, notes, v, long, at = 0, attack = .5) => notes.forEach((m, i) => { for (const d of [.9965, 1.0035]) sound.note(f(m) * d, v, long, {at, attack, type: 'triangle', pan: (d > 1 ? .6 : -.6) * (i % 2 ? 1 : .6)}); });
const D = [38, 57, 62, 66], Bm = [35, 54, 59, 62], G = [43, 55, 59, 62], A = [45, 55, 61, 64], Fm = [42, 57, 61, 66], Em = [40, 55, 59, 64];
// bass and chord, then the tune as [note, beats]
const bars = [[D, [78, 2], [81, 1]], [Bm, [83, 2], [81, 1]], [G, [79, 2], [83, 1]], [A, [81, 3]], [D, [78, 1], [79, 1], [81, 1]], [Bm, [86, 2], [83, 1]], [G, [83, 1], [81, 1], [79, 1]], [A, [76, 3]],
  [G, [83, 2], [86, 1]], [Fm, [85, 1], [81, 1], [78, 1]], [Em, [79, 2], [83, 1]], [A, [81, 1], [79, 1], [76, 1]], [D, [78, 2], [81, 1]], [G, [86, 2], [83, 1]], [A, [81, 1], [79, 1], [76, 1]], [D, [74, 3]]];
/** One bar. Without `lead` it is only the accompaniment, held back. */
export function waltz(sound, bar, gain = 1, lead = true) {
  const [c, ...tune] = bars[bar % 16]; strings(sound, c.slice(1), .017 * gain, BAR3 * 1.3, 0, .35); if (!lead) return; const second = bar % 32 > 15;
  strike(sound, c[0], .2 * gain, .001); for (const b of [1, 2]) for (const m of c.slice(1)) strike(sound, m, .05 * gain, b * BEAT);
  let at = .001; for (const [m, n] of tune) { strike(sound, m, .2 * gain, at); if (second) { strike(sound, m + 12, .07 * gain, at); sound.note(f(m - 12), .035 * gain, n * BEAT, {at, attack: .08, type: 'triangle'}); } at += n * BEAT; }
}
/** Up the whole keyboard, and then everything at once. */
export function flourish(sound, at = 0) { const run = [38, 45, 50, 54, 57, 62, 66, 69, 74, 78, 81, 86, 90, 93, 98]; run.forEach((m, i) => strike(sound, m, .12 + .008 * i, at + .001 + i * .085)); const end = at + run.length * .085 + .12; for (const m of [26, 38, 50, 57, 62, 66, 74, 81, 86]) strike(sound, m, .15, end); strings(sound, [50, 57, 62, 66, 69, 74], .035, 5, end - .7, .8); [0, 1, 2, 3].forEach(i => sound.note(f([98, 102, 105, 110][i]), .03, 2.5, {at: end + .3 + i * .16})); }
export const swell = (sound, chord, at = 0, v = .03) => strings(sound, chord, v, 3, at, 1);
