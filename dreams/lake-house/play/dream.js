import {play} from './player.js';
import {theme} from './theme.js';
import lakeroom from './lakeroom.js';
import dock from './dock.js';
import helm from './helm.js';

window.dream = play({theme, start: 'helm/entry', rooms: {lakeroom, dock, helm},
  state: {lakeroom: {order: ['shasta', 'jill', 'lucy', 'digory', 'caspian'], open: true, tree: true}, // as the last turns left things
    dock: {slots: ['lamp', 'window', 'key', 'cup', 'book', null, null, null, null, null], switches: [2, 1, 3, 0, 1], box: true, got: true, sheet: true, turn: {lamp: 1, window: -1, key: 1, cup: -1, book: -1}, seen: {bow: true, neck: true, hull: true, port: true, starboard: true}, open: true}},
  links: {'lakeroom/beyond': 'dock/entry', 'dock/house': 'lakeroom/window', 'dock/aboard': 'helm/entry', 'helm/out': 'dock/west'},
  end: {at: 'helm/doorstep', next: 'Arpana'}}); // loose ends: helm/doorstep
