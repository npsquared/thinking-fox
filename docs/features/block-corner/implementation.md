# Block Corner: implementation

**Updated:** 2026-12-31 · [Design](design.md) · [Testing](testing.md)

## Approach
Each puzzle sits at one of five stations on the rug (`STATIONS`), with a cube bin, a bell, a tower
base and a number easel. Taps on the bin, tower and bell call `addCube`, `takeCube` and `ring`.
Puzzles are made by `makePuzzle()` from the lesson's kinds and the child's skill step.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/lessons.js` | `LESSONS.corner` (7 lessons, ranges per step), `roll()`, card, task and voice text |
| `source/school/game.js` | puzzle actions, `solve`/`wrong`, hints, `finish`, station drawing |
| `source/school/art.js` | cubes and towers, bin, bell, easel, ten frame |

## Data and config
- **Config constants:** `PER_LESSON` = puzzles per lesson (5); `TOPSTEP` = 3; hearts = 5; quick look 2.2 s / 1.6 s.
- **Persistence:** `kid().done[id]` (stars), `skill.corner`, `stats.corner`, `stickers`.

## Deviations from design
None left: the design note was updated on 2026-12-31 (tap to add cubes; lesson 4 answered with cards).

## History
- 2026-12-31: implemented on branch `claude/project-thread-2mv8la` (M1 preview).
