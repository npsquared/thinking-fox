# Block Corner

**Status:** in progress · **Updated:** 2027-01-01 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

The first room, for kindergarten. Someone has toppled the block towers on the rug, and Fip rebuilds
each one with linking cubes until it matches its number card. Children count objects one by one,
see small amounts at a glance, compare towers and fill ten frames, all by carrying and placing
cubes. Serves "the math is the play" and "kind to small players".

## Rules
1. Each puzzle has a tower base with a number card (a numeral, a dot pattern or a ten frame) and a
   cube bin somewhere on the rug.
2. Tapping the bin adds one cube to the tower (it hops over from the bin); tapping the tower takes
   the top one back. Fip walks to the station first if she is far away. The voice counts each cube
   ("one, two, three").
3. A tower never checks itself. The child taps the bell beside it when they think it's right, so
   knowing when to stop counting is part of the task.
4. Right: the tower clicks together, sparkles, and the voice says the number. Wrong: one heart is
   lost, the voice counts the tower aloud with the child, and the extra or missing cubes glow.
5. Taking a cube back is free. Cubes come in a new colour every 5, so a tower reads in fives.
6. The room's clue (glittery star footprints) comes on the story page after the last lesson.

## Lessons
| # | Name | Task | Numbers |
|---|---|---|---|
| 1 | Count the cubes | Build the tower the card shows | 1 to 5 |
| 2 | Quick look | A dot card shows briefly; build that many (tap the card to see it again) | 1 to 5 |
| 3 | More or fewer | Two towers: tap the one with more, then add cubes to the other until they match | 1 to 10 |
| 4 | Fill the frame | A part-filled ten frame; tap the number card that says how many more make 10 | 1 to 10 |
| 5 | Ten and more | A tower of 10 is already there; build the rest beside it for 11 to 20 | 11 to 20 |
| 6 | Count on | Start from a tower already built and add cubes to reach the card | to 20 |
| 7 | Rebuild the corner | A mix of all of the above, ending with the clue | to 20 |

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Puzzles per lesson | 5 [ASSUMPTION] | puzzles | does a 4-year-old stay for all five? |
| Hearts | 5 | hearts | same as today's levels |
| Quick-look card shown | 2.2 the first time, 1.6 after a tap [ASSUMPTION] | seconds | too short for a 4-year-old? |
| Cubes per tap | 1 | cube | slow for teen numbers? then allow 5 per tap from lesson 5 |
| Number ranges | per lesson and skill step, in `LESSONS` in `source/school/lessons.js` | | the grade sets the first step |

## Edge cases
- The child taps the bell with an empty base: gentle "Let's put some cubes on first", no heart lost.
- A tower taller than 20 can't be built; the 21st cube bounces back into the bin.
- Leaving mid-lesson keeps nothing from that lesson, as today.

## Open questions
- [ASSUMPTION] A bell to say "done", rather than the tower checking itself. Tests counting to a
  stop, but kindergartners may not understand it at first.

## History
- 2026-12-31: designed.
- 2026-12-31: M1 built. Carrying cubes became tapping the bin (simpler for small fingers); lesson 4
  is answered with number cards.
- 2027-01-01: Fill the frame's three cards stand below the frame, and at the two bottom stations they were
  below the room's edge, cut off on an iPad. A frame puzzle there now moves up to y 650.
