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

- Public: home is also more than a time; it's a story.
- Secret: these books open to new stories and worlds.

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

**The second solution:** by the player's wish, the game says that there is one, but not what it leads to. It is said in the shop: in the caption and hints at the doors, in the hint at the house, and, if the piano is found first, in the letter on the piano. Afterwards hints lead on to the order not yet found. (It used to be on the closing card too. Turn 5's fifth revision took it off, since the card now comes up at the end of another room.)

**How the secret shows before then:** now and then, very quietly, a single piano note sounds somewhere in the shop, until the piano is found.

**Older secrets:** the shop's clock runs backwards for ten seconds or so each minute; one cup is too hot and the other has been cold for years. The chalkboard's writing is too level, as is the type in *Logic for Guests*, and a small green lamp on the coffee machine goes out and comes back. In a haiku, the Horse "has moved in the night".

**Loose ends:**

- ~~`bookshop/home`: the house, whole, in the summer of 1962. The front door opens a hand's width; inside, someone turns a page and says, "You're early."~~ A second tap now goes in, to turn 5.
- Five stockings on the washing line, mended, and one of them new.
- The jetty and the red boat, and door M standing by itself in the grass.
- Whoever left two cups on the table in the shop, and whoever wrote the letter on the piano.

## Turn 5: Tristan

In their words:

- **Scene and puzzle:** "okay I'm ready for rain on the lake turn. here is the idea: we'll go inside the house and the house will be a library. It will serve as launch point for other dreams through books. That way we can bring this part of dream to partial conclusion: we've found the house and the reason we wanted to be get back was to be able to adventure into other stories. I want to bring the space theme into the puzzle. Maybe planetarium projector that makes the symbols from the stories out of the stars. But the symbols that show up books that need to be removed from the shelves. Then we need to relate this back to the dates and characters from the original lake house scene. Probably we should use a public event or fact from real life history for the things that happen in each year. Then you should have to touch a word in the book that is lit up by the given symbol; the word should somehow relate to the year from the original list. And, I guess, ideally we need to light up the words in the correct order to unlock the secret library full of books that you can actually go into, with one open so that dream can end as you enter the book."
- **Public fact:** "home is also more than a time; it's a story."
- **Secret:** "these books open to new stories and worlds"

*The puzzle below was changed by six revisions. The fifth, further down, has the current solution; the third and fourth say how it works.*

**Built:** one room, `library`, through the front door of the house of 1962. Projector and tablet (north), shelves (east), front door (south), desk and lamp (west). Beyond the bookcase are the hall of large books (`vault`, `west_`, `east_`, `open`) and the inside of the open one (`story`), both in `play/vault.js`. Everything printed, and the solution, comes from `play/readings.js` and `play/readers.js`.

**Puzzle:**

1. Put out the lamp on the desk. The curtains close, and the projector fills the dome with stars.
2. Set the projector's four wheels to a reader's year, from turn 1's notebook. The stars slide into that reader's symbol, round one of the eight books on the ceiling (see the revision). Within two years of a right one, the stars nearly make something.
3. Push the ladder round to that book, climb it, and open the book. Four of its words are in starlight, each from a real event; touch the one from the reader's own year.
4. Do it for all five readers, earliest year first. The words fill the tablet on the bookcase, which begins "Long ago" and ends "and not yet". In the right order, the bookcase opens.

| Order | Reader | Year | Event | Word |
|---|---|---|---|---|
| 1 | Digory (rings) | 1954 | first mile in under four minutes | mile |
| 2 | Jill (chair) | 1962 | John Glenn circles the Earth three times | round |
| 3 | Caspian (crown) | 1971 | first car driven on the Moon, Apollo 15 | drive |
| 4 | Shasta (horse) | 1987 | supernova 1987A | star |
| 5 | Lucy (lamp-post) | 2031 | solar eclipse over India, 21 May | Moon |

- A wrong word goes dark and comes back. A gold word touched again goes out. Five right words in the wrong order all go out, and the caption says that it was the order. A duster by the tablet wipes it sooner.
- Five little lamps over the wheels remember the years found, so a second try needs no setting of wheels.
- The years are only in the notebook in the lake room. The hints send the player there by the rooms menu, then give the year, then the wheels one at a time.

**Choices made where the player left it open:** the "maybe" of the projector was taken up, and it is set by year, which ties the stars to the notebook. "The correct order" is by year. 2031 has not happened yet, so its event is an eclipse, which can be known in advance. The books in the hall answer when touched, but only the open one can be entered.

**Revision:** "the books need to actually be up on the ceiling where the stars are projected. then the constellations need to fall into place to show the location of the appropriate book. then you need to use a ladder to get up to it, pushed around the room. ladder should curve; gravity doesn't need to make sense in a dream."

- The nine books on the east shelf are now eight on the dome, five of them the readers'. Their places are `seat` in `play/readings.js`.
- At a reader's year, sixteen stars from all over the dome fall into that reader's symbol round the right book, and the projector's beam points at it. The view from the projector now takes in the whole dome.
- The ladder (`ladder`) hangs from a brass rail and bends over with the ceiling. A handle at each side pushes it round to the next of eight stops, one under each book. The player goes round with it.
- Climbing turns the picture over. At the top (`aloft`) the player stands on the ceiling, with the book at their feet and stars all round. Looking up from there (`overhead`) shows the library hanging by its floor.
- The ladder can be climbed at any stop, but a book opens only when its own stars are round it.
- `player.js` lets a view say which way is `up`.
- With reduced motion, the climb is a fade and the ladder moves at once.

**Second revision:** "not quite, it needs to look like book shelves going all the way up; there should be a particularly bright star in constellation that points to correct book"

- The painted dome with eight books on it is gone. The shelves now carry on from the walls right over the ceiling, fourteen rows to a round window at the top (`play/dome.js`).
- The readers' five books are ordinary spines among the thousands. One star in each figure is far brighter than the rest and rests on the right book (`guide` in `play/readings.js`): a jewel of the rings, the top of the chair, the middle point of the crown, the horse's eye, the light in the lamp-post. The figure is laid out from that star, so star and book cannot disagree. The projector's beam points at it too.
- At the top of the ladder the player has to tap the book under that star. The ones round it are blank, and say so.
- The first revision's eight stops, ladder and climb are unchanged.

**Third revision:** "I want to change the mechanism to enter the dates. I want to build "molecules" created with prime factorization of the dates. Each atom should be a shape corresponding to a prime. There should be shape and/or color coding to create the shape for the prime atoms. Molecules should be built be selecting primes and then game sticks them together. Placing them in the machine makes it spin and then that causes the stars to show up (as they are now). Maybe make powers of ten show up as different sub shapes, something like that. Display the number on the machine; make sure that the number will show even for things besides the years to make the mechanism clear. In fact, don't show the animation at all; the user will understand the mechanism by playing."; and "improving the word in book part of the puzzle: the word should not be obvious. Instead, there should be a place to enter the words found from the books, in the order given by the list of years from the first lakehouse (2031, 1987, etc), filling in sentence like madlibs. The word should still correspond to some event from the year; 2031 should be deorbiting of ISS. The place to enter the words should be second page of a book, with lines to write in the words from each year. The first page should say "Our stories are built from the events of past and future years." With events in bold."

The puzzle now:

1. Put out the lamp.
2. In the cabinet on the east wall (`bench`) are sixteen atoms, each a prime. An atom is drawn from its number: yellow balls for ones, blue diamonds for tens, red triangles for hundreds, a green square for a thousand. Tapped atoms stick together in the ring; the mallet takes the last one off; tapping the ring carries the molecule to the machine.
3. The machine spins it and shows the product, whatever it is, up to eight digits. At a reader's year the stars gather as before. Tapping the cage takes the molecule back.
4. Ladder, bright star and book as before. The book is now a few lines of story, with nothing marked. One word in it has to do with the reader's year (the list on the desk that said how is gone; see the fourth revision).
5. The tablet is now an open book. Its second page is a sentence with five gaps, "In the order they were read aloud at Christmas", which is the heading and the order of turn 1's notebook. The words are typed, and each is judged as it is written (see the fifth revision). Five right ones open the bookcase.

| Line | Reader | Year | Atoms | Event | Word |
|---|---|---|---|---|---|
| 1 | Lucy | 2031 | 3, 677 | the ISS is brought down | station |
| 2 | Shasta | 1987 | 1987 | supernova 1987A | star |
| 3 | Digory | 1954 | 2, 977 | first four-minute mile | mile |
| 4 | Caspian | 1971 | 3, 3, 3, 73 | first car driven on the Moon | car |
| 5 | Jill | 1962 | 2, 3, 3, 109 | John Glenn circles the Earth | orbit |

"We met at the station and steered by a star. It was only a mile to where we left the car, and after one last orbit of the lake, we were home."

- "Don't show the animation at all" was taken to mean: nothing explains how the molecules work. The machine still spins and the stars still move.
- Nothing in the game says that the atoms are primes or that they multiply. The hints suggest trying two atoms singly and then together. After that they give the year, then the atoms, and at the page, in the end, the words.
- The planned end of the ISS is an event that has not happened yet; NASA's plan is for early 2031.
- The engine can now ask a player to type a word (`game.ask` in `play/player.js`).
- The four wheels, the glowing words, the tablet and the duster are gone. The five little lamps now bring back molecules.

**Fourth revision:** "don't give the page with list of events at all (the what happened and when page, remove that). make the page with ad libs more obvious not hidden behind machine. it's okay if it's hard, can just use hints that say to consult reference materials for events for each year if needed."

- The list of events is gone from the desk. Players look the years up for themselves, outside the game, and the hints say so. Solution, words and order are as in the third revision.
- The book with the gaps now lies open on a stand just inside the front door, in front of the machine, and the first caption mentions it. Tapping either page opens that page. It can be written in from the start. The bookcase behind the machine still opens when the words are right.
- Checked against outside references: Bannister's mile on 6 May 1954, Glenn's three orbits on 20 February 1962, the first drive on the Moon on 31 July 1971 (Apollo 15), supernova 1987A in February 1987, and NASA's plan to bring the ISS down in early 2031. That last date has moved before and may again.
- Plurals, "the" and "a", capitals and a few longer forms ("space station", "motor car") are accepted.
- The list's other job was to hint that time slips. A calendar on the desk does that now.
- Hints at the lines go: the order; one word for each year, consult a reference; four of the five happened a long way up; then each line's reader and year; then the word.

**Fifth revision:** "1971 should use Nixon shock and 1987 should use tear down this wall speech *or* black Monday, tell it to rework with that. separate fixes: Bug: says "You've finished the newest room [...] The ten doors have a second solution too [...]" At completion. Also let's make it so you can click on any of the books at the end and they lead to the next turn."; then "let's just try to make the initial page message more of a hint, like saying the important events of each part and future year, but maybe more poetic, before we spoon feed too much"; and, of the same page, "something with writing metaphor"; and "let's make book reject wrong words by letting them fade away"

The solution now:

| Line | Reader | Year | Atoms | Event | Word |
|---|---|---|---|---|---|
| 1 | Lucy | 2031 | 3, 677 | the ISS is brought down (planned) | station |
| 2 | Shasta | 1987 | 1987 | "Tear down this wall", Berlin, 12 June | wall |
| 3 | Digory | 1954 | 2, 977 | first four-minute mile, 6 May | mile |
| 4 | Caspian | 1971 | 3, 3, 3, 73 | the Nixon shock, 15 August: the dollar leaves gold | gold |
| 5 | Jill | 1962 | 2, 3, 3, 109 | John Glenn circles the Earth, 20 February | orbit |

"We met at the station and climbed over the wall. It was only a mile to where we left the gold, and after one last orbit of the lake, we were home."

- Of the two events offered for 1987, the speech was chosen: "wall" sits easily in a story, and "Monday" would stand out.
- Shasta's and Caspian's stories were rewritten round the new words. Shasta's no longer has a star in it, nor Caspian's a car, since those fit other events of the same years.
- The first page now reads: "Every year, past or yet to come, writes its great **events** in ink. Our stories only borrow the **words**." The second page's heading and the readers' pages do not explain any further, by the player's wish.
- A right word stays in ink and cannot be written over. A wrong one, or a right one on the wrong line, stands for about a second, then fades and leaves the line empty. With reduced motion it only dissolves. There is no count of right words any more.
- The hint about where the events happened now says: two a long way up, one of them only planned, and two that were things a president said.
- The closing card names only the next player. The ten doors' second order is mentioned in the bookshop.
- All seven large books in the hall can be entered. Each has its own country cut out of paper (`lands` in `play/vault.js`).

**For the next builder: linking the books.** All seven lead to one viewpoint, `library/story`, which is `end.at`. `library`'s state says which was entered, as `book`: `big`, `sea`, `snow`, `sand`, `town`, `deep` or `peaks`. To lead on from all of them, keep the paper countries and give `story` a way onward to a new name, such as `onward: 'onward'` in its `tap`, with `'library/onward': 'newroom/entry'` in `links`. Linking `library/story` itself also works, but then nobody sees the countries. The new room's way back should link to `library/story`, which remembers the book. To send different books to different rooms, make that way a function of `state.book`. Move `end.at` on as usual.

**Sixth revision:** "one tiny fix: let's reset the ladder after entering a new constellation/molecule, because sometimes it's hard to click"

- Whenever something new goes into the machine, the ladder rolls back to its first stop, just left of north, which shows well from the door and from the machine.
- From the machine and from the rug the ladder was in plain sight but could not be tapped. It can now, and from across the room its touch area is wider than the ladder. `sees` in `play/library.js` lists where it can be tapped from.

**How the secret shows:** the blank books sound, smell and feel of other places when they have no stars on them. In the hall, one book is wet with salt water, snow lies at the foot of another, and sand runs out of a third.

**Older secrets:** the stars move with the year. Each figure hums the notes it was steered by in turn 3. Now and then a small green light crosses the dome. The calendar on the desk says the thirtieth of February.

**Loose ends:**

- `library/story`: inside the open book, a country cut out of paper, a different one in each book. Beyond the second ridge the paper is blank, and there is the scratch of a pen.
- Seven books in the hall, each with its own country: hills, sea, snow, desert, town, deep water, mountains.
- Whoever was reading aloud. The chair is still warm.
- The paper bird, which has part of a sentence on one wing.
