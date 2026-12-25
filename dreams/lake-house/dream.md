# Rain on the Lake (working title: The Lake House)

**Spoilers: solutions and secrets below.**

## Shared by every room

- `play/theme.js`: font (IM Fell English), colours, exposure, the house's oak, paint, plaster and brass. Captions are present tense, plain and a little dry.
- `play/readers.js`: the five books, names and emblems. `play/lake.js`: the lake, jetty and rain.
- `play/shelves.js`: walls of books, used by every room.
- `play/player.js` lets a view have things turned by hand (`drag`), used by the wheel in `helm`, and things that answer the moment they are touched (`press`), used by the piano. `end.also` in `dream.js` adds a line to the closing card.
- Don't set `scene.background`: its colour leaks into the player's light-shaft pass and hazes the picture.

## Facts and secrets so far

- Public: the owners of the dream house are big readers.
- Secret: time moves back and forth.
- Public: we are in space, and we are trying to find our house.
- Secret: this is the Star Trek universe. Klingons threaten from a distance; Vulcans may help, with their superior logic.

- Public: home is more than a place.
- Secret: stars change position with time.

- Public: we are looking for the location of our house, which is lost in time.
- Secret: the ten doors have a second order, which leads to a piano that can be played.

## Turn 1: Tristan

In their words:

- **Scene:** "rainy day at a lakeside house in Christmas, room looking out on the lake"
- **Puzzle:** "involves swapping positions of stockings to match main characters from famous set of books sitting on top of fireplace. correct order turns of fire and opens the door"; then "Turns on fire actually"
- **Public fact:** "the owners of the dream house are big readers"
- **Secret:** "time moves back and forth"

**Built:** one room, `lakeroom`. Window (north), hearth (east), door between bookshelves (south), tree and armchair (west).

**Revision:** "fix the tree." Rebuilt as a proper fir in `play/tree.js`: trunk, tiered boughs, needles, a star that sits on the top, and boughs that hold the ornaments. Same clues in the same places.

**Puzzle:** five Narnia books on the mantelpiece, a named stocking under each. Tap one stocking, then another, to swap them. Left to right: Shasta (The Horse and His Boy), Jill (The Silver Chair), Lucy (The Lion, the Witch and the Wardrobe), Digory (The Magician's Nephew), Caspian (Prince Caspian). The cold fire then lights and the door opens. `FIRE_WHEN_SOLVED` in `lakeroom.js` reverses the fire.

**Clues:** birch slices on the tree pair each name with a picture, and the same picture is on that character's book. The notebook on the window seat says a little about each character. Nobody needs to know the books.

**How the secret shows:** about once a minute the rain, the lake and the clock's second hand run backwards for a while. The notebook's years are out of order, and one is 2031. The tea is stone cold on one visit to the window and too hot on the next. The painting shows the lake in another season.

**Loose ends:**

- ~~The open door (`lakeroom/beyond`)~~: leads to turn 2, which also explains the page turning.
- Two of the seven books are missing from the mantelpiece. *The Voyage of the Dawn Treader* is face down on the armchair; *The Last Battle* turns up in turn 2.
- The house across the water, much like this one, with one lamp lit.

## Turn 2: Arpana

In their words:

- **Scene:** "We’re in a space station, and we are fixing our rocket (it should look something like the starship enterprise). We need to fix it to go to the next dream."
- **Puzzle:** "There is a series of gears that need to be moved to make the rocket move. The gears need to be positioned in the appropriate positions for it to work properly. The appropriate positions and directions of movement of the gear should correspond with the position of the gear on the spaceship."
- **Public fact:** "we are in space and we are trying to find our house."
- **Secret:** "We are in the Star Trek universe and there is a threat of Klingons in the distance. Vulcans may be able to help us with their superior logical skills"

**Built:** one room, `dock`, at the end of the passage of books. Window over the ship (north), board of wheels (east), way back (south), hatch (west), and the ship's cabin (`aboard`, which turn 3 moved into a room of its own, `helm`). The ship, *Homeward*, is in `play/ship.js`: saucer, neck, long hull, two engines. The way back leads to `lakeroom/window`.

**Puzzle:** five wheels on a board that is the ship in plan, bow up. Tap one wheel then another to swap them; tap the same wheel twice to turn it over, which reverses its arrow. Then pull the red handle. Saucer: lamp, clockwise. Neck: window, anticlockwise. Long hull: key, clockwise. Left engine: cup, anticlockwise. Right engine: book, anticlockwise. The ship then wakes and leaves its clamps, and the hatch opens.

**Clues:** each part of the ship has a round plate with a picture and an arrow. Tap a part to see it close. The view and the board both have the bow at the top, so nothing needs mirroring. A note on the board says that wheels that touch cannot agree on a direction, which checks the arrows. A wrong pull either jams (two touching wheels agree) or runs with no effect. Markings, board and solution all come from the list in `play/gears.js`.

**Revision:** "there is no way to turn around in the room to investigate the solution. You should also add music so that the player could get hints from the sound alone"

- Turning: the ship and the board could only be stepped back from, and with a mouse the arrows did not show until the pointer was on them. Now you can turn left and right from both (they are neighbours), move between the plates on the ship, and always see the arrows, in both rooms.
- Music (`play/song.js`): each wheel has its own phrase, told apart by voice and number of notes: cup 2, window 3, lamp 4, key 5, book 6. Notes climb for clockwise and fall for anticlockwise. The ship hums its five phrases from the bow back, left engine then right, so its tune is the solution. The board hums whatever is hung on it, in the same order, and answers a wheel that is in the right place the right way round with a low chord. The plate or wheel being hummed glows or swells. The porthole's chord is uneasy.

**Second revision:** "This is great but I’d like one more change. There is a panel with some switches right next to the picture of the ship with the gears. Can you have the user turn the switches in order to reveal the gears which they will then have to put on the ship. The position of the switches to open the panel should be on a sheet of paper or board somewhere else in the room"

- The panel was a tool rack. It is now a cupboard (`dock/cupboard`) with five switches that turn a quarter at a time. The right setting is down, right, left, up, right (`switches` in `play/gears.js`), and the front drops open to show the wheels.
- The setting is drawn on a sheet pinned to the left of the passage of books (`dock/sheet`), from the same list.
- The board starts with bare pegs. Tapping the wheels in the cupboard puts them on a tray under the board. Tap a wheel, then a peg, to hang it; swapping and turning over work as before. An empty peg is a gap in the tune.

**How the secret shows:** through the porthole a few stars go out and come back, and at times there is a faint winged shape with a green light. The frost on the hatch has a handprint, fingers two and two. The note on the board is in perfectly level handwriting and says "This is not an opinion."

**The older secret:** the vent turns a page of *The Last Battle* and turns it back. The spanner adrift outside reverses now and then, and the chart's years are out of order.

**Loose ends:**

- ~~`dock/aboard`: under way, with one lit window far ahead among the stars. Whatever the ship reaches is the next dream.~~ Leads to turn 3.
- The chart, "Our house, where last seen": four places crossed out, and a question mark.
- Whatever is passing in front of the stars, and whoever left the note.

## Turn 3: Tristan

In their words:

- **Scene and puzzle:** "next scene builds on the last from the spaceship control room. we need to use the musical notes from last room to unlock the wheel to steer. last room had the rising and falling notes, we'll use those. actually we will have the wheel be the instrument, and the notes correspond to moving it left and right, and that also started the ship towards the next destination. turning the wheel changes the star field view to show constellation matching the book symbols, then you hit a go button to fly towards the constellation (warp effect), then steer the next rising/falling notes and so on."
- **Public fact:** "home is more than a place"
- **Secret:** "stars change position with time"

**Built:** one room, `helm`, the *Homeward*'s cabin. Window and wheel (north), five books and a kettle (east), hatch back to the station (south), the log and two coats (west); then, at the end, `doorstep` and `above`. The sky is in `play/heavens.js`, the house front in `play/doorstep.js`, and the courses in `play/courses.js`.

**Puzzle:** three legs. Over the window are three book symbols with a lamp under the next one: horse, crown, lamp-post. The log gives each symbol two or three of turn 2's wheels. What each one hums, and whether it climbs or falls, has to be remembered from the dock or heard again there: the gangway is open and the ship still hums. On the ship's wheel, right climbs and left falls, one note a notch (12 to a full circle). The ship turns in a fixed sky as the notes are steered. When a course is right the wheel stops by itself with the figure dead ahead, and the red ENGAGE button lights up. Pressing it warps there.

| | Wheels | Notes |
|---|---|---|
| Horse (1st) | key, cup | 5 right, 2 left |
| Crown (2nd) | lamp, window | 4 right, 3 left |
| Lamp-post (3rd) | cup, key, book | 2 left, 5 right, 6 left |
| Chair (not on the way) | window, lamp | 3 left, 4 right |
| Rings (not on the way) | book, lamp | 6 left, 4 right |

- Drag the wheel round, or tap its right or left half for one note. It is meant to be done by ear.
- A course that can no longer be right is let go of after a moment, and the wheel swings back to the middle. The brass cap does the same at once. Leaving the wheel also centres it.
- The chair and the rings can be steered, and their figures appear, but the ship declines to go.
- With reduced motion, the ship's turns and the warp are both a fade out and in.
- How notes turn the ship (`attitude` in `heavens.js`): the first run swings the nose sideways, the second lifts or drops it, the third swings it again. Each figure lies where its own course ends, so the sky and the answers cannot disagree.

**How the public fact shows:** the light that was ahead in turn 2 is a window in the front of a house, with nothing behind it. The weather glass on the wall ends at "Home".

**How the secret shows:** the stars hold still while the ship turns, but the same figure, met again further on, has its stars a little out of place. Four brass numbers beside the wheel run like years as it turns, and stop at the year written beside that character in turn 1's notebook (Horse 1987, Crown 1971, Lamp-post 2031). From the doorstep, looking up, the Horse is there again with some of its stars out of place.

**Revision:** "the dots showing the rising and falling is too much spoon feeding. remove that entirely, along with line about wheel singing. players can figure out from sounds in last room and can hear the wheel play notes. In fact let's remove the panel with symbols like key window etc from below viewport entirely. let's actually add a free form note functionality to the underlying game so you can write down notes from last room to remember. Next, let's have the ship change direction in 3d as symbols are entered to point at a constellation showing the symbol instead of having stars move. Actual puzzle is great though"; then "we can have the hint suggest sound"; then "Make go say engage"

- Gone: the plates and their lamps, the lamps round the wheel, and the line in the log. Nothing on screen now gives the number or direction of the notes.
- Hints at the wheel start with the symbol, then suggest listening, more plainly if the sound is off. From the fifth time of asking on one leg they say which way to turn.
- The notes pad is part of the engine: a button by the hint button, in every room, saved in the player's browser.
- On the third leg the light ahead is gone from the window. It is the lamp in the Lamp-post.

**Older secrets:** a small green light winks in the rose-coloured sky after the second leg. The log's handwriting is very level.

**Loose ends:**

- ~~`helm/doorstep`: the door. Knock, and a chair scrapes, a cup is put down, and someone says "That will be them."~~ The latch now lifts too, and it leads to turn 4.
- It rains there and nowhere else. The mat says "Nearly". A pair of yellow boots stands by the door, and a yellow coat hangs in the cabin.
- The chair and the rings: two courses in the log that the ship would not take, yet.

## Turn 4: Arpana

In their words:

- **Scene:** "we are in a bookshop and cafe."
- **Puzzle:** "user needs to open the correct series of doors that will only open when you enter a code from a specific book on a bookshelf. This book has a code in it that turns out to be Morse code. Morse code spells out the answer however it should not be obvious that the code is in Morse code. The other player in RAIN knows Morse code very well so this should be something they figure out. There can be other books on the bookshelf that open but only one has the correct code. Other books may say things that refer to the previous turns. One of the other books may loosely gesture toward Morse code but should not name it. It should definitely not be obvious that this code is Morse code. There should be a series of 10 doors and they need to be opened in the appropriate order in order to find the house in 1962 (I think the previous turns referred to a lost house in time and 1962 was the location of the house at some point. Once the doors are opened in the appropriate order, they will find that house."
- **Public fact:** "we are looking for the location of our house that is lost in time. I think this might be the goal of our game?"
- **Secret:** "if you open another series of doors in a different order (also specified by another code in the books, the answer here should just be a simple cypher - one where the letters in a word correspond with numbers or something like this) you find a piano that you can play. The note they receive once they successfully find the piano praises the player for their code breaking skills but tells them that they must keep looking. Their prize should be actually being able to press the keys on the piano. In the end, If the player has only successfully opened one of the two possible solutions for the doors, the player should be informed that there is another solution and another result they could find"

The record bears 1962 out: it is the last of the four crossed-out sightings on turn 2's chart, and the year the ship's numbers start from in turn 3.

**Built:** one room, `bookshop`, through the door of turn 3's house front. Ten doors on three floors (north), the bookshelf (east), the street door back to the doorstep (south), the counter and chalkboard (west). Beyond the doors are the house (`home`, `shore`; `play/summer.js`) and the piano (`piano`, `low`, `keys`, `high`, `note`; `play/parlour.js`). Letters, books and both orders are in `play/pages.js`.

**Puzzle:** the doors are lettered C E H I M O R S T U. All ten have to be opened, once each, in order. Two orders work, and they are anagrams of each other, so each uses every door:

| Order | Book | Code | Leads to |
|---|---|---|---|
| RUSTIC HOME | *Winter Stockings* | Morse, as a ten-row knitting pattern: k is a dot, p a dash, one row a letter | the house, 1962 |
| OTHER MUSIC | *The Usual Customers* | A = 1: 15 20 8 5 18, 13 21 19 9 3 | the piano |

- Every door opens when tapped, on to a brick wall. Cards under the gallery show the order so far. After ten in a wrong order they all shut, with no word on how many were right, so guessing does not pay.
- Tapping an open door shuts it. The bell shuts them all, also after a solution, to try the other order.
- Gestures toward Morse: *My Father at Table* (a tapping spoon, a mother who reads it), and the riddle at the foot of the pattern (see the fourth revision).
- Nothing in the room, hints included, names Morse. The hints get plainer each time: ten rows for ten doors; the father's book; try the riddle out; k is an E and p is a T; then door by door.
- The other books recall earlier turns: the wheels, the courses, the chart of the lost house. *Logic for Guests* explains that it is the order that counts. All five are haiku (see the second revision).

**Revision:** "make the piano reveal grander - like a big secret has been unlocked. Change the music when the secret has been unlocked and make the visuals equally surprising. Make the player able to reset the doors once they have gotten one of the answers so that they could attempt to get the other correct answer"

- At the doors: every lamp goes down, a flourish runs up the keyboard, the bricks drop, and gold light and musical notes pour out of all ten doorways.
- In the piano's room, on the first visit: the wallpaper lifts away like scenery, red curtains part, and the room is the stage of an opera house (`play/opera.js`), with five tiers lighting one by one, a chandelier, stars for a roof, sheet music falling and applause from empty seats. It stays that way.
- Music (`play/waltz.js`): from then on a piano waltz replaces the shop's slow chords. It drops to soft strings while the player is at the keys. With reduced motion, the notes, falling sheets and moving scenery are left out.
- Reset: the bell could already do this, but nothing said so clearly. Once an answer is found the sign on the gallery reads "Ring the bell to shut them", the bell is larger and rings by itself when the player comes back, and tapping either one shuts all ten. The caption and closing card say so too. What has been found stays found.

**Second revision:** "Make it less obvious that the cypher is just A is 1 and B is 2 and Z is 26. All books besides the books that have coded messages in them should be written as a haiku poem. After the reveal of the doors opening for the piano room, I see the musical notes flying out, and then we should automatically zoom in behind one door to reveal a piano"

- The number book was *An Alphabet of Customers* and explained its own count. It is now *The Usual Customers*: twenty-six people, "the same ones as ever, in the same order as ever", each with a number. Its first hints are vaguer too; the later ones still get a stuck player through.
- The other five books are one haiku each, 5-7-5, still about the earlier turns, the spoon, or the order of the doors.
- After the notes fly out, the view moves by itself down to door T, where the piano stands, and through it, and the wallpaper then goes up as before. The picture in that doorway is framed to match the room beyond, so the join does not show. Walking off or ringing the bell stops it. With reduced motion it is a fade.

**Third revision:** "when at the piano the back button on the bottom just clicks the piano- it doesn't go back. Can you change the location of the piano on the screen so that the back button allows us to exit the room?"

- Once the hall had opened up, the piano's touch area lay under the arrow. The piano now sits higher on the screen, with clear floor below it, and its touch area is smaller.
- In every room, a tap on a drawn arrow now always means the arrow, whatever is behind it. The arrows at the doors and the bookshelf had the same trouble. The room test checks this on tall and short phones.

**Fourth revision:** "make it less obvious that the answer is Morse code - don't just say that the K is small and P is long - make this a haiku riddle that we could solve to understand that k is small and p is long"

- The foot of the pattern is now: "Knit is a hiccup. / Purl is the yawn after lunch. / Listen: who said what?" A hiccup is short (dot) and a yawn is long (dash). The line about leaving a gap after each row is gone, and the hint that said which stitch was quick now points to the riddle.

**The second solution:** by the player's wish, the game says that there is one, but not what it leads to. It is said on the closing card at the house, in the caption and hints at the doors, and, if the piano is found first, in the letter on the piano. Afterwards hints lead on to the order not yet found.

**How the secret shows before then:** now and then, very quietly, a single piano note sounds somewhere in the shop, until the piano is found.

**Older secrets:** the shop's clock runs backwards for ten seconds or so each minute; one cup is too hot and the other has been cold for years. The chalkboard's writing is too level, as is the type in *Logic for Guests*, and a small green lamp on the coffee machine goes out and comes back. In a haiku, the Horse "has moved in the night".

**Loose ends:**

- `bookshop/home`: the house, whole, in the summer of 1962. The front door opens a hand's width; inside, someone turns a page and says, "You're early."
- Five stockings on the washing line, mended, and one of them new.
- The jetty and the red boat, and door M standing by itself in the grass.
- Whoever left two cups on the table in the shop, and whoever wrote the letter on the piano.
