# Prototype: the observation deck

The first two turns of a Dream, painted entirely in code: no image files, no image model, no game engine.
Three.js draws it live from fixed viewpoints.

- `deck.js`: the world (geometry, procedural textures, lights, sky)
- `main.js`: the player (viewpoints, input, puzzle, light shafts and grading, sound)
- `walkthrough.mjs`: plays it start to finish through the real buttons, counting the clue from the sky

Play it locally with `python3 -m http.server` in this folder. The page loads Three.js from a CDN.
