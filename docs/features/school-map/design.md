# School map

**Status:** in progress · **Updated:** 2026-12-31 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

Maple Hollow School's hallway is the game's home screen, replacing the jungle trail. Fip walks down
one bright hallway past cubbies and posters, and each door is a room. A child sees at a glance what
they've done (stars on the door), what's next (the door that glows) and what's still to come
(a padlock). Serves "a school kids recognise" and "finger first".

## Rules
1. The hallway is one top-down map wider than the screen; the camera follows Fip as in a room.
2. Doors in story order: Block Corner, Classroom, Lunchroom, Gym, School Store, Art Room, with the
   Library at the end. The playground door comes later.
3. A door shows the room's sign, a picture of its objects, and a gold star count (earned out of
   possible).
4. The next room to play glows and the voice names it. Walking into an open door enters the room
   and its lesson list.
5. A locked door shows a padlock and, when tapped, says which room opens it ("Finish Block Corner
   first!"). A grown-up can open every lesson from the parents' corner (Lessons: All open).
6. Along the walls: Fip's cubby (dress-up), the sticker book, the trophy shelf, the Star of the Week
   board, and the Counting Jar in the classroom door window, filling with one marble per lesson
   finished.
7. A small apple-shaped "Grown-ups" button on the title screen opens the
   [parents' corner](../parents-corner/design.md).

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Doors | 7 rooms + playground | doors | can a child find the glowing door in 5 s? |
| Marbles in the jar | 1 per lesson finished, 100 at the finale | marbles | |

## Edge cases
- M1 build: only Block Corner and Snack Time are open; other doors say "... opens soon!" and can't
  be opened.
- A player who saved in the jungle version starts in the hallway with their coins and dress-up
  items; their jungle stars don't carry over as gold stars.

## History
- 2026-12-31: designed.
- 2026-12-31: M1 built on the preview page; the 3-second hold became the parents' corner switch, and
  the grown-ups button moved to the title screen.
