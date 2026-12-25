# The Long Snow

**Spoilers, secrets included.** Players: please don't read on. For the game master and whoever builds the next turn.

Folder `winter-wonderland`. Players, in turn order: Will, Kathryn, Laura, Brennen, Tristan, Erin, Arpana, Dad. Most are new to the game and on phones.

## Shared style

- `theme.js`: font (Alegreya), colours, exposure, eye height. Every warm light uses `theme.lamp`.
- `winter.js`: dusk sky, falling snow, settled snow, firs, string lights, limbs, and prints (`PRINTS`, `trail`).
- `creatures.js`: fox, robin, rabbit, snowman, nest.
- Captions are present tense, plain and quiet. They notice; they never explain.
- The title page tells new players how to tap, look around and get a hint.

## Facts and secrets

| Turn | Player | Public fact | Secret |
|---|---|---|---|
| 1 | Will | It's snowing. | The chair is moving. |

How we read them so far:

- **It's snowing:** always and everywhere, before you came and past the door as well. `snowfall()` belongs in later rooms, indoors too if it suits.
- **The chair is moving:** by itself, while the lift is stopped and nobody is looking. Captions must never say so.

## Turn 1: Will, the clearing (`clearing.js`)

In Will's words: *winter wonderland* (scene), *a chair with no legs* (puzzle), *it's snowing* (public fact), *the chair is moving* (secret).

**Revised once.** The chair was first a small red wooden one that had lost its legs. Will: *Make the chair a ski chairlift.* So now it never had any: it is the only chair of a stopped chairlift. The four things the neighbours took are the lift's levers, not chair legs.

**What's there.** A clearing at dusk: fir trees with lights, a door in a frame with no house, a lamp-post with a brass key too high to reach, and a chairlift. Its ropes run from a wheel in the south, over a near pylon with a control box, and away uphill to the north.

**Solution.**
1. The box on the near pylon has four empty sockets, each with a print burnt beside it.
2. The same prints lead from the box to whoever took each lever: boot to the snowman (its arm), paw to the sleeping fox, long hops to the burrow, three toes to the old tree and its nest (look up). The paw and hare trails cross.
3. Fit each lever to the socket with its taker's print. Each still carries a trace: mitten, orange hairs, nibbled end, straw. A wrong one drops out at no cost. With all four in, the light goes green and the lift runs.
4. Ride the chair up past the lamp, take the key, open the door.

**How the secret shows.**
- The lift is stopped and has no levers, yet each time you come back with one the chair is lower down the rope. When all four are found it is already at the bottom, waiting.
- A line of snow shaken off the rope lies under where it has been, and only there.
- After the door opens the chair is closer behind you than you left it. Seen by turning round on the sill.
- Its seat never has snow on it, and is warm. It rocks without any wind. When it is out of sight you sometimes hear a creak and something slide.

**Loose ends.**
- `clearing/beyond`, the open doorway: warm dark, and snow falling in it. Kathryn's to fill. Link it in `dream.js` to her room's first viewpoint; a way back should lead to `clearing/behind`, where the chair is waiting.
- After her turn, start play at `clearing/beyond` with state `{clearing: {seen: true, levers: {boot: 2, fox: 2, hare: 2, bird: 2}, held: '', key: true, open: true}}`, and move `end` on to her loose end.
- The lift goes on uphill, over the trees and out of sight. Nobody has said where to.
- Who put up a door with no house, and why did four neighbours each want a lever? The boot prints reach the snowman and never leave.
- One pair of skis leans by the pylon. Whose?
