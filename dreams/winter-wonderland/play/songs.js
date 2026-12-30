// Four songs, one for each part of the crossing. `beats` is how many there are to a bar; the counts wanted, and the lights that keep time, all come from it.
// play(sound, i, at) plays whatever falls on the i-th half-beat, `at` seconds from now.
export const hz = n => 440 * 2 ** ((n - 69) / 12);

export const harp = (S, n, v, at, d = 1.5) => { S.note(hz(n), v, d, {type: 'triangle', attack: .004, at}); S.note(hz(n + 12), v * .22, d * .4, {attack: .004, at}); };
export const oud = (S, n, v, at, d = .55) => { S.note(hz(n), v, d, {type: 'triangle', attack: .003, at}); S.note(hz(n), v * .22, d * .35, {type: 'sawtooth', attack: .003, at}); S.note(hz(n + 19), v * .1, .1, {attack: .003, at}); };
export const pipe = (S, n, v, at, d = .7) => { S.note(hz(n), v, d, {attack: .05, at}); S.note(hz(n + 12), v * .13, d * .7, {attack: .07, at}); S.hiss(v * .22, .16, hz(n) * 2, 2.5, at); };
// Two slightly different pitches at once, so that it swims.
export const swim = (S, n, v, at, d, attack = 1.1, type = 'triangle') => { S.note(hz(n) * .9965, v, d, {type, attack, at, pan: -.5}); S.note(hz(n) * 1.0035, v, d, {type, attack, at, pan: .5}); };
const bell = (S, n, v, at) => { for (const [k, q, pan] of [[0, 1, -.15], [.36, .42, .5], [.72, .2, -.5]]) { S.note(hz(n), v * q, 1.1, {attack: .008, at: at + k, pan}); S.note(hz(n) * 2.01, v * q * .16, .3, {attack: .005, at: at + k, pan}); } };
export const thump = (S, f, v, at) => { S.note(f, v, .24, {attack: .004, at}); S.note(f * 1.9, v * .35, .07, {attack: .003, at}); };

const TRIADS = {Dm: [50, 65, 69], C: [48, 64, 67], Am: [45, 60, 64], F: [53, 65, 69], G: [43, 62, 67]};
const WALTZ = {bars: ['Dm', 'C', 'Dm', 'Am', 'F', 'C', 'G', 'Dm'], tune: [74, 0, 77, 0, 81, 0, 79, 0, 76, 0, 72, 0, 77, 0, 76, 74, 77, 0, 76, 0, 69, 0, 0, 0, 81, 0, 81, 79, 77, 0, 79, 0, 76, 0, 79, 0, 77, 76, 74, 0, 71, 0, 74, 0, 0, 0, 0, 0]};
const MARKET = [62, 0, 63, 62, 60, 58, 57, 0, 57, 58, 60, 58, 57, 55, 54, 0, 54, 55, 57, 0, 58, 57, 55, 54, 51, 54, 51, 0, 50, 0, 0, 0, 66, 0, 67, 66, 63, 0, 62, 0, 63, 62, 60, 0, 62, 60, 58, 57, 58, 57, 55, 54, 55, 0, 57, 0, 54, 51, 50, 0, 50, 0, 0, 0];
const WOODS = [76, 0, 0, 74, 71, 0, 69, 0, 71, 0, 74, 0, 71, 0, 67, 0, 69, 0, 0, 0, 71, 0, 0, 69, 67, 0, 64, 0, 67, 0, 69, 0, 67, 0, 64, 0, 0, 0, 0, 0];
const HAZE = {chords: [[41, 57, 60, 64, 67], [45, 55, 60, 64, 71], [38, 57, 60, 65, 72], [36, 55, 59, 64, 67]], tune: [72, 0, 0, 76, 0, 79, 0, 0, 76, 0, 74, 0, 0, 0, 71, 0, 0, 72, 0, 76, 0, 0, 72, 0, 67, 0, 0, 0, 69, 0, 0, 72, 0, 77, 0, 76, 0, 0, 72, 0, 74, 0, 71, 0, 0, 74, 0, 79, 0, 0, 76, 0, 74, 0, 0, 0]};

export const SONGS = {
  castle: {beats: 3, bpm: 98, wind: .7, colour: 0xff7a5c, play(S, i, at) { const k = i % 6, [bass, a, b] = TRIADS[WALTZ.bars[Math.floor(i / 6) % 8]], n = WALTZ.tune[i % 48];
    if (!k) { harp(S, bass, .16, at, 2); harp(S, bass - 12, .1, at, 2); } else if (k === 2 || k === 4) { harp(S, a, .045, at, .7); harp(S, b, .045, at, .7); } if (n) harp(S, n, .085, at); }},
  desert: {beats: 4, bpm: 104, wind: 1.15, colour: 0xffb23c, play(S, i, at) { const k = i % 8, n = MARKET[i % 64];
    if (!k) { oud(S, 38, .15, at, 1.6); thump(S, 78, .3, at); } if (k === 4) thump(S, 92, .15, at); if ([1, 3, 6].includes(k)) S.hiss(.07, .05, 2500, 2, at); if (k === 2) S.hiss(.04, .04, 3400, 3, at); if (n) oud(S, n, .1, at); }},
  forest: {beats: 5, bpm: 80, wind: .32, colour: 0x9dffb4, play(S, i, at) { const k = i % 10, n = WOODS[i % 40];
    if (!k) { thump(S, 62, .32, at); S.note(hz(40), .07, 3, {type: 'triangle', attack: .1, at}); S.note(hz(52), .05, 3, {attack: .2, at}); } else if (!(k % 2)) { S.note(820, .022, .05, {type: 'triangle', attack: .002, at}); S.hiss(.02, .03, 1700, 4, at); } if (k === 6) S.note(hz(47), .05, 1.6, {attack: .08, at}); if (n) pipe(S, n, .1, at, n && !WOODS[(i + 1) % 40] ? .95 : .5); }},
  city: {beats: 7, bpm: 112, wind: 2.5, colour: 0x4fe0ff, play(S, i, at) { const k = i % 14, [root, ...c] = HAZE.chords[Math.floor(i / 14) % 4], n = HAZE.tune[i % 56];
    if (!k) { thump(S, 52, .36, at); S.note(hz(root), .17, 1.5, {attack: .01, at}); S.note(hz(root + 12), .05, 1, {type: 'triangle', attack: .01, at}); for (const q of c) swim(S, q, .017, at, 3.4); S.note(hz(c[2] + 24), .035, 1.6, {attack: .004, at}); } else if (k === 4 || k === 8) { thump(S, 58, .15, at); S.note(hz(root), .07, .5, {attack: .01, at}); }
    if (k && !(k % 2)) S.hiss(.022, .05, 6200, .8, at); if (k % 2) S.hiss(.007, .03, 9000, .8, at); if (k === 6 || k === 12) S.hiss(.03, .11, 1900, 1.4, at); if (n) bell(S, n, .062, at); }},
};

/** Keeps the time of whichever song is on. beat() is how far through the bar it is; tick(dt, name) moves it along and sounds what is due. */
export function player(sound, songs = SONGS) {
  let name = '', beat = 0, next = 0, heard = null;
  return {
    get beat() { return beat; },
    /** How bright a light should be that keeps time: full on the first beat of the bar, fainter on the rest. */
    pulse() { const b = songs[name]; if (!b) return 0; const k = beat % b.beats, f = k % 1; return (k < 1 ? 1 : .3) * Math.exp(-f * 3.2) * Math.min(1, f * 14); },
    tick(dt, want) { if (want !== name) { name = want; beat = -.15; next = 0; heard = null; } const g = songs[name]; if (!g) return; const rate = g.bpm / 60, on = sound.on, now = on ? sound.now : null;
      // While there is sound, follow its clock, so that the lights and the notes agree.
      const d = on && heard !== null ? now - heard : dt; heard = now; beat += d * rate; if (next / 2 < beat - .3) next = Math.ceil(beat * 2);
      while (next / 2 < beat + .3 * rate) { if (on) g.play(sound, next, Math.max(0, (next / 2 - beat) / rate)); next++; } }};
}
