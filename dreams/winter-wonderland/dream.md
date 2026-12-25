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
- **The chair is moving:** by itself, only when nobody is looking. Captions must never say so.

## Turn 1: Will, the clearing (`clearing.js`)

In Will's words: *winter wonderland* (scene), *a chair with no legs* (puzzle), *it's snowing* (public fact), *the chair is moving* (secret).

**What's there.** A clearing at dusk: a lamp-post, fir trees with lights, a door in a frame with no house, and a small red chair flat in the snow without its legs. The brass key hangs from the lamp-post, a chair's height out of reach.

**Solution.**
1. Tip the chair over. Each of the four sockets has a print burnt beside it.
2. The same prints lead from the chair to whoever took each leg: boot to the snowman (its arm), paw to the sleeping fox, long hops to the burrow, three toes to the old tree and its nest (look up). The paw and hare trails cross.
3. Fit each leg to the socket with its taker's print. Each leg still carries a trace: mitten, orange hairs, nibbled end, straw. A wrong leg drops out at no cost.
4. Climb on the chair, take the key, open the door.

**How the secret shows.**
- Each time you come back with a leg, the chair is nearer the lamp. When all four are found it is right under the key, though nobody carried it.
- A smooth groove in the snow runs behind it. Once it has legs, it leaves small round leg marks instead.
- After the door opens it stands close behind you, facing the door. Seen by turning round on the sill, or by stepping back.
- Its seat never has snow on it, and is warm. When it is out of sight you sometimes hear wood creak and something slide.

**Loose ends.**
- `clearing/beyond`, the open doorway: warm dark, and snow falling in it. Kathryn's to fill. Link it in `dream.js` to her room's first viewpoint; a way back should lead to `clearing/behind`, where the chair is waiting.
- After her turn, start play at `clearing/beyond` with state `{clearing: {seen: true, legs: {boot: 2, fox: 2, hare: 2, bird: 2}, held: '', key: true, open: true}}`.
- Who put up a door with no house, and why did four neighbours each want a chair leg? The boot prints reach the snowman and never leave.
- The chair might turn up again. It wanted the door open too.
