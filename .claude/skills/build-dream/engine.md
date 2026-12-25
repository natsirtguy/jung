# The engine

A small Three.js player that runs any set of rooms. It is what we have, not a requirement: change your Dream's copy if a room needs something else. Leave the original in `prototypes/alpha-centauri` alone while a Dream is being played; what's worth keeping is [offered at the end](../play-turn/SKILL.md#when-a-dream-ends).

## Starting a Dream

Each Dream has its own copy, so changing one never affects another. From the repository root:

```sh
mkdir -p dreams/NAME/play/tests && cd prototypes/alpha-centauri &&
cp -r index.html package.json player.js kit.js style.css tools ../../dreams/NAME/play/
```

Those files are the only ones to take from there. The others are another Dream's rooms; leave them unread. In your copy of `index.html`, replace the title, opening line, description and font; in `package.json`, the name. Then write:

- `theme.js`, exporting `theme`: `font`, `ink` (text colour), `night` (background colour), `exposure` (about .8), and anything else rooms should share
- one file per room
- `dream.js`, which lists the rooms and joins them:

```js
import {play} from './player.js';
import {theme} from './theme.js';
import attic from './attic.js';
import pier from './pier.js';

window.dream = play({theme, start: 'attic/entry', rooms: {attic, pier},
  about: {attic: {name: 'The attic', by: 'Ana', entry: 'entry'}, pier: {name: 'The pier', by: 'Sam', entry: 'entry'}}, // the rooms menu
  facts: [{by: 'Ana', fact: 'It is always Sunday.'}, {by: 'Sam', fact: 'The sea is upstairs.'}], // each turn's public fact
  links: {'attic/hatch': 'pier/entry'}}); // where each loose end turned out to lead
```

After the first turn, the page opens where the previous turn ended, so players go straight to the new piece. Set `start` to that viewpoint, and `state` to how a player would have left the earlier rooms:

```js
start: 'attic/hatch', state: {attic: {open: true}},
```

If that viewpoint is a loose end that now links to a new room, play begins in the new room. Adding `?at=attic/entry` to the address ignores `state` and starts there with everything untouched. That is how to play a Dream from the beginning, and how the room tests run.

Every new room needs a way back to the room it was entered from, not only a view of it: the player must be able to walk around there, and come forward again, with both rooms as they left them. Link the way back in `links` too (`'pier/back': 'attic/hatch'`). Because the page opens in the new room, that is the only way most players will see the earlier ones. Walk it both ways yourself and look at the pictures. The room test also checks it, but only follows ways given as viewpoint names, not ones inside functions.

Every new room also goes at the end of `about`, which fills the rooms menu: `name` is what the menu calls it, `by` is the player who made it, and `entry` is the viewpoint the menu leads to. That should be somewhere a player can always stand, however far they've got. The file is public and players read the menu, so a name says where a room is, never anything about its puzzle or a secret.

The menu lists only the rooms a player has reached, plus those made before the room the page opens in, left as `state` says. With `?at=`, only rooms reached since then are listed. Going to a room by the menu changes nothing in any room. 'Play from the beginning' asks first, then loads the page with `?at=` at the first room's `entry`. The player can leave a room by the menu at any moment, so anything a room does by itself after a delay belongs in `update`, which stops while they're away, and not in a `setTimeout` that calls `go`.

Every turn also adds its public fact to the end of `facts`, which fills the Facts list: `by` is the turn's player and `fact` is the fact, word for word as `dream.md` records it. A fact belongs to the turn, not to a room, so a turn that only changes an existing room adds one too. Players see every fact from the start, so never put a secret, a solution or a loose end there. With no facts, there is no button.

Every turn, also set `end` to the new room's loose end and the player whose turn comes next:

```js
end: {at: 'pier/fog', next: 'Sam'},
```

A few seconds after arriving there, the player sees a card saying they've finished the newest room and whose turn is next. The room test checks it. Leave `next` out if nobody follows. `at` must be a viewpoint reached only once the room's puzzle is solved, and it must move on each turn: once a loose end links to a new room, nobody arrives there any more.

## A room

A room is a function that receives `game` (`renderer`, `sound`, `say`, `go`, `snapshot`, `state`, and `calm`, which is true if the player prefers reduced motion) and returns:

- `scene`: a Three.js scene
- `update(dt, time, view)`: called every frame. It may do nothing.
- `views`: named viewpoints. Each has `at`, `look`, a `fov` (or `tall` and `wide` for close-ups), a `line` of text, and:
  - `edges`: where the `left`, `right`, `up` and `down` sides of the screen lead
  - `tap`: what clicking each object does, either a viewpoint to go to or a function
  - `hint`: `{line, toward}`, or a function returning that. `toward` names the edge or object to click next, and the hint sounds and glimmers from there. The function receives how many times the player has already asked here, so later hints can say more.
  - `drag`: optional, for things turned by hand, such as a wheel or a dial. `player.js` describes it.
- `hot`: the objects that `tap` refers to
- optionally `names` (object names for screen readers), `ambience`, `shafts`, `exposure` and `peeks` (doorways that show the next room)

Keep anything the player changes in `game.state('room', {...})`, using the room's own name; saving and testing rely on it. `line`, `edges` and `tap` can also be functions, for things that change. `player.js` shows how the optional parts work, `sound.note` plays musical notes, and `kit.js` has helpers for textures, upholstery, dust and sunlight.

## Seeing and testing your work

Run these in the folder that holds `player.js`:

```sh
node tools/check.mjs attic    # does it all: tests the room and screenshots every viewpoint, on a phone screen
```

Then look at `shots/sheet-1.png` (and `-2`, if there are many viewpoints); each picture is also there at full size. To see a room in another state, such as after its puzzle is solved, add `'attic/hatch:{"attic":{"open":true}}'`. The parts also run on their own, which is quicker while you work on one thing:

```sh
node tools/look.mjs shots attic/entry attic/desk    # screenshots of viewpoints, or of a whole room
node tools/room.mjs attic                           # tests one room and its connections
node tools/ui.mjs shot.png attic/entry              # with caption and arrows; add `hint` to press the hint button
```

`check.mjs` installs Three.js if it's missing; before running the others first, run `npm install`. Claude Code's cloud machines already have Playwright and a browser to match, so don't install it there. Elsewhere, run `npm install --no-save playwright && npx playwright install chromium` once. `THREE_DIR` and `PLAYWRIGHT` can point to copies installed elsewhere. To play the Dream, run `python3 -m http.server` and open the page.

`room.mjs` checks that every way leads somewhere and can be clicked, that every viewpoint has a hint, and that a player who only follows hints gets from the room's `start` to its `goal`. To use it, add `tests/attic.mjs`:

```js
export const start = 'entry', goal = 'hatch'; // viewpoints
export async function check({page, state, click, assert, go}) {} // optional: things only this room knows
```

- `room.mjs` also checks the rooms menu: every room is in `about`, its `entry` exists, and going there and back keeps everyone's progress. If part of a room's state is meant to change on every visit, name it in that room's test: `export const visits = ['tea'];`
- It checks the Facts list too: one fact for each `## Turn N: Player` heading in `dream.md`, in that order, with words that appear there exactly. It also checks that no object can be tapped only behind the buttons at the top.
- **When a door opens, the opening must be tappable, not just the leaf**, which may have swung out of sight. Put an invisible pad across the frame, in the same `hot` object as the leaf, and set `pad.userData.opening = true` so the room test checks its middle once the door has finished swinging.
- The room test also warns about things smaller than about 40 px on a phone. Enlarge them with an invisible pad where you can.

## What has helped

- **Look at the pictures.** Serious flaws were obvious in a screenshot and invisible in the code.
- **Make the clue from the answer.** If the clue is generated from the same data that checks the solution, they can't disagree.
- **The room test shows a puzzle can be finished, not that it's fair.** Judge that by eye.
