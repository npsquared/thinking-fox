# Parents' corner

**Status:** designed · **Updated:** 2026-12-31 · [GDD](../../GDD.md)

A calm, grown-up screen behind a check a young child can't pass. Parents add a profile for each
child on the device, see what each one has learned and finds tricky, limit play time and set the
sound. Nothing is sent anywhere and nobody signs up. Serves "parents trust it".

## Rules
1. **Grown-up check:** hold the apple button for 2 seconds, then tap the number written in words
   ("forty-six") from 4 numerals. A wrong pick closes the check.
2. **Profiles:** up to 4 children. Each has an animal badge and an optional first name typed by the
   parent, plus a grade (K, 1 or 2) that sets where each room starts. The title screen asks "Who's
   playing?" when there's more than one.
3. **Progress:** for each room, lessons done, gold stars, time played, and one plain sentence on
   what's going well and what's tricky (for example "Counts past 10 when the tower is tall").
   Each skill names its Ontario expectation, from the [math map](../../math-map.md).
4. **Try this at home:** one off-screen idea per room ("Count the forks as you set the table").
   Printables come later as their own feature.
5. **Play-time limit:** off, 15, 20 or 30 minutes per day. When time is up, Ms. Marigold rings the
   bell at the end of the current lesson, everyone "tidies up", and the game rests in the hallway
   until tomorrow or a grown-up unlocks it.
6. **Sound:** music, voice and effects on or off separately.
7. **Reset:** clear one child's progress, after a second "Are you sure?".
8. **Privacy note:** one short paragraph stating that progress stays on this device and nothing
   about play is sent.

## Save data
- Same save key, `foxmetic`. The save gains `profiles` (list) and `current` (profile id); each
  profile holds what the save holds today (coins, owned, done, skill...) plus `grade`, `badge`,
  `name`, `playedToday`.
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
