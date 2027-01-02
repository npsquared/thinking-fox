# Thinking Fox — Game Design Document

**Version:** 0.9 · **Updated:** 2027-01-01 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

## Summary
Thinking Fox is a cosy top-down pixel-art school adventure where children from kindergarten to
grade 2 learn math by doing it with their hands. Fip the fox walks the halls of Maple Hollow
School, and every room is a puzzle that only the right math can fix: rebuild the toppled block
towers, fill the holes in the floor number line, put the right snacks back in the cups. The story
is a gentle mystery (who is taking the marbles from the Counting Jar?) that ends on the 100th day of
school. Parents get their own corner to see progress and set limits, with no sign-up.

| | |
|---|---|
| Genre and camera | Top-down exploration with math puzzles; one room per screen-sized map |
| Audience | Children 4 to 7 (Ontario kindergarten to grade 2), playing alone; their parents set up and check in |
| Platforms and input | Browser on phone (480x590 upright), tablet (960x535 landscape) and desktop; finger guiding on touch, arrow keys and space on keyboard |
| Session | One lesson takes 2 to 3 minutes; a room has 5 to 7 lessons; the whole story is about 3 hours |
| Engine | Plain JavaScript and canvas, built by `source/build.py` into one `index.html` (the school); the retired jungle version is kept at `jungle/index.html` |
| Scope | Small free release on GitHub Pages, grown room by room |
| References | Classroom manipulatives (linking cubes, ten frames, number rods, a floor number line); the real 100th-day-of-school celebration |

The story, cast and tone live in the story doc,
[The 100th Day Mystery](https://claude.ai/artifact/DvgmnQ6FpJtjgNqckEjE7h). What each room teaches,
mapped to Ontario's curriculum, lives in [math-map.md](math-map.md).

## Pillars
1. **The math is the play.** Each answer is built with objects kids use in class (cubes, rods,
   snacks, balls, coins). No quiz screen bolted onto a different game.
2. **A school kids recognise.** Rooms, helpers, rewards and jokes come from a real school day:
   gold stars, stickers, Snack Time, indoor shoes. Original characters only.
3. **Kind to small players.** Few words, big pictures, a cheerful storyteller voice that speaks
   every line, and a speaker button on every question. A wrong answer costs a heart, then shows a
   picture hint. No ticking timers.
4. **Finger first.** A finger guides Fip (a 5-year-old couldn't use a joystick). The question card
   stays compact and out of the middle of the room.
5. **Parents trust it.** No sign-up, no ads, no chat, no cookies. Progress stays on the device under
   the save key `foxmetic`, and only a grown-up can open the parents' corner.
6. **Top-down, never a platformer.** No jumping, block bumping or stomping. (The side-view first
   version was rejected as a copy of a famous platformer.)

## Core loop
```
walk into a room → meet a helper with a problem → build the answer with cubes, rods or snacks
→ gold stars, a sticker, coins → the room's clue → the next door opens
```
- **Seconds:** guide Fip, pick up and place objects ([number rods](features/number-rods/design.md),
  [Block Corner](features/block-corner/design.md), [Snack Time](features/snack-time/design.md)).
- **Minutes:** a lesson of 5 or 6 puzzles, ending in up to 3 gold stars ([rewards](features/rewards/design.md)).
- **Session and between sessions:** the [school map](features/school-map/design.md) shows what's done
  and what's next; the [parents' corner](features/parents-corner/design.md) shows progress and limits
  play time. Difficulty adapts inside each room.

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Number rods | in progress | MVP | Join rods as long as their number to fill gaps; today's number logs in a school look | [design](features/number-rods/design.md) |
| School map | in progress | MVP | One hallway with a door for each room; locked doors, stars and trophies on show | [design](features/school-map/design.md) |
| Block Corner | in progress | MVP | Counting to 20 with linking cubes and ten frames | [design](features/block-corner/design.md) |
| Snack Time | in progress | MVP | Taking away within 20 with snacks | [design](features/snack-time/design.md) |
| Parents' corner | in progress | MVP | Grown-up check, child profiles, progress per skill, play-time limit, sound | [design](features/parents-corner/design.md) |
| Rewards | in progress | MVP | Gold stars, stickers, coins, trophies, dress-up; nothing to buy with real money | [design](features/rewards/design.md) |
| Story pages | in progress | MVP | Prologue, a chapter per room and the 100th day finale, all voiced; the prologue and the Block Corner, Classroom and Snack Time chapters are in; characters speak in their own voices | — |
| Classroom | in progress | MVP | Adding within 20 with number rods on the floor number line, seven lessons | [design](features/classroom/design.md) |
| Printables | in progress | MVP | A worksheet per room with numbers for the child's grade, and a certificate per finished room, printed from the parents' corner | [design](features/printables/design.md) |
| Player names | in progress | MVP | Made-up names like "Sunny Bunny 7", picked by picture and read aloud; Who's playing? on opening | [design](features/player-names/design.md) |
| Gym | idea | later | Tens and ones and skip counting with bins of ten balls | — |
| School Store | idea | later | Pay with Canadian coins for party supplies and collectibles | — |
| Art Room | idea | later | Grade 2 bonus: equal groups and fair sharing | — |
| Library | idea | later | Reading, with its own mystery | — |

## Milestones
1. **M1, test slice "the first week":** school map (Block Corner and Snack Time open, other doors
   "coming soon"), Block Corner, Snack Time, parents' corner, rewards for those rooms, prologue and
   their chapters. Played from a preview link; the live jungle game stays as it is. · done when: a
   5-year-old finishes a Block Corner lesson on a tablet with no adult help, and a parent finds that
   lesson in the parents' corner.
2. **M2, the school opens:** Classroom (adding), story pages for the first four chapters, printables.
   (The school already replaced Jungle Islands on the live site at the end of M1, D-014.) · done when: a saved jungle player opens the school with
   their coins and hats still there.
3. **M3, the 100th day:** Gym, School Store, Art Room and the finale. · done when: the story plays
   from the first day to Twinkle's letter.

## Direction
- **Art:** cosy 16-bit pixel art drawn in code, warm classroom colours, chunky readable objects. Every
  number object shows its count at a glance (cubes in fives, rods with segments).
- **Audio:** the calm, playful score (felt piano, glockenspiel, soft clarinet) in the hallway, menus, story and between
  lessons; during a lesson the music fades out for the quiet sound of a real classroom (CC0 recordings: children at play, a class at work, a lunchroom, a hand bell), well under the music (D-023); a cheerful woman's
  storyteller voice (Bella, recorded at her natural pitch, each sentence whole), gentle sound effects; a wrong answer sounds soft, never a buzzer.
- **Feel:** a right answer gets a cheer, a sparkle and the helper's thanks; a wrong one a kind
  "Let's look again" and a picture hint.
- **Accessibility:** every line is spoken, reduced motion is respected, nothing depends on colour alone.

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-22 | Top-down view, no jumping | side-view platformer | the first version was rejected as a copy of a famous platformer | all |
| D-002 | 2026-12-23 | Cosy 16-bit pixel art | bright cartoon; simple 8-bit; handheld green | owner picked it from three samples | all art |
| D-003 | 2026-12-24 | A finger guides Fip on touch | on-screen joystick | a 5-year-old on an iPad couldn't use the joystick | all rooms |
| D-004 | 2026-12-23 | No sign-up; save only in the browser under `foxmetic` | accounts; renaming the key | kids' privacy; renaming would wipe progress | [parents' corner](features/parents-corner/design.md) |
| D-005 | 2026-12-31 | Math first, reading later | both at once | owner's call: one subject done well first | feature index |
| D-006 | 2026-12-31 | A school setting replaces the jungle; rewards and collectibles are school things | keep Jungle Islands | owner wants it relatable to a student's day | all |
| D-007 | 2026-12-31 | Follow Ontario kindergarten, grade 1 and grade 2 | US Common Core | owner's call | [math map](math-map.md) |
| D-008 | 2026-12-31 | One school building: a hallway with a room per skill | one classroom with areas; a long trail | owner's call | [school map](features/school-map/design.md) |
| D-009 | 2026-12-31 | Parents' corner plus printables | parents' corner only; nothing | owner's call | [parents' corner](features/parents-corner/design.md) |
| D-010 | 2026-12-31 | New story: the 100th Day Mystery, an animal class with a kind teacher | keep the Dandy story | owner asked for a new big story with magic, mystery and friendship | story pages |
| D-011 | 2026-12-31 | Retire the jungle levels when the school opens (M2) | keep them as a field trip | owner's call | Classroom |
| D-012 | 2026-12-31 | First test: Block Corner, Snack Time, school map and parents' corner together | one of them alone | owner's call | M1 |
| D-013 | 2026-12-31 | The school is its own page, `school/index.html`, sharing the pixel kit, voice player and music with the jungle game; its voice lines live in `source/school/voices.json` | rebuild the jungle page in place | the jungle game stays live and unchanged while the school is tested | M1, M2 |
| D-014 | 2026-12-31 | The school replaces the jungle game on the live site now, at the end of M1; Jungle Islands stays reachable at `/jungle/` | wait for M2 and the Classroom | owner's call after the M1 preview | D-011, M2 |
| D-015 | 2027-01-01 | The teacher is Miss Toulouse (was Ms. Marigold) | keep the first name | owner's call; the storyteller read "Ms." as "M S" | story pages |
| D-016 | 2027-01-01 | The classmates are drawn as kids of Fip's size, standing on two feet in school clothes; Ellie is only a little taller | the jungle friends scaled up | owner: they looked like Fip's pets, and Ellie was huge | all scenes |
| D-017 | 2027-01-01 | Storyteller Bella is built in; the Heart and Bella mix and Sarah are kept as options only the owner switches, with `?storyteller=mix` or `?storyteller=sarah` (`bella` switches back), remembered on that device; the other two are separate files, `voices/mix.json` and `voices/sarah.json`, fetched only when chosen | all three inside the page | owner ranked Bella, the mix, then Sarah; three voices inside would triple the page size | voice |
| D-018 | 2027-01-01 | Characters speak their own lines in voices of their own (Miss Toulouse bf_emma, Mr. Bucky bm_george, Percy am_puck, Mags af_jessica, Hazel bf_isabella, Tilly af_nicole, Dot bf_lily, Fip af_nova); the storyteller narrates the rest. A story line starting `@name` is that character's; their recordings are built into the page whichever storyteller is chosen | the storyteller reads everything | owner asked for different voices for Miss Toulouse and every other character who speaks | story pages, voice |
| D-019 | 2027-01-01 | Each child gets a made-up name (a word, a badge animal, a number to 20) from hand-checked lists, picked by picture; on the device only for now, an online progress board later | typed names; an online board now | owner wants names for a progress board and report; made-up names keep children's privacy; a board needs a server | [player names](features/player-names/design.md), [parents' corner](features/parents-corner/design.md) |
| D-020 | 2027-01-01 | Every question is checked against the last three of its lesson, so no number the child sees or answers repeats round after round; in Snack Time a bouncing arrow shows what to tap (at once the first time, then after 6 s of waiting) and the answer numbers glow and stay in view | only stopping the same question twice in a row | a 5-year-old's playtest: 10 came four times in a row, and taking away was not clear | [Snack Time](features/snack-time/design.md), all lessons |

| D-021 | 2027-01-02 | In a lesson the music fades out for soft classroom sounds, about 10 dB quieter than the hallway music and dipping under the storyteller; a "Classroom sounds" switch in the parents' corner | music in lessons; silence | owner: less sensory load on kids while they play | all rooms, [parents' corner](features/parents-corner/design.md) |
| D-022 | 2027-01-02 | The made-in-code classroom sounds are off; a lesson plays the soft band at half loudness; real recorded classroom sounds (free licence) will replace it after the owner hears samples | keep the code-made chatter | owner: it sounded scary, like a horror film, and not realistic | all rooms |
| D-023 | 2027-01-02 | Lessons play real classroom recordings (CC0, Freesound) in place of music: one softened loop per room plus a hand bell, about 11 to 13 dB under the hallway music | code-made sounds; soft music | owner asked for realistic classroom sounds after the code-made ones sounded scary | all rooms, [parents' corner](features/parents-corner/design.md) |
## Open questions
- **Assumptions to confirm:** every name in the story doc; the reward numbers in
  [rewards](features/rewards/design.md); the grown-up check in [parents' corner](features/parents-corner/design.md);
  ages 4 to 7 for "kindergarten to grade 2" (Ontario kindergarten starts at 4).
- **Risks:** one file may get too big once the new story's voice lines are in (Bella's whole-sentence
  recordings are about 8 MB at 32k); we'll measure load time on a phone in M1. Kindergarten children may not grasp
  "Done" after counting; we'll watch for it in the first playtest.

## Change log
**0.13 (2027-01-02):** real recorded classroom sounds in lessons (D-023).
**0.12 (2027-01-02):** code-made classroom sounds taken off (D-022); soft, quieter music in lessons meanwhile.
**0.11 (2027-01-02):** quiet classroom sounds replace the music during lessons (D-021).
**0.10 (2027-01-01):** after a 5-year-old's playtest on an iPad: more varied numbers (D-020), Fill the frame's cards no longer fall off the bottom of the screen, and Snack Time shows what to tap.
**0.9 (2027-01-01):** player names: a made-up name for each child, the name picker and Who's playing; D-019.
**0.8 (2027-01-01):** printables in the parents' corner: a worksheet per room and a certificate per finished room.
**0.7 (2027-01-01):** the Classroom chapter (holes in the number line, Mr. Bucky's rods, the glowing marble, Percy blames Mags); Percy's blame moves from Block Corner's end to the Classroom's; D-018 character voices.

**0.6 (2027-01-01):** M2 begins: the Classroom (adding with number rods) is built and opens after Block Corner.

**0.5 (2027-01-01):** Bella inside the page at 32k to cut the page from 12 MB to 8 MB (owner's test); more praise for right answers.

**0.4 (2027-01-01):** D-015 to D-017 after the owner's first play: teacher renamed, classmates resized, new storyteller.

**0.3 (2026-12-31):** the school is the main page; D-014 added.

**0.2 (2026-12-31):** M1 built on a preview page: school map, Block Corner, Snack Time, parents'
corner, rewards and the first story pages are in progress; D-013 added; feature notes updated where
the build differs (cubes by tapping, answers on the number line, grown-ups button on the title).

**0.1 (2026-12-31):** first GDD, for the school version. D-001 to D-004 recorded from earlier choices,
D-005 to D-012 from the owner's answers today; M1 to M3 planned.
