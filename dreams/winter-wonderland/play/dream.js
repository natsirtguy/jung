import {play} from './player.js';
import {theme} from './theme.js';
import clearing from './clearing.js';

// Loose end: 'clearing/beyond' is the open door. Link it to the next room's first viewpoint.
window.dream = play({theme, start: 'clearing/north', rooms: {clearing}, links: {},
  end: {at: 'clearing/beyond', next: 'Kathryn'}});
