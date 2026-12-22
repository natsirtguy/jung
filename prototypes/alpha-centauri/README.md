# The Warm Chair

A sample Dream in two rooms. To play it locally, run `python3 -m http.server` here and open the page. Three.js loads from a CDN, so you need to be online.

| File | What it is |
|---|---|
| `dream.js` | Which rooms exist, and where each loose end leads |
| `theme.js` | What every room shares: font, colours, exposure, caption voice |
| `deck.js`, `kitchen.js` | One room each: scene, viewpoints, puzzle, sounds |
| `sky.js`, `armchair.js` | Things that appear in both rooms |
| `player.js` | Runs the rooms: moving, clicking, hints, dissolves, light, sound |
| `kit.js` | Optional helpers: textures, upholstery, dust, sunlight |
| `tests/` | What each room's test should start from, reach and check |
| `tools/` | Ways to see and test it without a graphics card |

## Adding a turn

Read the [`build-dream` skill](../../.claude/skills/build-dream/SKILL.md) first. It covers how moving, hints, shared style and testing work in every Dream.

Write a room, then add it to `rooms` and link a loose end to it in `dream.js`. The kitchen joined the deck with `'deck/dark': 'kitchen/entry'`. `kitchen/rain` is currently unlinked.

A room is a function that receives `game` (`renderer`, `sound`, `say`, `go`, `snapshot`, `state`) and returns:

- `scene`: a Three.js scene
- `views`: named viewpoints. Each has `at`, `look`, a `fov` (or `tall` and `wide` for close-ups), a `line` of text, and:
  - `edges`: where the `left`, `right`, `up` and `down` sides of the screen lead
  - `tap`: what clicking each object does, either a viewpoint to go to or a function
  - `hint`: `{line, toward}`, or a function returning that. `toward` names the edge or object to click next, and the hint sounds and glimmers from there. The function receives how many times the player has already asked here, so later hints can say more.
- `hot`: the objects that `tap` refers to
- optionally `names` (object names for screen readers), `update`, `ambience`, `shafts`, `exposure` and `peeks` (doorways that show the next room)

This is simply what two rooms needed. Change it if yours needs something else.

## Seeing and testing your work

```sh
npm install && npx playwright install chromium   # once, if you don't already have them
node tools/look.mjs shots 1280x720 kitchen/entry kitchen/photo   # screenshots of viewpoints
node tools/ui.mjs shot.png 390x844 kitchen/entry                 # with caption and arrows; add `hint` to press the hint button
node tools/room.mjs kitchen                                      # tests one room and its connections, phone and wide
```

`THREE_DIR` and `PLAYWRIGHT` can point to copies installed elsewhere. Add `?at=kitchen/entry` to the page's address to start in a particular room.

`room.mjs` checks that every way leads somewhere and can be clicked, that every viewpoint has a hint, and that a player who only follows hints gets from the room's `start` to its `goal`. To use it, add `tests/yourroom.mjs`. There is deliberately no test that plays the whole Dream.

What helped while making these rooms:

- **Look at the pictures.** Every serious flaw was obvious in a screenshot and invisible in the code: haze hiding the stars, a chair wing covering the dials, wallpaper over a door.
- **Check a phone-shaped screen too.**
- **Make the clue from the answer.** The dial markings, star pulses and photograph are generated from the same data that checks the solution, so they can't disagree. The photograph really is a picture of the solved table.
- **The room test shows a puzzle can be finished, not that it's fair.** Judge the photograph by eye.
