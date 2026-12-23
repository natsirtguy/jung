import {play} from './player.js';
import {theme} from './theme.js';
import lakeroom from './lakeroom.js';

window.dream = play({theme, start: 'lakeroom/window', rooms: {lakeroom},
  links: {}}); // loose ends: lakeroom/beyond
