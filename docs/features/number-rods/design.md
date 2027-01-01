# Number rods

**Status:** in progress · **Updated:** 2027-01-01 · [GDD](../../GDD.md)

The heart of the adding puzzles. Each rod is as long as its number, so joining a 3 and a 5 makes a
rod exactly as long as an 8. Today the rods are logs that bridge jungle rivers; in the school they
become segmented number rods that fill holes in the floor number line, and Mr. Bucky hands them out.
The rules and numbers below are today's code; only the look and the setting change.

## Rules
1. A gap needs a number; Fip carries rods from a pile and lays them in. The gap is filled when the
   rods add up to it exactly.
2. Puzzle types in `source/levels.js`: `sum` (two rods make the gap), `gap` (one rod is laid, find
   the other), `make` (build a number from a pile), `fetch` (bring a rod to a friend), `share` (one
   pile, two gaps) and sums of three.
3. A too-long rod costs a heart; then the picture hint shows.
4. Difficulty adapts: each puzzle right first time moves one step up the skill ladder (half a
   step from the third step on); the first mistake on a puzzle moves one step down.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Skill ladder (sum range) | 4–5, 5–7, 7–10, 8–13, 11–18, 14–20 | sum | `SKILL` in `source/levels.js` |
| Two-digit parts | only at the top step | | `tens: true` |
| Hearts | 5 | hearts | `P.hearts` in `source/play.js` |

## History
- 2026-12-23: built as number logs in Jungle Islands.
- 2026-12-31: becomes number rods in the school (D-006).
- 2027-01-01: built in the [Classroom](../classroom/design.md): the rods fill holes in the floor number line and lie end to end from 0 for sums; too-long and too-short rods blink and go back.
