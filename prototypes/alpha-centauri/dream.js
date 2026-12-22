// This Dream: which rooms exist, and what each loose end turned out to lead to.
import {play} from './player.js';
import deck from './deck.js';
import kitchen from './kitchen.js';

window.dream = play({
  start: 'deck/entry',
  rooms: {deck, kitchen},
  links: {
    'deck/dark': 'kitchen/entry',
    'kitchen/back': 'deck/entry',
  },
});
