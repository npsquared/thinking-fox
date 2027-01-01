# Player names: implementation

**Updated:** 2027-01-01 · [Design](design.md) · [Testing](testing.md)

## Approach
`source/school/names.js` holds the word lists (`NAME_WORDS`, word to its label and sticker;
`NAME_ANIMALS`; `NAME_SKIP`), `freshNames(n, child)`, the picker (`pickName(then, back)`), Who's
playing (`whoPlays(back)`), the title's player card (`meCard`) and `firstScreen`, which main.js calls
on load instead of `goTitle`. Both screens share one overlay, `#names`, in mode `names`.

## Save data
- Each child gains `user: { a, b, n }` (word key, animal key, number); `badge` is set to `b` when a
  name is picked. `name` stays, now the grown-ups' nickname. Same save key, `foxmetic`.
- A `user` that no longer fits the lists is cleared on load, so that child picks again.

## Voice
- `source/school/lines.py` reads the two lists from names.js and records each pair whole ("Sunny
  Bunny"); the number plays as its own clip, so a name is said as `"Sunny Bunny|7"`. Six more lines
  for the picker. 65 new clips in each storyteller.

## Wiring
- `play()` opens the picker first when the child has no name. The parents' corner `rename` and `add`
  actions open the picker and come back to the corner.
- Pictures: `nameArt` draws the word's sticker (`stickerArt`) and the animal's `badgeCanvas` on a
  60x34 canvas.
