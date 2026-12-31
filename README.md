# Thinking Fox

A cosy pixel art adventure that teaches adding to children aged 5 and up. Fip the fox explores jungle islands from above and mends the bridges with number logs, so three lost friends can come back to camp.

**Play:** https://thinkingfox.npsquared.online/

GitHub Pages publishes it from `main`. The `CNAME` file sets the address, and the `thinkingfox` DNS record lives in Cloudflare.

The whole game is one file, `index.html`, with the pictures, music and voice inside. You can also download it and open it in a browser.

## How it plays

- Every log is as long as its number. Pick the logs that add up to the width of the river, and they become the bridge.
- A wrong answer costs a heart and then shows a picture hint. With no hearts left, Fip goes back to the last checkpoint with full hearts.
- Questions get harder or easier to suit the child.
- Each level gives up to three stars.
- One hat hides in a wiggly bush on every level. Fip puts it on, and it joins the collection on the Hats page. More hats can be bought with berries.
- Before each new level, a short picture story shows how Ellie's friends try to stop her sneezes. The ending gives the first clue about where the tickle comes from.
- Bucky the beaver gives Fip a tool belt for finishing stop 5.
- A storyteller reads the story aloud. The speaker button reads out any question.

## Levels

The levels are stops on a jungle trail, and each one gets a check mark when it is finished.

| Stop | Level | Kind of thinking |
| --- | --- | --- |
| 1 | Learn the logs | Add two numbers |
| 2 | Fill the gap | Find the missing number |
| 3 | Share the logs | Use one pile for two rivers |
| 4 | Three together | Add three numbers |
| 5 | Ask the beaver | Break a number in two |
| 6 | Find the way | Plan a path |
| 7 | The big trip | Use it all |

For grown-ups: hold a locked stop for three seconds to open every level.

## Controls

| Keyboard | Touch | Action |
| --- | --- | --- |
| Arrows or WASD | Slide a finger, or tap a place | Walk |
| Space, Enter or E | Tap a log, an apple, a river or Fip, or use the paw button | Pick up, put down, give |
| R | Speaker button | Read the question aloud |
| P or Esc | Pause button | Pause |
| M | Sound button | Sound on or off |

Progress is saved in the browser on that device.

## Visitor counts

The public page counts visits with [GoatCounter](https://www.goatcounter.com) and [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/). Neither sets cookies, players never sign up, and nothing they do in the game is sent. Copies of the game opened anywhere else are not counted.

## Changing the game

Edit the files in `source/`, then run `python3 source/build.py` to rebuild `index.html`. Do not edit `index.html` by hand.

The spoken lines are recordings kept in `source/voices.json`. A new or changed line needs a new recording, or the game uses the device's own voice for it. The scripts in `source/voice/` list, record and pack the lines.

## Credits

- Voice: recorded with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache License 2.0).
- Pixel letters: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38 (SIL Open Font License 1.1, see `source/font/OFL.txt`).
- Rounded letters: [Baloo 2](https://fonts.google.com/specimen/Baloo+2), loaded from Google Fonts (SIL Open Font License 1.1).
