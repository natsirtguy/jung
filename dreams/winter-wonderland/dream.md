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
| 2 | Kathryn | The Titanic sank in the North Atlantic in 1912. | One passenger aboard the ship is not listed on the official passenger manifest. The ship's purser is actually the missing passenger, traveling under an assumed identity. |

How we read them so far:

- **It's snowing:** always and everywhere, before you came and past the door as well. `snowfall()` belongs in later rooms, indoors too if it suits.
- **The chair is moving:** by itself, while the lift is stopped and nobody is looking. Captions must never say so.
- **The Titanic sank in 1912:** the liner sails in December of that year, and everyone aboard remembers it. It is why every soul has a numbered place in a boat.
- **The missing passenger is the purser:** the puzzle asks for the last passenger's hour, cabin, place and boat, never who they are. Captions must never connect them with the purser.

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
- `clearing/beyond`, the open doorway: warm dark, and snow falling in it. Now leads to Kathryn's `liner/north`; the way back, `liner/back`, leads to `clearing/behind`, where the chair is waiting. From there `down` steps into the clearing, and turning round faces the door again.
- The lift goes on uphill, over the trees and out of sight. Nobody has said where to.
- Who put up a door with no house, and why did four neighbours each want a lever? The boot prints reach the snowman and never leave.
- One pair of skis leans by the pylon. Whose?

## Turn 2: Kathryn, the liner (`liner.js`)

In Kathryn's words:
- **Scene:** *An elegant ocean liner stranded in an Arctic snowstorm, midnight.*
- **Puzzle:** *A locked captain's quarters containing a navigation chart, passenger manifest, ship's clock, and four numbered lifeboat keys. Solve the mystery of the ship's last voyage to determine the correct combination. The missing passenger must be identified through at least three independent clues. The passenger manifest should contain a deliberate discrepancy. Some clues should initially suggest the wrong passenger. The ship's clock, departure log, and navigation chart should contradict each other.*
- **Public fact:** *The Titanic sank in the North Atlantic in 1912.*
- **Secret:** *One passenger aboard the ship is not listed on the official passenger manifest. The ship's purser is actually the missing passenger, traveling under an assumed identity.*

**What's there.** The teal door opens into the captain's cabin, where it is snowing too. The far door, to the boat deck, has four locks. Past it are the deck, the funnels, the bow and the lifeboats, then the ice.

**Solution: 8, 5, 3, 11.** The captain's letter asks for the last passenger's hour, cabin, place at table and boat. Each has its own clue. All are drawn from the constants at the top of `liner.js`.
1. **Hour, 8.** The log says 5, but that line was scraped out and rewritten. The clock stopped at 11 as they came aboard, and is always three hours fast. The captain's note on the chart says 8.
2. **Cabin, 5.** The manifest calls it empty, but its bell is ringing.
3. **Place, 3.** On the table plan, a tick for dining every night but no name.
4. **Boat, 11.** Three places, two names.

**The manifest's discrepancy.** It says 10 aboard, but only nine names are left uncrossed.

**The wrong passenger.** Mrs. Finch, crossed out: cabin 11, place 8, boat 3. With the log's hour that makes 5, 11, 8, 3, which uses all four keys and gets its own reply. Her telegram and her missing tick rule her out.

**How the secrets show.**
- The purser signs the manifest in violet ink. "Empty" beside cabin 5 and the false hour in the log are in the same violet. The captain writes in black.
- The purser's cap still has the shop's ticket in it.
- The footprints to boat 11 start at the door marked PURSER.
- Will's chair: the lift's cable crosses the bow, and the red chair is farther along it the more you have read. Seen from the windows and the foredeck view. Nothing mentions it.

**Loose ends.**
- `liner/aboard`: boat 11 lowers itself to the ice. One line of footprints goes on towards a light. Laura's to fill. Link it in `dream.js` to that room's first viewpoint; it needs a way back, to `liner/boat`.
- After Laura's turn, start play in the new room, with `liner: {open: true}` added to `state`, and move `end` on.
- Why did the ship turn north? Where are the captain and the other nine?
- Who is ringing from cabin 5, if they have already left?
