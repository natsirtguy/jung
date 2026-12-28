import {play} from './player.js';
import {theme} from './theme.js';
import lakeroom from './lakeroom.js';
import dock from './dock.js';
import helm from './helm.js';
import bookshop from './bookshop.js';
import library from './library.js';

window.dream = play({theme, start: 'library/entry', rooms: {lakeroom, dock, helm, bookshop, library},
  about: { // the rooms menu, in the order they were made
    lakeroom: {name: 'The lake room', by: 'Tristan', entry: 'window'},
    dock: {name: 'The space station', by: 'Arpana', entry: 'entry'},
    helm: {name: 'The ship’s cabin', by: 'Tristan', entry: 'entry'},
    bookshop: {name: 'The bookshop', by: 'Arpana', entry: 'entry'},
    library: {name: 'The house by the lake', by: 'Tristan', entry: 'entry'}},
  facts: [ // each turn's public fact, word for word, in turn order
    {by: 'Tristan', fact: 'the owners of the dream house are big readers'},
    {by: 'Arpana', fact: 'we are in space and we are trying to find our house.'},
    {by: 'Tristan', fact: 'home is more than a place'},
    {by: 'Arpana', fact: 'we are looking for the location of our house that is lost in time. I think this might be the goal of our game?'},
    {by: 'Tristan', fact: 'home is also more than a time; it\'s a story.'}],
  state: {lakeroom: {order: ['shasta', 'jill', 'lucy', 'digory', 'caspian'], open: true, tree: true}, // as the last turns left things
    dock: {slots: ['lamp', 'window', 'key', 'cup', 'book', null, null, null, null, null], switches: [2, 1, 3, 0, 1], box: true, got: true, sheet: true, turn: {lamp: 1, window: -1, key: 1, cup: -1, book: -1}, seen: {bow: true, neck: true, hull: true, port: true, starboard: true}, open: true},
    helm: {leg: 3, log: true, knocked: true},
    bookshop: {order: 'RUSTICHOME', behind: 'home', home: true, been: {home: true}, read: {wool: true}, early: true}},
  links: {'lakeroom/beyond': 'dock/entry', 'dock/house': 'lakeroom/window', 'dock/aboard': 'helm/entry', 'helm/out': 'dock/west', 'helm/inside': 'bookshop/entry', 'bookshop/out': 'helm/doorstep', 'bookshop/inside': 'library/entry', 'library/out': 'bookshop/home'},
  end: {at: 'library/story', next: 'Arpana', also: s => s.bookshop?.other ? '' : 'The ten doors have a second solution too, in another order. It leads to something else. To try for it, go back to the bookshop’s doors and ring the bell, which shuts them all.'}}); // loose ends: library/story
