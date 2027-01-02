# Parents' corner

**Status:** in progress · **Updated:** 2027-01-01 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

A calm, grown-up screen behind a check a young child can't pass. Parents add a profile for each
child on the device, see what each one has learned and finds tricky, limit play time and set the
sound. Nothing is sent anywhere and nobody signs up. Serves "parents trust it".

## Rules
1. **Grown-up check:** hold the apple button for 2 seconds, then tap the number written in words
   ("forty-six") from 4 numerals. A wrong pick closes the check.
2. **Profiles:** up to 4 children. Each has a made-up [player name](../player-names/design.md) whose
   animal is their badge (with "Pick a new name" here), an optional nickname only grown-ups see, and
   a grade (K, 1 or 2) that sets where each room starts. The game opens on "Who's playing?" when
   there's more than one.
3. **Progress:** for each room, what it teaches, the stars per lesson, answers right first time and
   answers that needed another go, and the two kinds of puzzle that were trickiest. Each room names
   its Ontario strand for the child's grade (for example "Grade 1 math, strand B Number: B2
   operations"); the expectation codes from the [math map](../../math-map.md) wait until checked.
4. **Try this at home:** four off-screen ideas per room. Worksheets and certificates are in [printables](../printables/design.md).
5. **Play-time limit:** off, 15, 20 or 30 minutes per day. When time is up, Miss Toulouse rings the
   bell when the child tries to start the next lesson or open a door, says it's tidy-up time, and
   goes back to the title screen until tomorrow or a grown-up changes the limit.
6. **Sound:** music, classroom sounds (heard during lessons instead of music), voice and effects on or off separately.
7. **Reset:** clear one child's progress, after a second "Are you sure?".
8. **Privacy note:** one short paragraph stating that progress stays on this device and nothing
   about play is sent.

## Save data
- Same save key, `foxmetic`. The save gains `kids` (list), `kid` (the id playing now), `limit`,
  `sound` and `next`; each child holds `name` (the grown-ups' nickname), `user` (the made-up name), `badge`, `grade`, `coins`, `owned`, `hat`, `outfit`,
  `done`, `stickers`, `skill`, `seen`, `stats`, `today` and `open`.
- First load of the new version: today's save becomes the first profile, so nobody loses coins or
  dress-up items.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Hold for the check | 2 | seconds | do kids pass it by luck? 1 in 4 chance after the hold |
| Profiles | 4 | children | |
| Time limits | off, 15, 20, 30 | minutes per day | |

## Open questions
- [ASSUMPTION] The words-number check. A parent who reads only French or another language would
  struggle; a later option is a check in the device's language.

## History
- 2026-12-31: designed.
- 2027-01-01: the typed name and badge picker give way to player names; the typed name stays as a nickname.
- 2026-12-31: M1 built. Progress shows strands rather than expectation codes until those are checked.
