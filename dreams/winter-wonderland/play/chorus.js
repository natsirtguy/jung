// The four songs of the crossing at once, one bar of each to a cycle: 3, 4, 5 and 7 strokes in the same time, meeting on the first.
// Harp, oud, pipes and bells keep the sounds and turns of phrase they had there. The oud is a tone higher, which brings all four into one key.
import {SONGS, hz, harp, pipe, swim, thump} from './songs.js';

export const COUNTS = Object.fromEntries(Object.entries(SONGS).map(([k, song]) => [k, song.beats]));
export const PERIOD = 6;

// A line to a cycle: bass, pad, then a note for each stroke of castle, desert, forest and city. The first three lines bring the voices in one by one; the rest go round.
// In the second half there is also one long note to a cycle over it all, climbing to the top of the last line but one.
const INTRO = 3, SCORE = [
  [38, [57, 60, 65, 69], [62, 65, 69]],
  [44, [59, 62, 68], [71, 68, 64], [52, 53, 50, 47]],
  [45, [57, 60, 64, 67], [72, 69, 64], [57, 60, 57, 52], [76, 74, 71, 69, 71]],

  [41, [57, 60, 64, 67], [69, 67, 72], [53, 57, 60, 57], [76, 74, 72, 69, 72], [84, 88, 91, 88, 86, 84, 79]],
  [43, [59, 62, 64, 67], [71, 62, 67], [55, 59, 62, 59], [74, 71, 67, 69, 71], [83, 86, 91, 88, 86, 83, 79]],
  [40, [55, 59, 62, 67], [67, 71, 64], [52, 55, 59, 55], [71, 69, 67, 64, 67], [83, 86, 88, 86, 83, 79, 83]],
  [45, [55, 60, 64, 71], [69, 64, 67], [57, 60, 57, 52], [76, 74, 71, 69, 71], [83, 88, 91, 88, 86, 83, 79]],
  [38, [57, 60, 65, 72], [62, 65, 69], [50, 53, 57, 53], [74, 72, 69, 67, 69], [81, 84, 89, 88, 84, 86, 81]],
  [40, [55, 60, 64, 67], [67, 64, 60], [52, 55, 60, 55], [79, 76, 74, 72, 74], [83, 86, 91, 88, 86, 84, 79]],
  [41, [57, 60, 64, 69], [69, 72, 76], [53, 60, 57, 60], [69, 72, 74, 76, 79], [84, 88, 91, 93, 91, 88, 84]],
  [43, [57, 60, 62, 67], [74, 69, 67], [55, 57, 60, 62], [81, 79, 76, 74, 76], [86, 91, 93, 91, 88, 86, 84]],

  [41, [57, 60, 67, 72], [69, 67, 65], [53, 57, 60, 57], [76, 74, 72, 69, 72], [84, 88, 91, 88, 86, 84, 79], 69],
  [43, [59, 62, 64, 67], [67, 71, 74], [55, 62, 59, 55], [79, 76, 74, 71, 74], [83, 86, 91, 88, 86, 83, 86], 71],
  [44, [59, 62, 68, 71], [64, 68, 71], [56, 59, 53, 52], [76, 74, 71, 74, 76], [83, 86, 92, 88, 86, 83, 80], 74],
  [45, [57, 60, 64, 67], [72, 76, 69], [57, 60, 57, 52], [76, 74, 71, 69, 71], [88, 91, 95, 91, 88, 86, 81], 76],
  [38, [57, 60, 65, 69], [62, 65, 69], [50, 57, 53, 57], [81, 79, 74, 72, 74], [81, 84, 89, 88, 84, 86, 81], 77],
  [43, [59, 62, 65, 67], [62, 67, 71], [55, 59, 62, 59], [79, 76, 74, 76, 79], [83, 86, 91, 88, 91, 93, 95], 79],
  [36, [55, 60, 64, 67, 74], [72, 67, 76], [48, 55, 60, 55], [79, 76, 74, 72, 74], [96, 91, 88, 86, 88, 84, 79], 84],
  [40, [55, 60, 64, 67], [67, 64, 60], [52, 55, 60, 55], [76, 74, 72, 69, 67], [83, 86, 91, 88, 86, 84, 79], 79],
];
const row = c => c < SCORE.length ? c : INTRO + (c - INTRO) % (SCORE.length - INTRO);
/** How strongly a line is played: it grows all the way to the last line but one, then falls back. */
const force = r => r < INTRO || r === SCORE.length - 1 ? .87 : .8 + .35 * (r - INTRO) / (SCORE.length - 2 - INTRO);

// The first stroke of each voice is a little stronger, being the one they share. Bells here ring once, without the echo they had in the city, so that seven sounds like seven.
const VOICES = {
  castle: [.45, (S, n, at, k) => harp(S, n, k ? .1 : .13, at, 2.6)],
  desert: [-.6, (S, n, at, k) => S.pluck(hz(n), k ? .075 : .1, 1.4, {at, cut: 2200})],
  forest: [-.2, (S, n, at, k) => pipe(S, n, k ? .08 : .1, at, 1.5)],
  city: [.7, (S, n, at, k) => { S.note(hz(n), k ? .05 : .065, 1.9, {attack: .008, at}); S.note(hz(n) * 2.01, k ? .008 : .011, .5, {attack: .005, at}); }],
};
const from = (S, pan, q) => ({note: (f, v, d, o) => S.note(f, v * q, d, {pan, ...o}), pluck: (f, v, d, o) => S.pluck(f, v * q, d, {pan, ...o}), hiss: (v, ...a) => S.hiss(v * q, ...a)});

/** What lies under them, once a cycle: a deep note where they meet, and a chord that swells and sinks over it like a wave.
 *  Then a note of the next chord gathers towards the next meeting: the first that does not rub against this one. */
function bed(S, [bass, pad, , , , , high], at, q, [, next]) {
  thump(S, hz(bass), .2 * q, at); harp(S, bass + 12, .08 * q, at, 3); S.note(hz(bass), .15 * q, PERIOD * .95, {attack: .03, at}); S.note(hz(bass), .07 * q, PERIOD * .7, {attack: PERIOD * .45, at}); S.hiss(.03 * q, 2.4, 420, .6, at);
  pad.forEach((n, i) => swim(S, n, .021 * q, at, PERIOD * 1.1, PERIOD * (.25 + .06 * i))); if (high) swim(S, high, .02 * q, at, PERIOD, PERIOD * .3, 'sine');
  const rubs = n => pad.some(p => [1, 11].includes(Math.abs(p - n) % 12)), to = next.find(n => !rubs(n)) ?? next[0];
  S.note(hz(to), .05 * q, 1.5, {type: 'triangle', attack: PERIOD * .4, at: at + PERIOD * .6});
}

/** tick(dt, on) keeps time and sounds what is due. `cycle` is how many whole cycles have gone by, and `phase` how far through this one it is: a voice of n sounds at each k/n.
 *  A frame that takes no time is only a picture of the room, and makes no sound. */
export function chorus(sound) {
  const parts = [[1, (c, at) => bed(sound, SCORE[row(c)], at, force(row(c)), SCORE[row(c + 1)])],
    ...Object.entries(COUNTS).map(([name, n], v) => { const [pan, play] = VOICES[name]; return [n, (c, at, k) => { const r = row(c), notes = SCORE[r][v + 2]; if (notes) play(from(sound, pan, force(r)), notes[k], at, k); }]; })];
  let t = 0, heard = null, going = false, next = [];
  return {
    get phase() { return Math.max(0, t) % 1; },
    get cycle() { return Math.max(0, Math.floor(t)); },
    tick(dt, on) { if (!dt) return; if (!on) { going = false; return; } if (!going) { going = true; t = -.1 / PERIOD; heard = null; next = parts.map(() => 0); }
      // While there is sound, follow its clock, so that the fish and the notes agree. Whatever was missed is left out.
      const now = sound.on ? sound.now : null; t += (now !== null && heard !== null ? now - heard : dt) / PERIOD; heard = now;
      parts.forEach(([n, play], p) => { if (next[p] / n < t - .05 / PERIOD) next[p] = Math.ceil(t * n);
        for (let i; (i = next[p]) / n < t + .3 / PERIOD; next[p]++) if (now !== null) play(Math.floor(i / n), Math.max(0, (i / n - t) * PERIOD), i % n); }); }};
}
