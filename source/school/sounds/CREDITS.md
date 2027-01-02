# Classroom sounds

Real recordings from [Freesound](https://freesound.org), every one under **Creative Commons 0** (public domain, no credit
required). We credit them anyway, with thanks. Licences checked on each sound's page on 2027-01-02.

| Used for | Sound | By |
|---|---|---|
| Block Corner | [Group of children talking, murmur](https://freesound.org/s/188210/) | SpliceSound |
| Block Corner | [6 - toys, lego](https://freesound.org/s/422157/) | 14G_Panska_Niklova_Michaela |
| Block Corner | [19 - toys, children talking](https://freesound.org/s/422146/) | 14G_Panska_Niklova_Michaela |
| Classroom | [Class room ambient - 1](https://freesound.org/s/506446/) | Dr. Macak |
| Snack Time | [crowd int elementary school or kindergarten children french enfants quebecois lunch time kitchen fridge hum](https://freesound.org/s/449967/) | kyles |
| Snack Time | [Cafe, cafeteria, people, children, porcelain, china, tableware, dishes, customers](https://freesound.org/s/324668/) | kentspublicdomain |
| Lesson bell | [handbell](https://freesound.org/s/352242/) | dikt |

## Making the loops

`fetch.py` downloads the recordings (as FLAC) from the Freesound LAION-640k mirror on Hugging Face:
`python3 fetch.py SRC_DIR data/FILE.parquet:ROW ...`. `make.py SRC_DIR OUT_DIR` mixes, softens (90 Hz to 6.5 kHz,
gentle compression, peaks held within 12 dB of the room's level), loops them without a seam and writes 32 kbps mono MP3s.
Those go into `../roomsounds.json` (base64), which `build.py` puts inside the page.
