# The Long Snow

**Spoilers, secrets included.** Players: please don't read on. For the game master and whoever builds the next turn.

Folder `winter-wonderland`. Players, in turn order: Will, Kathryn, Laura, Brennen, Tristan, Erin, Arpana, Dad. Most are new to the game and on phones.

## Shared style

- `theme.js`: font (Alegreya), colours, exposure, eye height. Every warm light uses `theme.lamp`.
- `winter.js`: dusk sky, falling snow, settled snow, firs, string lights, limbs, and prints (`PRINTS`, `trail`).
- `creatures.js`: fox, robin, rabbit, snowman, nest.
- `songs.js`: the four songs of the crossing. `chorus.js`: all four at once. `shoal.js`: the fish of the deep.
- Captions are present tense, plain and quiet. They notice; they never explain.
- The title page tells new players how to tap, look around and get a hint.

## Facts and secrets

| Turn | Player | Public fact | Secret |
|---|---|---|---|
| 1 | Will | It's snowing. | The chair is moving. |
| 2 | Kathryn | The Titanic sank in the North Atlantic in 1912. | One passenger aboard the ship is not listed on the official passenger manifest. The ship's purser is actually the missing passenger, traveling under an assumed identity. |
| 3 | Laura | War of the Roses. | A previously unknown child heir. |
| 4 | Brennen | Music is the universal language. | The music of the world changes the pace of time. |
| 5 | Tristan | There are secrets in the deep. | They've continued to Antarctica. |

How we read them so far:

- **It's snowing:** always and everywhere, before you came and past the door as well. `snowfall()` belongs in later rooms, indoors too if it suits.
- **The chair is moving:** by itself, while the lift is stopped and nobody is looking. Captions must never say so.
- **The Titanic sank in 1912:** the liner sails in December of that year, and everyone aboard remembers it. It is why every soul has a numbered place in a boat.
- **The missing passenger is the purser:** the puzzle asks for the last passenger's hour, cabin, place and boat, never who they are. Captions must never connect them with the purser.
- **War of the Roses:** in the castle it never ended. Red and white each hold half, behind barred doors, and nobody has told them it is over. The battles, their winners and their weather are the real ones.
- **The unknown child heir:** a child of both roses, hidden in a room neither side knows about. Captions and room names must never say child, heir, prince or princess. The purser came to fetch them: that is our reading, and also never said.
- **Music is the universal language:** the four places of the crossing share nothing except how music is written down. In all four, one strong beat and a count until the next means the same thing. The page in the castle and the score in the city both leave a blank over a 4.
- **The music changes the pace of time:** in the crossing, time almost stops until a song is played, then goes at that song's own rate: slowest for the wood, then the castle, the desert, and fastest for the city. Captions may say the snow is slow, but never why, and must never connect music with time.
- **There are secrets in the deep:** what was dropped or left behind on the way up to the ship says where it went, for anyone who puts it together.
- **They've continued to Antarctica:** the two whose footprints we follow swam up to Kathryn's liner, which has turned south with them. Captions must never name the place, nor say south, pole or penguin.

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
- `castle/postern`, the back of the castle: big and small footprints go down side by side between the fir trees, under the lift's cable. Tapping them leads to Brennen's `crossing/arrive` (by `castle/onward`); the way back, `crossing/back`, leads to `castle/postern`.
- They set off with a ticket for boat 11, but went out by the other door. Why?
- Where are the two armies? The coats, helmets and beds are all there, and nobody is in them.

## Turn 4: Brennen, the crossing (`crossing.js`, `songs.js`)

In Brennen's words:
- **Scene:** *A fracture runs through the center of the scene dividing it into four. Each region is distinct - like an intersection of space and time - a trading post in the desert, a snowy forest, a sci-fi city, and the castle we came from. In each area there is a small collection of items establishing a sense of the culture and time, most notably an instrument.*
- **Puzzle:** *Upon interaction, the instrument will change the music that plays until another is interacted with. The song should reflect the region of the instrument, and the instrument should feel intuitive to the region reflexively. Most critically, the song should be in a different time signature than the other regions - 3/4 for the castle, 4/4 for the desert, 5/4 for the forest, and 7/4 for the future city. (Perhaps some subtle visual cue should highlight the time for each.) The puzzle will entail entering the related number for each region’s time signature in that region, upon completion, the meeting point of the fissure between the regions will tear open at the center into a tunnel to the next area.*
- **Public fact:** *Music is the universal language.*
- **Secret:** *The music of the world changes the pace of time.*

**Revised once.** Brennen asked for a desert port, to tie in the boat room; a more synth-ambient song for the city, like Aphex Twin, still in seven with a clear beat; regions that are easier to walk about in and feel lived in; more clues to what to listen and look for; and a way of giving the number that suits each region, with the /4 moved from there into a clue, such as a piece of music or a note in the castle about composition. (The first version had the same sign in all four places: an empty place over a 4, with arrows.)

**Revised again.** Brennen: *Maybe just make more natural routes of travel to the areas of interest, and that should be good.* So paths are worn into the ground and lit. The trader's counter and the fox were moved out of the way.

**Revised a third time.** Brennen: *The gameplay directional navigation is pretty messy now. It is hard to know where you are going to end up based on what direction you pick.* So the bridges are gone, and three rules hold everywhere in the room; the room test checks them.
1. The sides of the screen turn you on the spot, a quarter turn at a time.
2. Tapping a thing takes you to it, still facing the way you were.
3. The bottom steps back from it. In the middle it looks down, and the top looks up again.

**Getting about.** There are five places to stand: the middle, and one in each part. From the middle, tap past the instruments to walk into the part you face. There, turn left or right for something to go up to, or right round to face the middle again. The captions say what is to each side. The camera is seen to turn and walk, by `walks` on the room and `glide` in `player.js`; other rooms still dissolve, and so does this one for players who prefer less motion.

**What's there.** The footprints lead to a place where four cracks meet: city to the north, a desert port east, castle yard south, wood west. The cracks go up through the sky as well. You stand in the middle, face each in turn, and can walk into any of them and look all round from there. Each has an instrument (keys of light, oud, harp, pan pipes), a lamp, and nine of something to count with.

**Solution.** Castle 3, desert 4, wood 5, city 7: the top number of each time signature.
1. Touch an instrument and its song plays, everywhere, until another is touched.
2. The lamp beside it flashes on every beat, brightest on the first of the bar. The cracks do the same, in the song's colour. So it can be solved with the sound off.
3. Count from one bright beat to the next, and set that many under the lamp: light 3 candles, push up 4 beads, put out 5 apples, light 7 bars. Any candles or apples will do. Beads and bars go as far as the one touched; touching one already counted takes it off again, with those past it. The caption says how many there are.
4. The order doesn't matter, nor which song is playing at the end. One right count gets no reply; four that are not all right make the ground shiver.
5. With all four right, the middle tears open. Tap it to go in.

**The clues.** Each part has one, a little farther in. All show one strong beat and then others fading out, so none gives the count away.
- Castle, left of the gate: a page on the writing table about setting down a song. The lower number is a 4, everywhere; the upper is a blank to be counted, and the writer lights a candle for each.
- Desert, on the left, where the jetty begins: a notice to the crews. Lift when the drum is low and the lamp is bright, count until it comes round, move that many beads.
- Wood, on the right, by the cabin's clearing: a picture with no words: a dancer, a heavy print and lighter ones, a row of apples.
- City, right side of the street: a score lit up in a shop window, with a blank over a 4.

The songs, the lamps and the check all use `beats` in `songs.js`.

**How the secret shows.** `wind` in `songs.js` is really the rate time goes at.
- Before any song, the snow hangs almost still, and so does everything else.
- Each song sets the speed of the snow, the clock and the traffic in the city, the shadow on the sundial by the trading post, the sand in the hourglass on the castle's table, and the candle flames.
- Nothing mentions any of these. The city's clock is the plainest: about a minute a second for the desert, much quicker for its own song. The sea, the boats and the fires keep the same rate.

**Older secrets.**
- The last lines in the trader's book are in the purser's violet ink: two, going on, no names given, paid with one rose.
- Kathryn's liner lies out at sea beyond the port, and boat 11 is tied up at the jetty. That may be why the ticket said boat 11 though they left by the castle's back door: our reading, and never said.
- Red coats and white ones hang on one washing line in the castle yard, and a small wooden sword leans by a stump.
- One pair of boots stands on the cabin's step.
- Big and small footprints come from the castle and stop at the middle. In the tunnel they go on.
- The red chair hangs on its cable over the city, a little farther along for each part that has been given a count. Nothing mentions it.

**Loose ends.**
- `crossing/tunnel`, inside the way that opens: snow, all four places turning round you, the footprints, and a light at the far end. The light leads to Tristan's `deep/out` (by `crossing/onward`); the way back, `deep/back`, leads to `crossing/tunnel`.
- Who lives in the cabin? Who poured the tea, set out the two bowls, and wrote the page in the yard?
- Who had already gone through before the ground opened?
- Nobody is in the city, though every light is on.

## Turn 5: Tristan, the deep (`deep.js`, `shoal.js`, `chorus.js`, `rugs.js`)

In Tristan's words:
- **Scene:** *we're going to emerge from a hydrothermal vent into an area deep in the ocean.* *The surroundings should have clues about where the people that we're following went (like, maybe things that dropped off the side of the liner that they used to escape from the tower).*
- **Puzzle:** *puzzle should involve setting up a hydrothermal power generation station (maybe assembling like a steam turbine somehow), then using that to power a light which you use to energize fluorescent animals in pattern to match the musical time signature from last level. the different fluorescent fish should be reminiscent of the different environments of the last level so that it's clear which one needs which number. When complete, the fish should swim in a pattern with polyrhythmic music that has all the meters.* *Have some 3d navigation to get up to different fish levels to light them up.*
- **Public fact:** *There are secrets in the deep.*
- **Secret:** *they've continued to Antarctica*

**Revised once.** Tristan: *shouldn't need to climb ladder you should swim.* So the bell that went up a mast is gone, and the ship's rope ladder is now a plain line with a weight on it. You take the lamp in your hand and swim.

**Revised again.** Tristan: *good but should start inside tunnel emerge from hydrothermal vent in animation coming out, with more black smoke coming out of vents around to make it more visually clear. Also the sound of the flying carpets should sound better, it's a bit flat/not pleasant right now. Also make them more fish like. I like the shapes now just make them a bit more like fish. Also if you could make the swimming pattern a bit cooler than a circle that would be nice.* So:
- Play opens at `deep/out`, inside the tunnel, which turns to hot rock. In about ten seconds you are carried up and out of the vent in a rush of black smoke, look back at it, and turn to face the station (`arrive`). Tapping the top of the screen skips it; the rooms menu goes straight to `arrive`. With reduced motion it is a slow drift towards the mouth, then a dissolve.
- Every vent pours black smoke, there are five more of them, and the mouth you leave by smokes too.
- All four kinds have gills, mouths, fins at their sides and tails that drive them. The rugs swim like rays.
- The rug fish have a new arrangement of their song, on real-sounding strings (`rugs.js`, `sound.pluck`), here only; the crossing keeps Brennen's. Tapping a fish sounds in its own place's voice.
- In the finale each school swims a knot instead of a circle.

**Getting about.** On the bottom there is one place to stand, facing the station (north), the lamp (east), the vent we came out of (south) and the trunk (west). Brennen's three rules hold: the sides turn on the spot, tapping goes closer, the bottom steps back. The top of the screen swims up and the bottom swims down, facing the same way, from the sea floor through four heights to the open water above them. You can swim from the start; without the lamp the fish stay dark. `swims` on the room gives longer glides with two strokes in them (`player.js`).

**Solution.**
1. **The station.** Find the parts: the small wheel and the strap at the trunk, the middle wheel by the compass, the large wheel by the lamp stand. Let the hood down over the chimney with the winch. At the machine, put the wheels on the shaft by size, narrow end to wide as the steam spreads out, and the trunk's strap round the two drums. Open the red valve. Any order will do; the valve springs shut, and says why, until everything is there.
2. **The fish.** Once the station runs, lift the lamp off its stand and swim up. Each school is at its own height and on its own side, nine fish to a school. Tap a fish to turn the lamp on it and leave it glowing; tap again to put it out. Any of the nine will do. Light the count of the place they look like:

| Height | Side | Fish | Count |
|---|---|---|---|
| 1 | East | Stone, battlements, roses | 3 |
| 2 | South | Rugs with fringes | 4 |
| 3 | North | Firs with snow and lights | 5 |
| 4 | East | Towers of lit windows | 7 |

3. **If the counts are forgotten,** the song of that place plays at that height, and the beat goes round the glowing fish, brightest on the first of the bar. With the right number the bright beat always comes back to the same fish. The crossing also still shows its own counts.
4. Four that are not all right get a word that one count is wrong. With all four right they swim up into four knots, 3, 4, 5 and 7 fish, woven through one another. Each knot swells and shrinks once for each of its fish (`weave` in `deep.js`), so a whole school reaches out together on each of its beats, and each beat brings the next fish to the top, into the beam, where it sounds and flares. All four take the same six seconds to go round, so it is a true 3:4:5:7 polyrhythm, and all four meet once a turn. The way on is up through the middle.

The counts all come from `beats` in `songs.js`, by `COUNTS` in `chorus.js`.

**How the secret shows.** Nothing says where they went.
- The trunk: a straw hat and sandals left behind, and two empty hangers, large and small, where coats were.
- The compass: a red thread tied round the S.
- Tied to the ship's line, one at each height: a small mitten; a chart with a red line that runs down and off its torn lower edge; two pairs of snow goggles; an almanac page for December, on which the sun does not set.
- At the end the ship is under way, heading south (+z), and a small swimmer, black above and white below, goes after it. It is a penguin, and nothing mentions it.

**Older secrets.**
- "Two, going on" on the trunk's label, "going on" on the chart and the lines under the almanac are in the purser's violet ink.
- Big and small footprints leave the vent and stop beside the ship's line, where they swam.
- The snow, and the threads and rugs that move in the water, go at each song's own rate, as in the crossing. Nothing mentions it.
- The red chair hangs on its cable to the west, farther along the more has been done. Nothing mentions it.

**Loose ends.**
- `deep/surface`: just under the surface, with the ship's screws turning and its line beside you. Erin's to fill. Add a way on (a `tap` or an edge) to a name linked in `dream.js`, and a way back to `deep/surface`. A finished deep, for `state`, is `deep: {looked: true, wheels: {small: 2, medium: 2, large: 2}, strap: 2, hood: true, power: true, lamp: true, done: true, lit: {castle: [2, 4, 8], desert: [0, 1, 5, 6], forest: [1, 2, 3, 7, 8], city: [0, 1, 2, 4, 5, 7, 8]}}`.
- Who built the station, and what else was it for?
- The line goes up to the liner. Is anybody else aboard now?
