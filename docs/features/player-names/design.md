# Player names

**Status:** in progress · **Updated:** 2027-01-01 · [GDD](../../GDD.md) · [Implementation](implementation.md) · [Testing](testing.md)

Every child gets a fun, made-up name such as "Sunny Bunny 7", picked from pictures and read aloud
by the storyteller. Nobody types a real name, so the names can later go on a progress board or
report without breaking "parents trust it". This is step 1, on the device only; an online board is
a later step.

## Rules
1. **A name is a word, an animal and a number:** one of 10 words, each with a sticker picture, one of
   the 6 badge animals, and a number from 1 to 20 (numbers the game teaches). The name's animal is
   the child's badge. The lists are hand-checked; a pair that could tease ("Cupcake Piglet") is left out.
2. **Picking:** the picker shows 3 names, each as its pictures (sticker, then the animal's face) with
   the words under them. Tapping one reads it aloud and marks it; "New names" deals 3 more; "That's
   me!" keeps the marked one. The storyteller says "What a great name!" and the name.
3. **When it appears:** at the front of the game for a child with no name (first visit, or an older
   save), and before Play for a new profile. Once picked, the game never asks again.
4. **Who's playing?** With more than one child on the device, the game opens on a card per child;
   tapping a card plays as that child and the storyteller says "Hi there!" and the name. A "New
   player" card adds a child (up to 4); backing out of its picker removes that new child.
5. **Changing the name:** the pencil beside the player's card on the title screen, or "Pick a new
   name" in the [parents' corner](../parents-corner/design.md). Back keeps the old name. A new name
   keeps every star, sticker and coin. Tapping the player's card opens Who's playing.
6. **No two the same on one device:** offers leave out the word and animal pairs other children here
   already have.
7. **Grown-ups' nickname:** the parents' corner keeps an optional nickname, shown only there, to tell
   children apart. A typed name from an older version becomes that nickname.

## Numbers
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Words | 10 | | do kids pick by the sticker picture? |
| Animals | 6 | | |
| Number range | 1 to 20 | | |
| Names offered at once | 3 | | too many to choose from for a 4-year-old? |
| Possible names | 59 pairs x 20 numbers = 1,180 | names | enough for one device; an online board would need more words or a longer code |

## Open questions
- [ASSUMPTION] A name is unique only on its device. An online board needs the server to hand out, or
  check, names so two families never share one.
- [ASSUMPTION] A child can add a new player from Who's playing without a grown-up; removing one still
  needs the grown-up check.

## History
- 2027-01-01: designed and built (owner approved the on-device step first).
