---
name: build-dream
description: Basic game mechanics for Dreams in this repo - how players move, how hints work, what rooms share, and what to test. Use when starting a new Dream, or when adding or changing a room, scene, puzzle, viewpoint, hint or control in an existing one.
---

# Building a Dream

A few mechanics are the same everywhere, so a player who has learned one room can play them all. Everything else (setting, look, puzzle, story, tools) is yours to invent.

[engine.md](engine.md) covers starting a new Dream, writing a room for the player we have, and the testing tools. The `play-turn` skill covers what players provide each turn.

**Keep Dreams separate.** Don't look at other Dreams, including `prototypes/`, for ideas, style or code. Each should be its own world.

**Dreams are played on phones for now:** upright, by touch. There's no need to design for or test wide screens.

## Moving and acting: touch the world

- **Click the thing itself.** Click a chair to walk up to it, and click it again to sit. Click a door to try it, or a doorway to go through.
- **Click a side of the screen to turn.** Left and right turn, the top looks up, the bottom looks down or steps back from a close-up.
- **No text controls in the world.** No "Sit down", "Turn around" or "Go through" buttons. Captions describe what is there; they don't offer actions.
- Turning should make sense as a space. If a room has four facings, turning left four times brings you back.
- Let players look around from the places where they study a puzzle, not only step back. They often want to compare it with something elsewhere in the room.
- Objects win over screen edges where they overlap, so leave each edge you use mostly clear.
- Give a small response to things that look usable but aren't yet: a rattle, a line, a sound.

## Notes: the player has a pad

A notes button is always on screen, next to the hint button. It opens a plain text pad that works in every room and is saved in the player's browser, one pad for each Dream. The engine provides it, so rooms need do nothing except keep the top left corner, about 160 px across and 60 down, free of small targets. The top right corner, about 140 px across, holds the facts and sound buttons, so keep that free too. A puzzle can therefore ask players to remember something from an earlier room.

## Rooms: a menu to go back by

A rooms button sits beside the notes button. It lists the rooms the player has reached, each with its maker, and takes them to any of them without losing progress. It can also start the Dream again from the beginning. The engine provides it; each new room only adds a line to `about` in `dream.js`. It doesn't replace the way back that every room needs in the world itself.

## Facts: what everyone knows

A button marked 'Facts', beside the sound button, lists every turn's public fact in turn order, each with its player. Everyone can read them all from the start, whatever rooms they have reached. The engine provides it; each turn only adds a line to `facts` in `dream.js`. Only public facts go there, never a secret, a solution or a loose end.

## Hints: every viewpoint has one

A hint button is always on screen. It helps the player find the **next action** from where they are now, given what they've already done.

- Prefer hints that happen inside the world. "You hear a clicking above you" tells the player to look up. "Leather creaks in the middle of the room" sends them to the chair. Avoid "Click the top of the screen".
- Let the hint come from somewhere: a sound or glimmer in the direction of the next action.
- Point at the clue before the answer. If the player asks again in the same place, be more direct.
- Update hints when the state changes. After a puzzle is solved, they should lead onward.
- Following hints alone should get a stuck player through the room.

## Start a Dream by agreeing what is shared

Before the first room, settle the things every room will use, and put them in one place that rooms import:

- font, text colour and caption style
- the player: controls, hint button, transitions
- picture finish and default exposure, and a rough standing eye height
- common materials, recurring objects, and the voice captions are written in

Later rooms use these rather than redefining them. A room can still depart from them on purpose, when the story calls for it. If you need to change a shared thing, check the rooms that already use it.

## Test your own room and its connections

- Test that your room can be finished, that its hints work, and that the ways in and out lead where they should.
- **Don't write or run an end-to-end walkthrough of the whole Dream.** It gets slower with every room and slows down every turn.
- Start tests directly in your room instead of playing up to it. Don't replay a neighbour's puzzle; only check the join.
- Look at screenshots of your viewpoints. Tests can't tell you whether a clue is fair or a scene looks right.
