# School map: implementation

**Updated:** 2026-12-31 · [Design](design.md) · [Testing](testing.md)

## Approach
The school is its own page, `school/index.html`, built by `source/build.py` from the shared pixel
kit, voice and music (`core`, `tune`, `voice`, `kit`, `sprites`, `gui`) plus `source/school/*.js`.
The jungle game at the site root is untouched until M2. The hallway is a room like any other: one
floor picture painted once, things sorted by depth each frame, and tap targets with a spot Fip
walks to.

## Code map
| File / module | Role in this feature |
|---|---|
| `source/school/rooms.js` | `DOORS`, `OPEN_NOW`, `ROOMS.hall`; `roomThings('hall')` lays out doors, posters, cubby, bench, trophy shelf, board |
| `source/school/art.js` | `doorArt` (sign, padlock, glow), `paintJar` (the Counting Jar in the Classroom door) |
| `source/school/game.js` | `things()` hallway taps, `opens()`, `nextRoom()`, `goHall()`, the camera in `frame()` |
| `source/school/menus.js` | `openDoor()`, `showLessons()`, title screen (Who's playing lives in `names.js`) |

## Data and config
- **Config constants:** `OPEN_NOW` = the rooms open in M1; door x = `230 + i * 250`.
- **Persistence:** the profile's `seen` records which chapter pages have played.

## Deviations from design
None left: the design note was updated on 2026-12-31 for the parents' corner switch and the title-screen grown-ups button.

## History
- 2026-12-31: implemented on branch `claude/project-thread-2mv8la` (M1 preview).
