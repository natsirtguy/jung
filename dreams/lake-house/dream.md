# Rain on the Lake (working title: The Lake House)

**Spoilers: solutions and secrets below.**

## Shared by every room

- `play/theme.js`: font (IM Fell English), colours, exposure, the house's oak, paint, plaster and brass. Captions are present tense, plain and a little dry.
- `play/readers.js`: the five books, names and emblems. `play/lake.js`: the lake, jetty and rain.
- `play/shelves.js`: walls of books, used by both rooms.
- Don't set `scene.background`: its colour leaks into the player's light-shaft pass and hazes the picture.

## Facts and secrets so far

- Public: the owners of the dream house are big readers.
- Secret: time moves back and forth.
- Public: we are in space, and we are trying to find our house.
- Secret: this is the Star Trek universe. Klingons threaten from a distance; Vulcans may help, with their superior logic.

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

**Built:** one room, `dock`, at the end of the passage of books. Window over the ship (north), board of wheels (east), way back (south), hatch (west), and the ship's cabin (`aboard`). The ship, *Homeward*, is in `play/ship.js`: saucer, neck, long hull, two engines. The way back leads to `lakeroom/window`.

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

- `dock/aboard`: under way, with one lit window far ahead among the stars. Whatever the ship reaches is the next dream.
- The chart, "Our house, where last seen": four places crossed out, and a question mark.
- Whatever is passing in front of the stars, and whoever left the note.
