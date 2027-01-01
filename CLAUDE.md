For any game-development task, load the `router` skill first and follow the skill it points to.

# Thinking Fox

This game is part of the studio in npsquared/game-studio. Its house rules and this game's
brief (pillars, story, roadmap) are in that repository: `CLAUDE.md` and `games/thinking-fox.md`.
Its phone and tablet playtest is `playtests/thinking-fox/run.sh`.

The game's design docs are in `docs/`: `GDD.md` (pillars, features, milestones, decisions),
`math-map.md` (rooms mapped to Ontario's curriculum) and `features/<slug>/design.md`. Keep them
true to the code with the `game-docs` skill whenever a feature is designed, built or changed.

## Rules for this repository

- Edit `source/` (the school is `source/school/`), then run `python3 source/build.py`. It writes
  `index.html` (Maple Hollow School, the game), `jungle/index.html` (the retired Jungle Islands
  version) and `school/index.html` (a redirect from the old preview address). Never edit them by hand.
- Any merge to `main` goes live on GitHub Pages. Base every pull request on `main`.
- Players never sign up. Progress stays in the browser under the save key `foxmetic`; keep
  that key so nobody loses progress.
- Any new or changed spoken line needs a recording in all three storytellers: school lines are listed in
  `source/school/lines.py` and packed into `source/school/voices.json` (Bella, inside the page), `voices/mix.json` and `voices/sarah.json`, jungle lines in `source/voices.json` (see `source/voice/`).
- Top-down play only. No platformer jumping or block bumping.
- Test touch on a phone held upright (480x590) and a landscape tablet (960x535).
