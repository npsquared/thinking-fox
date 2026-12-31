# Block Corner: testing

**Updated:** 2026-12-31 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Every lesson (1 to 7) can be finished and gives stars. *(bot run 2026-12-31: Playwright, all 7 lessons, actions called directly, no page errors)*
- [x] Lesson 1 played with real taps on a phone: 5 towers built by tapping the bin, bell rung, 3 stars. *(manual check 2026-12-31: Playwright 480x590 touch)*
- [x] Too many or too few costs one heart and shows the counting hint. *(screenshot 2026-12-31)*
- [ ] A 5-year-old finishes a lesson on a tablet with no help (the M1 goal). *(not proven: needs a child)*
- [ ] Sound and voice were measured, not heard. *(not proven by ear)*

## Playtest checks
1. Phone upright: start lesson 1, tap the bin 3 times for "Build 3", ring the bell; the card turns green and coins go up by 5.
2. Lesson 2: the dot card shows briefly, then a "?"; tapping the easel shows it again.
