# Jung

A puzzle game a family makes together. Each game is a **Dream**: players take turns adding a scene, a puzzle or a piece of story, helped by an AI, and everyone plays each new piece as it appears. It should feel something like Myst: still viewpoints, atmosphere, mechanical and observational puzzles, and a story that holds together the way dreams do.

## What exists

[`prototypes/alpha-centauri`](prototypes/alpha-centauri) is a playable sample Dream, *The Warm Chair*, with two rooms:

1. **The observation deck** of an abandoned station. Someone has just left the chair.
2. **A grandmother's kitchen**, behind the deck's hatch. The table is laid for three, and one chair is missing.

It ends at an open door with rain behind it, for whoever goes next.

Everything you see and hear is made by code in the browser (Three.js and Web Audio): no image files, image model or game engine. Both rooms were written by an AI agent that looked at screenshots of its work and corrected it. That was enough to get the look we want.

## How a turn works

Players go one at a time. Each gives four things, in as much or as little detail as they like:

1. **A scene:** a new room, or a change to an existing one
2. **A puzzle** that goes there
3. **A public fact** about the dream, which everyone sees
4. **A secret** about the dream, which shows only through small details

A person acts as game master. They collect the answers, run Claude from their own account, and share the result, so nobody else needs an account. The game master can see the secrets, and since this repository is public, everyone else is on their honour not to look. The [`play-turn` skill](.claude/skills/play-turn/SKILL.md) has the details.

Dreams live in this repository, one folder each under `dreams/`, and turns are committed directly to `main`. GitHub Pages then publishes them at `https://natsirtguy.github.io/jung/dreams/<name>/play/`, and the game master sends out the link. The page opens where the previous turn ended. Agents work on one Dream without looking at the others.

## Building on it

The basic mechanics every Dream shares are in the [`build-dream` skill](.claude/skills/build-dream/SKILL.md): click things and screen edges to move, a hint button everywhere, a shared style agreed up front, and tests for one room at a time.

## What we like so far

These are directions the project's owner has responded well to, not rules. Try things.

- This look, and painting with code. Other tools (Blender, image models) are open if a scene wants them.
- One puzzle per turn, about as hard as the two here.
- **You make the lock, someone else makes what's behind it.** Nobody needs to know the whole plan, and the AI fills in whatever a player leaves open.
- **Accept** what came before, **carry** something forward, **leave a door** open. The chair, the suns and things in threes recur here.
- The story can run on dream logic. Puzzles should still be fair: findable clues, one sensible answer.
- Turns should be small and low-stakes. Nobody should feel they have to build something amazing.
- Things can transform. How to do that without trampling an earlier player's intent is unsolved.

## Open questions

**Next up: play a real Dream** with the turn above and see what needs changing.

After that, in no particular order:
- **Turn workflow:** how a turn is time-limited, how a player previews and revises, and how ideas get seeded.
- **Endings:** how a Dream ends, and whether its secrets are revealed. One idea is a final puzzle built from whatever recurred most.
- **Turn order:** what happens when someone is stuck or away.
- **Secrets from the game master:** only needed if they want to play without knowing them.
- **Real devices:** the prototype has only been run on a slow software renderer. Check speed on actual phones, and listen to the sound.
- **Children:** assume adult players for now.
