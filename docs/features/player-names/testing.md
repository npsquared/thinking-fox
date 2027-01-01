# Player names: testing

**Updated:** 2027-01-01 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] A first visit opens the picker with 3 names and no back button; "That's me!" with nothing marked does nothing. *(Playwright 2027-01-01 at 480x590 and 960x535, real taps)*
- [x] A picked name shows on the title card, its animal becomes the badge, and a reload goes straight to the title. *(same run)*
- [x] The pencil opens the picker with Back, and Back keeps the old name. *(same run)*
- [x] With two children, Who's playing opens first; a new player's picker Back removes that child; the second child's name differs from the first. *(same run)*
- [x] An older save with a typed name and badge asks for a name once, offers its animal first, and keeps coins, stars and the typed name as nickname. *(same run)*
- [x] Offers never go off the lists, never use a skipped pair and never clash with a sibling. *(9,000 offers in the same run)*
- [x] Every line the screens say has a recording in all three storytellers. *(clips checked against the packs 2027-01-01)*
- [ ] The recordings sound right. *(not proven: measured only, 0.8 to 2.6 seconds each, not heard)*
- [ ] A pre-reader picks a name by its pictures without help. *(not proven: needs a child)*
