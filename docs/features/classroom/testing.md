# Classroom: testing

**Updated:** 2027-01-01 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Every lesson (1 to 7) can be finished. *(bot run 2027-01-01: all 21 school lessons, 3 stars each, no errors)*
- [x] The rods, the hole and the answer tiles are on screen on a phone held upright and a landscape tablet. *(manual check 2027-01-01: Playwright screenshots at 480x590 and 960x535)*
- [ ] A kindergarten child can tell which rod fills a hole without help. *(not proven: needs a child)*

## Playtest checks
1. Lesson 1: tap a rod that is too short: it blinks in the hole, one heart goes, the voice says "Too short! Try a longer rod."
2. Lesson 2: tap both rods, then tap the tile where they end.
3. Lesson 4: overshoot with a long rod, then take a rod back by tapping the hole.
