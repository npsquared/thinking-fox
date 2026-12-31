# Snack Time: implementation

**Updated:** 2026-12-31 · [Design](design.md) · [Testing](testing.md)

## Approach
Two lunch tables (Percy's and Ellie's) hold the trays; the floor number line (tiles 0 to 20 along
`TILEY`) is how every "how many" question is answered: tapping a tile walks Fip there and answers.
Hop-back puzzles count each tile out loud as Fip passes it.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/lessons.js` | `LESSONS.lunch` (7 lessons), the `eat`, `left`, `gone`, `hop`, `facts` kinds |
| `source/school/game.js` | `eatOne`, `giveBack`, `answer`, tile counting in `tick()`, `keepInView()` |
| `source/school/rooms.js` | `TABLES`, `TILE0`, `TILEW`, `TILEY`, Percy and Ellie at their tables |

## Data and config
- **Config constants:** tiles `TILE0 = 105`, `TILEW = 61`; Ellie eats one grape every 0.55 s.
- **Persistence:** as Block Corner, under `lunch`.

## Deviations from design
None left: the design note was updated on 2026-12-31 (number line in place of plates).

## History
- 2026-12-31: implemented on branch `claude/project-thread-2mv8la` (M1 preview).
