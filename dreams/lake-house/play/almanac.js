// What is printed in the house: the almanac, and the five books that can only be read by starlight. Pages, almanac and solution all come from here and from readers.js.
import {canvas, srgb, fbm} from './kit.js';
import {print} from './theme.js';
import {five, byKey} from './readers.js';
import {figures} from './courses.js';
/** Which of the ladder's eight stops, numbered clockwise from just right of north, is under each reader's book. */
export const seat = {digory: 6, jill: 3, caspian: 0, shasta: 5, lucy: 2}, STOPS = 8;
/** The brightest star in each figure, by its number in courses.js: the one that rests on the book. */
export const guide = {digory: 14, jill: 0, caspian: 3, shasta: 13, lucy: 10};
/** The readers, earliest first: the order in which the tablet wants their words. */
export const told = [...five].sort((a, b) => a.year - b.year).map(p => p.key);
export const readerOf = year => five.find(p => p.year === year)?.key;
// Things that happened, or will. `says` is the almanac's entry. `page` is how the books put it: two lines, with the word that can be touched in stars.
export const events = {
  1953: {says: ['The highest mountain is', 'climbed for the first time.'], page: ['Somebody stood, at last,', 'on the highest *mountain*.']},
  1954: {says: ['A mile is run in under four', 'minutes, for the first time.'], page: ['Four laps of a wet track:', 'one very quick *mile*.']},
  1962: {says: ['An American circles the', 'Earth, three times.'], page: ['Three times *round* the world,', 'in under five hours.']},
  1969: {says: ['The first people walk', 'on the Moon.'], page: ['Somebody took a first, slow', '*walk* on the Moon.']},
  1971: {says: ['The first car is driven', 'on the Moon.'], page: ['Two people went for a *drive*,', 'where there are no roads.']},
  1977: {says: ['Two ships leave for the stars,', 'each with a gold record.'], page: ['They sent a golden *record*', 'out past the planets.']},
  1986: {says: ['Halley’s Comet comes back,', 'as arranged.'], page: ['A *comet* kept its promise,', 'and came back.']},
  1987: {says: ['A star explodes, and can be', 'seen without a telescope.'], page: ['Far away, a *star* blew up,', 'and people just looked up.']},
  1990: {says: ['A great telescope is', 'put into orbit.'], page: ['They hung a *telescope*', 'up above the weather.']},
  2031: {says: ['The Moon crosses the Sun,', 'over India.'], page: ['The *Moon* will cross the Sun,', 'and India will look up.']},
};
const mix = {digory: [1986, 1953, 1954, 1962], jill: [1969, 1962, 1990, 1953], caspian: [1954, 1969, 1977, 1971], shasta: [1987, 1990, 1986, 1962], lucy: [1971, 1987, 2031, 1977]};
export const wordOf = year => events[year].page.join(' ').match(/\*(.+)\*/)[1];
/** A reader's page: four words that can be touched, one of them from the reader's own year. */
export const choices = Object.fromEntries(five.map(p => [p.key, mix[p.key].map(year => ({year, word: wordOf(year), right: year === p.year}))]));

export const W = 900, H = 1500;
const FONT = `italic 56px ${print}`, BOLD = `bold 72px ${print}`, TOP = 560, PITCH = 238, LINE = 84;
/** Lays a page out. Calls put(text, x, y, choice or null) for each run of text; x is its left end. Returns where the four words are: {x, y, w}. */
function lay(g, key, put = () => {}) {
  g.textAlign = 'left'; return mix[key].map((year, i) => { let spot; events[year].page.forEach((line, j) => { const runs = line.split('*').map((t, k) => ({t, hot: k % 2 === 1})), wide = r => (g.font = r.hot ? BOLD : FONT, g.measureText(r.t).width), all = runs.reduce((a, r) => a + wide(r), 0); let x = (W - all) / 2; const y = TOP + i * PITCH + j * LINE;
    for (const r of runs) { const w = wide(r); if (r.t) put(r.t, x, y, r.hot ? i : null); if (r.hot) spot = {x: x + w / 2, y: y - 22, w}; x += w; } }); return spot; });
}
export const places = key => lay(document.createElement('canvas').getContext('2d'), key);
/** A page of silver print on midnight paper. `lit`: whether its own word has been touched. */
export const starPage = (key, lit) => srgb(canvas(W, H, (g, w, h) => { const p = byKey[key], f = figures[key]; g.fillStyle = '#0e1730'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5d75a8'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
  const at = ([x, y]) => [w / 2 + x * 130, 225 + y * 130]; g.strokeStyle = '#7f9bd0'; g.lineWidth = 3; for (const [a, b] of f.lines) { g.beginPath(); g.moveTo(...at(f.stars[a])); g.lineTo(...at(f.stars[b])); g.stroke(); } g.fillStyle = '#fff6dc'; for (const s of f.stars) { g.beginPath(); g.arc(...at(s), 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.font = `64px ${print}`; g.fillStyle = '#e8ecf8'; g.fillText(p.name, w / 2, 450);
  lay(g, key, (t, x, y, i) => { const gold = i !== null && lit && choices[key][i].right; g.font = i === null ? FONT : BOLD; g.fillStyle = gold ? '#ffd35c' : i === null ? '#b9c4de' : '#ffffff'; g.fillText(t, x, y); if (i !== null) { g.fillStyle = gold ? '#ffd35c' : '#8fb0f0'; const n = g.measureText(t).width; for (let d = 4; d < n; d += 18) g.fillRect(x + d, y + 15, 6, 6); } }); }));
export const almanac = () => srgb(canvas(W, H, (g, w, h) => { g.fillStyle = '#eee4cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2119'; g.textAlign = 'center'; g.font = `italic 66px ${print}`; g.fillText('What Happened, and When', w / 2, 105, 800); g.fillRect(w / 2 - 60, 135, 120, 4);
  g.textAlign = 'left'; Object.entries(events).forEach(([y, e], i) => { const t = 214 + i * 122; g.font = `bold 64px ${print}`; g.fillText(y, 56, t + 26); g.font = `48px ${print}`; e.says.forEach((l, j) => g.fillText(l, 236, t + j * 52, 625)); });
  g.textAlign = 'center'; g.font = `italic 44px ${print}`; g.fillText('The last entry is a little early.', w / 2, 1450); }, (u, v) => (.9 + .14 * fbm(u * 6, v * 9)) * (1 - .2 * Math.max(0, 1 - u * 9))));
/** The tablet on the bookcase: five lines to be filled, between the first words of a story and the last. */
export const tablet = () => { const t = srgb(canvas(640, 1160, () => {})), g = t.image.getContext('2d'); let was; return {t, set(words) { const s = words.join(); if (s === was) return; was = s; g.fillStyle = '#1b1a1c'; g.fillRect(0, 0, 640, 1160); g.strokeStyle = '#c9a052'; g.lineWidth = 8; g.strokeRect(16, 16, 608, 1128); g.textAlign = 'center'; g.fillStyle = '#e3c27a'; g.font = `italic 74px ${print}`; g.fillText('Long ago,', 320, 125); g.fillText('and not yet.', 320, 1085);
  for (let i = 0; i < 5; i++) { const y = 178 + i * 164; g.fillStyle = words[i] ? '#33270f' : '#0c0c0e'; g.fillRect(60, y, 520, 140); g.strokeStyle = '#6d5528'; g.lineWidth = 4; g.strokeRect(60, y, 520, 140); if (words[i]) { g.fillStyle = '#ffd97a'; g.font = `bold 96px ${print}`; g.fillText(words[i], 320, y + 102, 480); } } t.needsUpdate = true; }}; };
