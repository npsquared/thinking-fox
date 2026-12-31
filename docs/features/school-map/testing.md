# School map: testing

**Updated:** 2026-12-31 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Tapping the Block Corner door walks Fip there, plays the chapter's first pages once, then shows the lesson list. *(manual check 2026-12-31: Playwright Chromium, 480x590 touch and 960x535, voice muted)*
- [x] A door that is not open in M1 says it opens soon and stays shut. *(code read)*
- [x] The next door glows with an arrow; the HUD doesn't cover the door signs. *(screenshots 2026-12-31, both sizes)*
- [ ] A child finds the glowing door in 5 seconds. *(not proven: needs a child)*

## Playtest checks
1. Fresh browser, tap Play, skip the story: Fip stands in the hallway and the Blocks door has an arrow.
2. Tap the Class door: it bonks and says "The Classroom opens soon!".
