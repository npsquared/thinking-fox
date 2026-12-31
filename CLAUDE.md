For any game-development task, load the `router` skill first and follow the skill it points to.

# Thinking Fox

This game is part of the studio in npsquared/game-studio. Its house rules and this game's
brief (pillars, story, roadmap) are in that repository: `CLAUDE.md` and `games/thinking-fox.md`.
Its phone and tablet playtest is `playtests/thinking-fox/run.sh`.

## Rules for this repository

- Edit `source/`, then run `python3 source/build.py` to rebuild `index.html`. Never edit
  `index.html` by hand.
- Any merge to `main` goes live on GitHub Pages. Base every pull request on `main`.
- Players never sign up. Progress stays in the browser under the save key `foxmetic`; keep
  that key so nobody loses progress.
- Any new or changed spoken line needs a recording in `source/voices.json` (see `source/voice/`).
- Top-down play only. No platformer jumping or block bumping.
- Test touch on a phone held upright (480x590) and a landscape tablet (960x535).
