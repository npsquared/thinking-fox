# Classroom: implementation

**Updated:** 2027-01-01 · [Design](design.md) · [Testing](testing.md)

## Approach
The Classroom reuses the lunchroom's floor number line (`TILE0`, `TILEW`, `TILEY`). A puzzle has a
start tile `s`, a length `c`, the rods on offer (`rack`) and the rods laid so far (`laid`). Sums lay
their rods just above the line from 0 and are answered on a tile; holes take their rods in place.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/classroom.js` | rod and hole art, `rollRods`, `layRod`, `takeRod`, the room's furniture, card words |
| `source/school/lessons.js` | `LESSONS.class` (7 lessons), the `lay`, `plus`, `gap`, `make`, `three` kinds |
| `source/school/game.js` | hooks for the room: taps, camera (`keepInView`), tiles, hints |
| `source/school/rooms.js` | `ROOMS.class`, `OPEN_NOW` order (corner, class, lunch) |

## Data and config
- **Rods:** 1 to 10, one colour each (`ROD_INK`); a rod is `TILEW` world units per unit.
- **Persistence:** as the other rooms, under `class` in a child's `done`, `skill` and `stats`.
- **Opening order:** `opens()` keeps a room open if the child has seen or played it, so players who
  had Snack Time before the Classroom existed keep it.

## Deviations from design
None.

## History
- 2027-01-01: built (M2).
