# Printables: testing

**Updated:** 2027-01-01 · [Design](design.md) · [Implementation](implementation.md)

## Acceptance criteria
- [x] Each open room has a worksheet button; a certificate button turns on only when its room is finished. *(Playwright 2027-01-01 at 480x590 and 960x535: Block Corner finished, its certificate on, the others off)*
- [x] Every sheet fits the screen width on a phone and a tablet, with nothing cut off sideways. *(Playwright 2027-01-01: page scroll width equals its width on all four pages)*
- [x] The printed page holds only the sheet, not the game or the parents' corner. *(Chromium print to Letter PDF 2027-01-01, checked by eye)*
- [ ] A parent can print from a real phone or tablet. *(not proven: needs a real device and printer)*
