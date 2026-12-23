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

## Working on it

The [`build-dream` skill](../../.claude/skills/build-dream/SKILL.md) covers how moving, hints, shared style and testing work in every Dream, and its [engine notes](../../.claude/skills/build-dream/engine.md) cover what a room contains and how to see and test one. New Dreams copy `player.js`, `kit.js`, `style.css`, `index.html`, `package.json` and `tools/` from here, so keep those free of anything particular to this Dream's rooms.

The kitchen joined the deck with `'deck/dark': 'kitchen/entry'` in `dream.js`. `kitchen/rain` is currently unlinked.
