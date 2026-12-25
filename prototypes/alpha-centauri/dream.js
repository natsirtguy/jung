// This Dream: which rooms exist, and what each loose end turned out to lead to.
import {play} from './player.js';
import {theme} from './theme.js';
import deck from './deck.js';
import kitchen from './kitchen.js';

window.dream = play({
  theme,
  start: 'deck/entry', // add ?at=kitchen/entry to the address to begin somewhere else
  rooms: {deck, kitchen},
  about: { // the rooms menu, in the order they were made
    deck: {name: 'The observation deck', by: 'Claude', entry: 'entry'},
    kitchen: {name: 'The kitchen', by: 'Claude', entry: 'entry'},
  },
  facts: [], // each turn's public fact, {by, fact}: none here, so there is no Facts button
  links: {
    'deck/dark': 'kitchen/entry',
    'kitchen/back': 'deck/entry',
  },
  end: {at: 'kitchen/rain'}, // a sample, so there is no next player
});
