# Thinking Fox

A cosy pixel art math adventure for children in kindergarten to grade 2 (Ontario curriculum). Fip the fox and the class of Maple Hollow School fix a little school, room by room: build cube towers to count, share out snacks to take away, and solve the mystery of the marbles vanishing from the Counting Jar.

**Play:** https://thinkingfox.npsquared.online/

GitHub Pages publishes it from `main`. The `CNAME` file sets the address, and the `thinkingfox` DNS record lives in Cloudflare.

The whole game is one file, `index.html`, with the pictures, music and voice inside. You can also download it and open it in a browser. The first version, Jungle Islands (adding with number logs), is kept at `/jungle/`.

## How it plays

- Fip walks the hallway; each door is a room, and the next one to play glows. Block Corner (counting to 20), the Classroom (adding within 20 with number rods) and Snack Time (taking away within 20) are open, more rooms are coming.
- Each room has 7 lessons of 5 puzzles. A wrong answer costs a heart and then counts along with the child.
- Questions follow the child: the grade sets where a room starts, then right first answers make the numbers bigger and mistakes make them smaller.
- Rewards are school things: up to 3 gold stars per lesson, a sticker hidden in a wiggly bag, coins for hats in Fip's cubby, a trophy per room, Star of the Week and the Counting Jar.
- A storyteller (Bella) reads every line aloud. The speaker button reads out any question.
  The owner can switch storyteller on one device with `?storyteller=mix` (Heart and Bella mixed) or
  `?storyteller=sarah` after the address; `?storyteller=bella` switches back.

## For grown-ups

Tap **Grown-ups** on the title screen, hold the apple, then tap the number written in words. The parents' corner holds up to 4 children on one device, shows progress per room with ideas to try at home, sets a daily play-time limit and turns the music, voice and sound effects on or off. Nothing is sent anywhere; progress stays in this browser.

## Controls

| Keyboard | Touch | Action |
| --- | --- | --- |
| Arrows or WASD | Slide a finger, or tap a place | Walk |
| Space, Enter or E | Tap a bin, tower, bell, snack or tile | Use what Fip is next to |
| R | Speaker button | Read the question aloud |
| P or Esc | Pause button | Pause |
| M | Sound button | Sound on or off |

## Visitor counts

The public page counts visits with [GoatCounter](https://www.goatcounter.com) and [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/). Neither sets cookies, players never sign up, and nothing they do in the game is sent. Copies of the game opened anywhere else are not counted.

## Changing the game

Edit the files in `source/school/` (and the shared `source/*.js` kit, voice and music), then run `python3 source/build.py`. It rebuilds `index.html` and `jungle/index.html`. Do not edit them by hand.

The spoken lines are recordings. The school's are listed in `source/school/lines.py` and kept in `source/school/voices.json`; the jungle's in `source/voice/lines.py` and `source/voices.json`. A new or changed line needs a new recording, or the game uses the device's own voice for it.

## Credits

- Voice: recorded with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache License 2.0).
- Pixel letters: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38 (SIL Open Font License 1.1, see `source/font/OFL.txt`).
- Rounded letters: [Baloo 2](https://fonts.google.com/specimen/Baloo+2), loaded from Google Fonts (SIL Open Font License 1.1).
