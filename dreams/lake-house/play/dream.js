import {play} from './player.js';
import {theme} from './theme.js';
import lakeroom from './lakeroom.js';
import dock from './dock.js';

window.dream = play({theme, start: 'lakeroom/beyond', rooms: {lakeroom, dock},
  state: {lakeroom: {order: ['shasta', 'jill', 'lucy', 'digory', 'caspian'], open: true, tree: true}}, // as the last turn left it
  links: {'lakeroom/beyond': 'dock/entry', 'dock/house': 'lakeroom/window'}}); // loose ends: dock/aboard
