# Rain on the Lake (working title: The Lake House)

**Spoilers: solutions and secrets below.**

## Shared by every room

- `play/theme.js`: font (IM Fell English), colours, exposure, the house's oak, paint, plaster and brass. Captions are present tense, plain and a little dry.
- `play/readers.js`: the five books, names and emblems. `play/lake.js`: the lake, jetty and rain.
- Don't set `scene.background`: its colour leaks into the player's light-shaft pass and hazes the picture.

## Facts and secrets so far

- Public: the owners of the dream house are big readers.
- Secret: time moves back and forth.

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

- The open door (`lakeroom/beyond`): a passage of bookshelves going into the dark, where someone turns a page.
- Two of the seven books are missing from the mantelpiece. *The Voyage of the Dawn Treader* is face down on the armchair; *The Last Battle* is not in the room.
- The house across the water, much like this one, with one lamp lit.
