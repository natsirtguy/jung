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
| 3 | Laura | War of the Roses. | A previously unknown child heir. |

How we read them so far:

- **It's snowing:** always and everywhere, before you came and past the door as well. `snowfall()` belongs in later rooms, indoors too if it suits.
- **The chair is moving:** by itself, while the lift is stopped and nobody is looking. Captions must never say so.
- **The Titanic sank in 1912:** the liner sails in December of that year, and everyone aboard remembers it. It is why every soul has a numbered place in a boat.
- **The missing passenger is the purser:** the puzzle asks for the last passenger's hour, cabin, place and boat, never who they are. Captions must never connect them with the purser.
- **War of the Roses:** in the castle it never ended. Red and white each hold half, behind barred doors, and nobody has told them it is over. The battles, their winners and their weather are the real ones.
- **The unknown child heir:** a child of both roses, hidden in a room neither side knows about. Captions and room names must never say child, heir, prince or princess. The purser came to fetch them: that is our reading, and also never said.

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
- `liner/aboard`: boat 11 lowers itself to the ice. One line of footprints goes on towards a light. The light leads to Laura's `castle/gate` (by `liner/ashore`); the way back, `castle/back`, leads to `liner/boat`.
- Why did the ship turn north? Where are the captain and the other nine?
- Who is ringing from cabin 5, if they have already left?

## Turn 3: Laura, the castle (`castle.js`)

In Laura's words: *A castle* (scene), *secret passage ways* (puzzle), *war of the roses* (public fact), *a previously unknown child heir* (secret).

**What's there.** The light is a lantern at a castle gate. The hall is shared by a red side and a white side, whose doors are both barred. The only ways that work are hidden: hall, inside the wall, white chamber, over the hall, red chamber, turret, and last a small room between the two sides, with a door out at the back. Each place is a zone in one scene; `ZONES` in `castle.js` gives each its light.

**Solution.** Each hidden way gives itself away by a different sign.
1. **Hall:** the footprints walk into the tapestry. Pull it aside.
2. **White chamber:** of four candles, one leans in a draught (third from the left). Pull its bracket and the panel sinks.
3. **Red chamber:** roll back the crooked rug. The floor is scraped in front of the right-hand cupboard, which swings out. It cannot while the rug is in the way.
4. **Turret:** a stone rose with five petals, each with a picture. Colour each by who won that battle: moon red, hawthorn white, snow white, holly red, rain white. Each side's account of the war hangs in its chamber, and neither covers all five. White's has hawthorn, snow and moon; red's has holly, moon and rain. Both have a St Albans, because there were two.

The petals, both accounts and the lock are drawn from `PETALS` at the top of `castle.js`.

**How the secret shows.**
- In the tapestry a red bough and a white one meet low down, and the stitches there have been pulled out.
- Small footprints come out from the tapestry to meet the big ones, and go back with them, all the way through.
- A third, small seat is hidden behind the two high seats. It can only be seen from the slit above the hall.
- Notches cut beside the low door, each a little higher than the last.
- The bud in the middle of the rose is red and white.
- The small room: a short bed with a red and white quilt, a wooden horse, a low table, two cups, a red and a white rose in one cup.

**Older secrets.**
- The ticket on the low table is in the purser's violet ink: passage for two, boat 11, no names.
- The red chair passes both chamber windows, farther along each time something is done, and hangs over the trees at the back. Nothing mentions it.

**Loose ends.**
- `castle/postern`, the back of the castle: big and small footprints go down side by side between the fir trees, under the lift's cable. Brennen's to fill. Add a way on (a `tap` or an edge) to a name linked in `dream.js`, as `liner/aboard` does with `ashore`, and a way back to `castle/postern`.
- After Brennen's turn, start play in the new room and move `end` on. In `state`, a finished castle is `castle: {tapestry: true, sconce: true, rug: true, press: true, open: true, petals: [1, 2, 2, 1, 2], read: {white: true, red: true}}`.
- They set off with a ticket for boat 11, but went out by the other door. Why?
- Where are the two armies? The coats, helmets and beds are all there, and nobody is in them.
