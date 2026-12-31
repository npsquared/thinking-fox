# Snack Time

**Status:** in progress · **Updated:** 2026-12-31 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

The lunchroom room, for grade 1: taking away within 20. Hazel the hedgehog's snack cups have the
wrong amounts, and only the round snacks keep disappearing. Fip fixes each cup by taking snacks
away (hungry Percy happily eats the extras) and works out what's left and what was eaten. Serves
"the math is the play" and "a school kids recognise".

## Rules
1. Each puzzle is a snack tray or box with a number of snacks, a cup or plate with a number card,
   and a question card docked beside the status box.
2. **Take away to fit:** tapping the tray gives one snack to Percy, who munches it; tapping Percy
   takes one back. The child taps the bell when the tray matches the card.
3. **How many left?** Ellie eats some grapes while the child watches ("There were 7. Ellie ate 3");
   Fip answers by hopping to that number on the floor number line, 0 to 20.
4. **Missing part:** "There were 9. Now there are 5. How many were eaten?"; the tray shows crumbs
   where the eaten ones were. Answered on the number line.
5. **Hop back:** the lunchroom floor tiles are a number line; Fip starts on the bigger number and
   hops back, and the voice counts each tile she passes.
6. Right: a cheer and sparkles. Wrong: one heart is lost, then the hint crosses out the eaten
   snacks one by one while the voice counts what's left.
7. Lesson 5 uses cookies, 11 to 20 of them, laid out in rows of 10.

## Lessons
| # | Name | Task | Numbers |
|---|---|---|---|
| 1 | Too many crackers | Take away to fit | within 10 |
| 2 | Who ate the grapes? | How many left | within 10 |
| 3 | The missing part | How many were eaten | within 10 |
| 4 | Hop back | Number-line hops on the floor | within 20 |
| 5 | Ten in a carton | Taking away from teen numbers | within 20 |
| 6 | Fix the facts | 3 + 5 = 8, so 8 − 3 = 5: fill the matching cups | within 20 |
| 7 | The short cups | Mixed, ending with the clue that clears Mags | within 20 |

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Puzzles per lesson | 5 [ASSUMPTION] | puzzles | |
| Answers | any tile of the number line, 0 to 20 | | is walking to a far tile tiring on a phone? |
| Start of the range | within 5, then 10, then 20 | | adapts like today's skill ladder |

## Edge cases
- Taking too many: the child taps Percy to take one back.
- An answer of 0 is allowed from lesson 3 ("all gone!").

## Open questions
- [ASSUMPTION] The order: Snack Time is chapter 3 in the story, after the Classroom. In the M1 test
  it opens straight after Block Corner.

## History
- 2026-12-31: designed.
- 2026-12-31: M1 built. Plates with 3 choices became the floor number line, so every answer is
  walked to.
