import {play} from './player.js';
import {theme} from './theme.js';
import clearing from './clearing.js';
import liner from './liner.js';
import castle from './castle.js';

// Loose end: 'castle/postern' is the back of the castle. Add a way on from there and link it to the next room's first viewpoint.
window.dream = play({theme, start: 'castle/gate', rooms: {clearing, liner, castle},
  about: { // the rooms menu, in the order they were made
    clearing: {name: 'The clearing', by: 'Will', entry: 'north'},
    liner: {name: 'The liner', by: 'Kathryn', entry: 'north'},
    castle: {name: 'The castle', by: 'Laura', entry: 'gate'}},
  facts: [ // each turn's public fact, word for word, in turn order
    {by: 'Will', fact: 'It\'s snowing.'},
    {by: 'Kathryn', fact: 'The Titanic sank in the North Atlantic in 1912.'},
    {by: 'Laura', fact: 'War of the Roses.'}],
  links: {'clearing/beyond': 'liner/north', 'liner/back': 'clearing/behind', 'liner/ashore': 'castle/gate', 'castle/back': 'liner/boat'},
  state: {clearing: {seen: true, levers: {boot: 2, fox: 2, hare: 2, bird: 2}, held: '', key: true, open: true}, liner: {open: true}},
  end: {at: 'castle/postern', next: 'Brennen'}});
