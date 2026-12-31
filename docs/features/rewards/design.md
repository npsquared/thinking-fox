# Rewards

**Status:** in progress · **Updated:** 2026-12-31 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

Everything a child earns is something from school: gold stars on the lesson, stickers hidden in
the rooms, coins in a piggy bank, trophies on the hallway shelf, and backpacks and picture-day
outfits for Fip. Nothing costs real money, and there are no streaks, daily log-ins or surprise
boxes. Serves "a school kids recognise" and "parents trust it".

## Rules
1. **Gold stars:** 1 to 3 per lesson, stamped on its card. 3 if every puzzle (or all but one, in a
   lesson of 5 or more) was right first time, 2 if at least half, otherwise 1. This is today's rule.
2. **Stickers:** one hidden in each lesson, in a wiggly backpack (Block Corner) or lunch box (Snack
   Time); walking up to it finds it. Found stickers fill the sticker book on the hallway bench.
3. **Coins:** each puzzle pays coins into Fip's piggy bank. Before the School Store opens they buy
   dress-up items from Fip's cubby; once it opens, paying uses real Canadian coin pictures.
4. **Dress-up:** hats and outfits from Fip's cubby (11 in M1; backpacks and picture-day outfits come
   later). Everything owned in the jungle version carries over, and so do the jungle berries, as
   coins.
5. **Trophies:** one per room finished (Counting Champ, Snack Fixer, Number Line Ace...), on the
   hallway shelf.
6. **Star of the Week:** finishing a room puts Fip's picture on the hallway board with that room's
   trophy, and the class cheers.
7. **Counting Jar:** one marble per lesson finished; the story fills it to 100 in the finale.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Coins per puzzle | 5 if right first time, otherwise 3 | coins | today's berry rule, in `solve()` in `source/play.js` |
| Stickers | 1 per lesson | stickers | do kids look for them? |
| Dress-up prices | 20 to 200 | coins | as today's hats |

## History
- 2026-12-31: designed.
- 2026-12-31: M1 built: stars, stickers, coins, cubby, trophies, Star of the Week and the jar.
