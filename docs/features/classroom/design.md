# Classroom

**Status:** in progress · **Updated:** 2027-01-01 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

The classroom, for kindergarten to grade 1: adding within 20 with [number rods](../number-rods/design.md).
Holes have appeared in the floor number line, and Mr. Bucky's rods are the only things that fit. Each
rod is as long as its number, so the child sees that a 3 rod and a 4 rod together are exactly as long
as a 7. Serves "the math is the play": the answer is a length you can see.

## Rules
1. The floor has a number line, tiles 0 to 20. Rods wait on the floor above it, in a column that
   starts where the hole starts, so the child can compare their lengths with the hole.
2. **Fill the hole:** tapping a rod lays it in the hole. The hole is fixed when the rods add up to
   its length exactly. A rod that is too long or too short blinks in the hole, then goes back.
3. **Where do they end?** For a sum, the child taps each rod, and the rods lie end to end along the
   line from 0. Then Fip hops to the tile where the last rod ends.
4. **The missing rod:** one rod is already in the hole; the child picks the rod that fills the rest.
5. **Many ways to make:** any rods that add up to the hole are right; tapping the hole takes the last
   rod back out.
6. Right: a cheer, sparkles and "3 plus 4 makes 7!". Wrong: one heart, then the hint dots count the
   hole's length, and the voice says how long the hole is.
7. Difficulty adapts like the other rooms (the skill ladder in [Block Corner](../block-corner/design.md)).

## Lessons
| # | Name | Task | Numbers |
|---|---|---|---|
| 1 | Meet the rods | Fill a hole with one rod out of three | 1 to 10 |
| 2 | Join two rods | Lay two rods from 0, hop to where they end | sums 2 to 10 |
| 3 | The missing rod | a + ? = c, one rod already in | within 10 |
| 4 | Many ways to make | Fill a hole with any rods | 3 to 10 |
| 5 | Three rods | Lay three rods, hop to the end | sums 3 to 12 |
| 6 | Add to 20 | Join two rods past 10 | sums 11 to 20 |
| 7 | Fix the number line | A bit of everything | within 20 |

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Puzzles per lesson | 5 | puzzles | |
| Rods on offer | 3 (one right), 4 for "many ways", or exactly the parts for a sum | rods | can a child tell the rods apart by colour and length? |
| Longest rod | 10 | units | a 10 rod across a phone screen is small: watch for mis-taps |

## Edge cases
- Tapping a tile before every rod is laid: the voice says "Lay the rods first!".
- In "many ways", a rod that overshoots blinks and goes back; the rods already in stay.

## Open questions
- [ASSUMPTION] The order in the hallway: the Classroom opens after Block Corner and before Snack Time,
  as in the story. A child who already started Snack Time keeps it open.
