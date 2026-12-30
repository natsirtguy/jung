// What is printed in the house: the almanac, the readers' five books, and the one with lines to be filled in. Pages, almanac and solution all come from here and from readers.js.
import {canvas, srgb, fbm} from './kit.js';
import {print} from './theme.js';
import {five, aloud, byKey} from './readers.js';
import {figures} from './courses.js';
/** Which of the ladder's eight stops, numbered clockwise from just right of north, is under each reader's book. */
export const seat = {digory: 6, jill: 3, caspian: 0, shasta: 5, lucy: 2}, STOPS = 8;
/** The brightest star in each figure, by its number in courses.js: the one that rests on the book. */
export const guide = {digory: 14, jill: 0, caspian: 3, shasta: 13, lucy: 10};
/** The readers, in the order of the notebook in the first room: the order in which the lines want their words. */
export const told = aloud.map(i => five[i].key);
export const readerOf = year => five.find(p => p.year === year)?.key;
/** The almanac. It never uses the word that the books do. */
export const events = {
  1953: ['The highest mountain is', 'climbed for the first time.'],
  1954: ['Somebody runs 1,609 metres', 'in under four minutes.'],
  1962: ['John Glenn goes round the', 'Earth, three times.'],
  1969: ['The first people walk', 'on the Moon.'],
  1971: ['Two people go for a drive,', 'on the Moon.'],
  1977: ['Two ships set out past the', 'planets, each with a gold record.'],
  1986: ['Halley’s Comet comes back,', 'as arranged.'],
  1987: ['A far-off sun blows up, and', 'can be seen from here.'],
  1990: ['A great telescope is', 'put up above the weather.'],
  2031: ['The ISS is brought down, on', 'purpose, into the sea.'],
};
/** What each reader's book says, and the word in it that has to do with the reader's year. `also`: other ways of writing it down. */
export const stories = {
  lucy: {word: 'station', also: ['space station', 'railway station', 'train station'], text: ['She was off the train first,', 'as usual. The station was empty,', 'but for a lamp-post in the snow,', 'and a clock that was right about', 'some other day. She told them', 'all about it. Nobody believed her,', 'though she kept a record.']},
  shasta: {word: 'star', also: [], text: ['The horse knew the way, and did', 'most of the talking. They kept', 'one star over the left ear, and', 'the mountain on the right, and', 'by the time it was light they had', 'run out of map. “North,” said', 'the horse, “is further on.”']},
  digory: {word: 'mile', also: [], text: ['It was further than it looked.', 'He had gone a mile before', 'breakfast, over the mountain,', 'with a ring in each pocket,', 'before he thought to ask', 'anybody what they were for.', 'By then there was nobody to ask.']},
  caspian: {word: 'car', also: [], text: ['The crown did not fit, so he left', 'it on the seat of the car, and', 'went in without it. A record was', 'playing upstairs. Nobody looked', 'round. It is surprising how long', 'a king can stand in a hall.']},
  jill: {word: 'orbit', also: [], text: ['The tall chair stood by itself in', 'the middle of the room, and all', 'the others kept their distance,', 'like small things in orbit. She', 'looked at it from every side,', 'a whole evening, by candle,', 'and did not sit down.']},
};
const tidy = s => s.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/^(the|an|a) /, '').replace(/\s+/g, ' ');
/** Whether something written on a line is that line's word. */
export const suits = (i, s) => { const {word, also} = stories[told[i]], w = tidy(s ?? ''); return [word, ...also].some(x => w === x || w === x + 's'); };
export const W = 900, H = 1500;
const ink = '#2a2119', leaf = (g, w, h) => { g.fillStyle = '#eee4cb'; g.fillRect(0, 0, w, h); }, grain = (u, v) => (.9 + .14 * fbm(u * 6, v * 9)) * (1 - .2 * Math.max(0, 1 - u * 9));
/** A page of silver print on midnight paper. */
export const starPage = key => srgb(canvas(W, H, (g, w, h) => { const p = byKey[key], f = figures[key]; g.fillStyle = '#0e1730'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5d75a8'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
  const at = ([x, y]) => [w / 2 + x * 150, 250 + y * 150]; g.strokeStyle = '#7f9bd0'; g.lineWidth = 3; for (const [a, b] of f.lines) { g.beginPath(); g.moveTo(...at(f.stars[a])); g.lineTo(...at(f.stars[b])); g.stroke(); } g.fillStyle = '#fff6dc'; for (const s of f.stars) { g.beginPath(); g.arc(...at(s), 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.font = `68px ${print}`; g.fillStyle = '#e8ecf8'; g.fillText(p.name, w / 2, 510); g.font = `italic 56px ${print}`; g.fillStyle = '#d3dbef'; stories[key].text.forEach((l, i) => g.fillText(l, w / 2, 660 + i * 100, 800)); }));
export const almanac = () => srgb(canvas(W, H, (g, w, h) => { leaf(g, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.font = `italic 66px ${print}`; g.fillText('What Happened, and When', w / 2, 105, 800); g.fillRect(w / 2 - 60, 135, 120, 4);
  g.textAlign = 'left'; Object.entries(events).forEach(([y, e], i) => { const t = 214 + i * 122; g.font = `bold 64px ${print}`; g.fillText(y, 56, t + 26); g.font = `48px ${print}`; e.forEach((l, j) => g.fillText(l, 236, t + j * 52, 625)); });
  g.textAlign = 'center'; g.font = `italic 44px ${print}`; g.fillText('The last entry is a little early.', w / 2, 1450); }, grain));
/** The book on the bookcase. Its first page. */
export const firstPage = () => srgb(canvas(W, H, (g, w, h) => { leaf(g, w, h); g.fillStyle = ink; g.fillRect(w / 2 - 60, 390, 120, 4); g.fillRect(w / 2 - 60, 1080, 120, 4); const rows = [['Our stories are'], ['built from the'], ['', 'events', ' of past'], ['and future'], ['years.']]; g.textAlign = 'left'; rows.forEach((r, i) => { const font = j => `${j === 1 ? 'bold 100px' : 'italic 88px'} ${print}`, wide = r.map((t, j) => (g.font = font(j), g.measureText(t).width)); let x = (w - wide.reduce((a, b) => a + b)) / 2; r.forEach((t, j) => { g.font = font(j); g.fillText(t, x, 540 + i * 122); x += wide[j]; }); }); }, grain));
const before = ['We met at the', 'and steered by a', 'It was only a', 'to where we left the', 'and after one last'];
/** Where line `i` is on the second page, by its middle. */
export const lineAt = i => 390 + i * 180;
/** Its second page, as far as it has been written. */
export const secondPage = lines => srgb(canvas(W, H, (g, w, h) => { leaf(g, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.font = `italic 50px ${print}`; g.fillText('In the order they were', w / 2, 130); g.fillText('read aloud at Christmas', w / 2, 194); g.fillRect(w / 2 - 60, 232, 120, 4);
  before.forEach((t, i) => { const y = lineAt(i) + 18; g.textAlign = 'left'; g.fillStyle = ink; g.font = `54px ${print}`; g.fillText(t, 50, y); const x = 50 + g.measureText(t).width + 22; g.fillRect(x, y + 14, 846 - x, 4); if (lines[i]) { g.fillStyle = '#21409a'; g.textAlign = 'center'; g.font = `italic 66px ${print}`; g.fillText(lines[i], (x + 846) / 2, y - 2, 836 - x); } });
  g.fillStyle = ink; g.textAlign = 'left'; g.font = `54px ${print}`; g.fillText('of the lake, we were home.', 50, lineAt(5) + 18); }, grain));
