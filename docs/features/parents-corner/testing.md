# Parents' corner: testing

**Updated:** 2026-12-31 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Hold the apple 2 s, tap the right number: the corner opens; a wrong number closes the check. *(manual check 2026-12-31: Playwright, both sizes)*
- [x] A lesson just finished shows its stars and first-try count. *(screenshot 2026-12-31)*
- [x] Adding a second child opens "Who's playing?" when the game starts. *(Playwright 2027-01-01, see [player names testing](../player-names/testing.md))*
- [ ] A parent finds the lesson their child just played (the M1 goal). *(not proven: needs a parent)*

## Playtest checks
1. Set the limit to 15 minutes, play past it: the bell rings at the next door or lesson and the title returns.
