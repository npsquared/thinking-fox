# Parents' corner: implementation

**Updated:** 2026-12-31 · [Design](design.md) · [Testing](testing.md)

## Approach
A plain HTML page over the game (system font, white cards), drawn by `drawParents()` from the
save. Taps are handled by one listener (`parentsAct`). The game's sound wrappers in `base.js`
check `save.sound` before every voice line, effect and note.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/parents.js` | grown-up check, `SKILLS` text and home ideas, profiles, limits, reset |
| `source/school/base.js` | `newKid()`, migration of the old save into the first child, sound switches, `outOfTime()` |
| `source/school/menus.js` | `tidyUp()` when time is up |

## Data and config
- **Config constants:** hold 2 s; number 21 to 98 in words, its swapped digits always among the 4 choices; up to 4 children; limits 0, 15, 20, 30 minutes.
- **Persistence:** key `foxmetic`; see the design note's save data.

## Deviations from design
None left: the design note was updated on 2026-12-31 (strands for now, tidy-up timing, save fields).

## History
- 2026-12-31: implemented on branch `claude/project-thread-2mv8la` (M1 preview).
