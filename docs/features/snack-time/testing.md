# Snack Time: testing

**Updated:** 2026-12-31 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Every lesson (1 to 7) can be finished. *(bot run 2026-12-31, as Block Corner)*
- [x] Lessons 1 and 4 played with real taps on a phone, all 5 puzzles right, and the answer tile is on screen each time. *(manual check 2026-12-31: Playwright 480x590 touch)*
- [ ] Walking to far tiles is easy enough on a small phone. *(not proven: needs a child)*

## Playtest checks
1. Lesson 2: Ellie eats grapes one by one, then the question appears; tap the tile with the answer.
2. Lesson 1: give one too few to Percy and ring: one heart goes, the hint crosses out snacks.
