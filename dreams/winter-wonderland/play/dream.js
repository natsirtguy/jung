import {play} from './player.js';
import {theme} from './theme.js';
import clearing from './clearing.js';
import liner from './liner.js';

// Loose end: 'liner/aboard' is boat 11, down on the ice. Link it to the next room's first viewpoint.
window.dream = play({theme, start: 'liner/north', rooms: {clearing, liner},
  about: { // the rooms menu, in the order they were made
    clearing: {name: 'The clearing', by: 'Will', entry: 'north'},
    liner: {name: 'The liner', by: 'Kathryn', entry: 'north'}},
  links: {'clearing/beyond': 'liner/north', 'liner/back': 'clearing/behind'},
  state: {clearing: {seen: true, levers: {boot: 2, fox: 2, hare: 2, bird: 2}, held: '', key: true, open: true}},
  end: {at: 'liner/aboard', next: 'Laura'}});
