---
name: play-turn
description: Run one player's turn in a Dream - collect their scene, puzzle, public fact and secret, build it, and commit it. Use when the game master starts a new Dream, brings a player's turn or a change to one, or says a Dream is over.
---

# Playing a turn

Players take turns, one at a time. A person acts as **game master (GM)**: they collect a player's answers, give them to you, and pass the result back. The GM can see everything, secrets included. The repository is public, and players are on their honour not to look.

## What a player gives

1. **Scene:** a new room, or a change to an existing one.
2. **Puzzle:** a new puzzle that goes there.
3. **Public fact:** a sentence about the dream that everyone can see.
4. **Secret:** a sentence about the dream that only you and the GM know.

Each can be a few words or a detailed design. Fill in what they leave open, and keep what they were specific about. If one of the four is missing altogether, ask the GM.

## Only this Dream

Each Dream is its own world. Work only in its folder, and don't open or borrow from other Dreams, `prototypes/` included. Shared mechanics come from the `build-dream` skill, which also lists the few engine files a new Dream copies.

```
dreams/<name>/
  dream.md   the record: turns, facts, secrets, loose ends. Full of spoilers.
  play/      the game itself
```

## Taking the turn

1. Read `dream.md`, then whichever rooms this turn touches. For a new Dream, make the folder and settle the shared style first.
2. Build it, following the `build-dream` skill. The page should open where the previous turn ended; [engine.md](../build-dream/engine.md) shows how. Give the new room a way back to the one it was entered from, and check it both ways.
   Add the new room to the end of `about` in `dream.js`, with its name, this player's name and its entrance, so that it is in the rooms menu. Its name must not give anything away.
   Add the turn's public fact to the end of `facts` in `dream.js`, with this player's name and the fact word for word, even if the turn adds no room. Everyone can read that list in the game, so nothing secret goes in it.
   Set `end` in `dream.js` to this turn's loose end and the next player's name, so that finishing the room says whose turn it is. If the GM hasn't said who is next, work it out from the turn order in `dream.md`, or ask.
3. Add the turn to `dream.md`, under a heading like `## Turn 4: Sam`: who played (a first name or nickname, since this is public), their four answers in their own words, what you built, how the secret shows, and any loose ends.
4. Test it and commit directly, without a pull request. Push to `main`, unless the session has been told to use another branch.
5. Pushing to `main` publishes the Dream at `https://natsirtguy.github.io/jung/dreams/<name>/play/` within a few minutes. Check that the "pages build and deployment" run for your commit succeeded.
6. Give the GM a short spoiler-free note to send out: the link, whose turn it was, and the public fact. Put anything about the solution or the secret separately, marked as for the GM only.

If the player wants changes after seeing it, revise the same turn.

## Facts and secrets

Both are true of the dream, and both shape it from then on, not just in this room.

- **Public facts** can be used openly.
- **Secrets** come through in small details: an object, a sound, something slightly wrong, a turn of phrase. How literally to take one is up to you. A player might come to suspect it, but nothing should state it.
- Older secrets can keep surfacing in later rooms.
- Keep secrets out of `play/` (including code comments and file names), commit messages and the note for players. Don't make a puzzle depend on knowing one.

When things contradict each other, use dream logic: find a reading where both hold. If it's a secret that clashes, don't let on to the players.

## Changing an existing room

Rooms can transform, including ones other players made. Build on what the earlier player made rather than erasing it, and make sure the way through the Dream still works.

## When a Dream ends

The GM says when a Dream is over. Then look for anything in it that future Dreams could use, and offer it to the GM. Do this only at the end, not between turns.

1. Compare the Dream's engine files with the originals. This is the one time to look in `prototypes/`, and only at these files:

   ```sh
   for f in player.js kit.js style.css index.html tools; do diff -r prototypes/alpha-centauri/$f dreams/NAME/play/$f; done
   ```

2. Look through the rooms, and the revisions in `dream.md`, for general helpers and for lessons that would have saved a round of changes.
3. Give the GM a short list: what each thing does, why another Dream would want it, and whether you'd include it. Leave out anything that carries this Dream's look, story or puzzles, since each Dream should be its own world. It's fine to find nothing.
4. Add only what the GM agrees to. Code goes in `prototypes/alpha-centauri`, which new Dreams copy, and advice in the `build-dream` skill. Run `tools/check.mjs` there on both rooms before committing. Finished Dreams keep their own copies as they are.
