# Rewards: implementation

**Updated:** 2026-12-31 · [Design](design.md) · [Testing](testing.md)

## Approach
Rewards are counted per child in the save and shown in the hallway: the cubby (`openCubby`), the
sticker book (`openStickers`) and the trophy shelf (`openTrophies`). The end-of-lesson sheet
(`showDone`) shows stars, coins, the sticker and a trophy when a room is finished.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/game.js` | stars in `finish()`, coins in `solve()`, stickers in `hideBag()`/`findBag()` |
| `source/school/menus.js` | `showDone`, `WARDROBE` and prices, sticker book, trophy shelf, `trophyArt` |
| `source/school/art.js` | `STICKERS`, `stickerArt`, `paintJar` |

## Data and config
- **Config constants:** coins 5 first try, else 3; `WARDROBE` prices 20 to 200; `TROPHY` names.
- **Persistence:** per child `coins`, `owned`, `hat`, `outfit`, `stickers`, `done`, `star`.

## Deviations from design
None left: the design note was updated on 2026-12-31.

## History
- 2026-12-31: implemented on branch `claude/project-thread-2mv8la` (M1 preview).
