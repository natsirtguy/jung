# Jung

A puzzle game a family makes together. Each game is a **Dream**: players take turns adding a scene, a puzzle or a piece of story, helped by an AI, and everyone plays each new piece as it appears. It should feel something like Myst: still viewpoints, atmosphere, mechanical and observational puzzles, and a story that holds together the way dreams do.

## What exists

[`prototypes/alpha-centauri`](prototypes/alpha-centauri) is a playable sample Dream, *The Warm Chair*, with two rooms:

1. **The observation deck** of an abandoned station. Someone has just left the chair.
2. **A grandmother's kitchen**, behind the deck's hatch. The table is laid for three, and one chair is missing.

It ends at an open door with rain behind it, for whoever goes next.

Everything you see and hear is made by code in the browser (Three.js and Web Audio): no image files, image model or game engine. Both rooms were written by an AI agent that looked at screenshots of its work and corrected it. That was enough to get the look we want.

## Building on it

The basic mechanics every Dream shares are in the [`build-dream` skill](.claude/skills/build-dream/SKILL.md): click things and screen edges to move, a hint button everywhere, a shared style agreed up front, and tests for one room at a time.

## What we like so far

These are directions the project's owner has responded well to, not rules. Try things.

- This look, and painting with code. Other tools (Blender, image models) are open if a scene wants them.
- One puzzle per turn, about as hard as the two here.
- **You make the lock, someone else makes what's behind it.** Nobody needs to know the whole plan, so there are no secrets to manage for long.
- **Accept** what came before, **carry** something forward, **leave a door** open. The chair, the suns and things in threes recur here.
- The story can run on dream logic. Puzzles should still be fair: findable clues, one sensible answer.
- Turns should be small and low-stakes. Nobody should feel they have to build something amazing.
- Things can transform. How to do that without trampling an earlier player's intent is unsolved.

## Open questions

**Next up: who does what.** How much should each player decide about the story and the puzzle, and how much should the AI do? Possible shapes:
- the player gives one sentence and the AI does the rest
- the AI offers a few choices at each step
- the player designs the puzzle and the AI builds it

Playing one real turn each way would probably teach us more than debating it.

After that, in no particular order:
- **Turn workflow:** what a player sees while building, how a turn is time-limited, how to preview and revise, and how ideas get seeded.
- **Game master:** what the AI tracks between turns, such as recurring symbols and loose ends, and how a Dream ends. One idea is a final puzzle built from whatever recurred most.
- **Turn order:** asynchronous or live, and what happens when someone is stuck or away.
- **Hosting and sharing:** where Dreams live, how players join, where the AI runs and who pays for it.
- **Real devices:** the prototype has only been run on a slow software renderer. Check speed on actual phones, and listen to the sound.
- **Children:** assume adult players for now.
