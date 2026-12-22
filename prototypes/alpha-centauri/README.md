# The Warm Chair

A sample Dream in two rooms. To play it locally, run `python3 -m http.server` here and open the page. Three.js loads from a CDN, so you need to be online.

| File | What it is |
|---|---|
| `dream.js` | Which rooms exist, and where each loose end leads |
| `deck.js`, `kitchen.js` | One room each: scene, viewpoints, puzzle, sounds |
| `sky.js`, `armchair.js` | Things that appear in both rooms |
| `player.js` | Runs the rooms: moving, tapping, dissolves, light, sound |
| `kit.js` | Optional helpers: textures, upholstery, dust, sunlight |
| `tools/` | Ways to see and test it without a graphics card |

## Adding a turn

Write a room, then add it to `rooms` and link a loose end to it in `dream.js`. The kitchen joined the deck with `'deck/dark': 'kitchen/entry'`. `kitchen/rain` is currently unlinked.

A room is a function that receives `game` (`renderer`, `sound`, `say`, `go`, `snapshot`, `state`) and returns:

- `scene`: a Three.js scene
- `views`: named viewpoints. Each has `at`, `look`, a `fov` (or `tall` and `wide` for close-ups), a `line` of text, `to` (its buttons) and `tap` (what happens when an object is tapped)
- `hot`: the objects that `tap` refers to
- optionally `update`, `ambience`, `shafts`, `exposure` and `peeks` (doorways that show the next room)

This is simply what two rooms needed. Change it if yours needs something else.

## Seeing and testing your work

```sh
npm install && npx playwright install chromium   # once, if you don't already have them
node tools/look.mjs shots 1280x720 kitchen/entry kitchen/photo   # screenshots of viewpoints
node tools/ui.mjs shot.png 390x844 kitchen/entry                 # with buttons and captions
node tools/walkthrough.mjs 390x844                               # plays the whole Dream
```

`THREE_DIR` and `PLAYWRIGHT` can point to copies installed elsewhere.

What helped while making these rooms:

- **Look at the pictures.** Every serious flaw was obvious in a screenshot and invisible in the code: haze hiding the stars, a chair wing covering the dials, wallpaper over a door.
- **Check a phone-shaped screen too.**
- **Make the clue from the answer.** The dial markings, star pulses and photograph are generated from the same data that checks the solution, so they can't disagree. The photograph really is a picture of the solved table.
- **The walkthrough shows a puzzle can be finished, not that it's fair.** It counts the stars itself, but it's told the kitchen's answer. Judge the photograph by eye.
