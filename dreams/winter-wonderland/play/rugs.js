// The four songs as they sound in the deep. Three are as they were in the crossing. The market's is gentler and warmer here, on better strings, with chords under it and room to breathe.
// Also the sound a fish makes when it lights up or goes dark.
import {SONGS, hz, harp, pipe} from './songs.js';

// A bar to a line: the bass and the step it takes on the fourth beat, the chord, then the tune by half-beats. Its turns of phrase are the market's own.
const Gm = [62, 67, 70], D = [62, 66, 69], D7 = [60, 66, 69], Cm = [60, 63, 67], BARS = [
  [43, 45, Gm, [62, 0, 63, 62, 60, 58, 57, 0]],
  [38, 50, D, [57, 0, 0, 0, 54, 0, 55, 57]],
  [48, 43, Cm, [58, 0, 60, 58, 57, 55, 0, 0]],
  [38, 45, D, [54, 0, 0, 0, 0, 0, 0, 0]],
  [46, 43, [62, 65, 70], [62, 0, 63, 62, 60, 0, 58, 0]],
  [41, 45, [60, 65, 69], [57, 0, 0, 58, 60, 0, 0, 0]],
  [43, 45, Gm, [58, 0, 57, 55, 0, 0, 0, 0]],
  [38, 45, D, [54, 0, 0, 0, 0, 0, 0, 0]],

  [38, 42, D7, [66, 0, 67, 66, 63, 0, 62, 0]],
  [43, 46, Gm, [62, 0, 0, 0, 58, 0, 62, 0]],
  [48, 43, Cm, [63, 62, 60, 0, 0, 0, 58, 60]],
  [46, 45, Gm, [62, 0, 0, 0, 0, 0, 0, 0]],
  [43, 46, [58, 63, 67], [63, 0, 58, 0, 55, 0, 58, 0]],
  [48, 46, Cm, [60, 0, 58, 57, 55, 0, 0, 0]],
  [45, 42, D7, [54, 0, 55, 57, 0, 0, 54, 51]],
  [38, 42, D, [50, 0, 0, 0, 0, 0, 0, 60]],
];
const TUNE = BARS.flatMap(b => b[3]), LONG = TUNE.length, HALF = 30 / SONGS.desert.bpm;
/** How many half-beats the note at i has to itself. */
const room = i => { let n = 1; while (!TUNE[(i + n) % LONG]) n++; return n; };
let chord = Gm;

function market(S, i, at) {
  i %= LONG; const k = i % 8, [bass, step, notes] = BARS[i >> 3], n = TUNE[i], high = i >= LONG / 2;
  // The first beat has the bass, the deep side of the drum and the whole chord. The other three have one note of the chord each, and a touch of the drum's edge.
  if (!k) { chord = notes; S.pluck(hz(bass), .12, 6 * HALF, {at, cut: 900}); S.note(hz(bass), .06, 1.5, {attack: .02, at}); S.note(hz(bass) * 2, .07, .2, {attack: .004, at}); S.hiss(.035, .09, 420, 1.2, at);
    notes.forEach((c, j) => { S.pluck(hz(c), .04, 1.3, {at: at + .02 * (j + 1), pan: .3 * (j - 1), cut: 1500}); for (const q of [-1, 1]) S.note(hz(c) * (1 + .002 * q), .008, 4.6, {type: 'triangle', attack: .5, at, pan: .6 * q}); }); }
  else if (!(k % 2)) { S.pluck(hz(notes[k / 2 - 1] + 12), .019, 1.5, {at, pan: .45, cut: 2200}); S.note(hz(62), .014, .1, {attack: .004, at}); S.hiss(.015, .08, 1500, 1.1, at); }
  if (k === 6) S.pluck(hz(step), .022, .5, {at, cut: 800});
  // A note is stopped when the next begins. The second time through, a smaller oud goes along an octave above.
  if (n) { const d = room(i) * HALF; S.pluck(hz(n), k ? k % 2 ? .048 : .064 : .09, d, {at, pan: -.15}); if (high) S.pluck(hz(n + 12), .02, d, {at: at + .012, pan: -.4, cut: 3000}); }
  // The longest notes tremble in the middle, and die away before the bar is out.
  else if (k > 1 && k < 6 && TUNE[i - k] && room(i - k) > 5) for (let q = 0; q < 4; q++) S.pluck(hz(TUNE[i - k] + 12), .018 * Math.sin(Math.PI * (k - 2 + q / 4 + .25) / 4.25) * (q % 2 ? .75 : 1), .4, {at: at + q * HALF / 4, pan: -.35, cut: 2500});
}

export const TUNES = {...SONGS, desert: {...SONGS.desert, play: market}};

// Notes that sit well with everything in that place's song. The market goes by whichever chord it is on.
const STEPS = {castle: () => [62, 67, 69, 72], desert: () => chord, forest: () => [64, 67, 69, 71, 74], city: () => [62, 67, 69]};
const VOICES = {
  castle: (S, n, v, at) => harp(S, n, v, at, 1.3),
  desert: (S, n, v, at) => { S.pluck(hz(n), v * .9, 1.3, {at}); S.pluck(hz(n + 12), v * .25, .9, {at: at + .01, cut: 3000}); },
  forest: (S, n, v, at) => pipe(S, n, v, at, .8),
  city: (S, n, v, at) => { S.note(hz(n), v * .8, 1.3, {attack: .008, at}); S.note(hz(n) * 2.01, v * .13, .35, {attack: .005, at}); },
};
/** A fish of that kind was touched, and now n are glowing: two notes up to the n-th step if it lit, or two softer ones down past it if it went dark. */
export function touch(S, kind, n, on) { if (!S.on) return; const s = STEPS[kind](), step = j => s[(j + 9 * s.length) % s.length] + 12 * Math.floor(j / s.length), play = VOICES[kind];
  if (on) { play(S, step(n - 2), .05, 0); play(S, step(n - 1), .1, .1); } else { play(S, step(n - 1), .05, 0); play(S, step(n - 2), .045, .13); } }
