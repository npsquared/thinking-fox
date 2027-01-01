"""Every line the storyteller says at Maple Hollow School. Keys must match the text the game passes to say().
A story page, or any text made of sentences split by |, is recorded whole, so it reads naturally.
Record: python3 lines.py record bella|mix|sarah CLIPS SHARD SHARDS (in a folder with m/model.onnx and m/voices.npz)
Pack: python3 lines.py pack CLIPS [voices.json | ../../voices/mix.json | ../../voices/sarah.json]  (Bella is built into the page; the others sit beside it)"""
import os, re, sys, json, base64, zlib, subprocess
here = os.path.dirname(os.path.abspath(__file__))
src = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
# The storytellers (Kokoro v1.0, Apache 2.0, natural pitch). Bella is built into the game; the others load when chosen.
STORYTELLERS = {'bella': (['af_bella'], 1.0), 'mix': (['af_heart', 'af_bella'], 1.0), 'sarah': (['af_sarah'], .95)}
# The characters who speak in the story, each in a voice of their own (a line starting "@toulouse " is Miss Toulouse)
CAST = {'toulouse': ('bf_emma', .95), 'bucky': ('bm_george', .95), 'percy': ('am_puck', 1.05), 'tilly': ('af_nicole', .95), 'dot': ('bf_lily', 1.05),
        'mags': ('af_jessica', 1.0), 'ellie': ('af_kore', .95), 'hazel': ('bf_isabella', 1.0), 'fip': ('af_nova', 1.0)}
KBPS = os.environ.get('KBPS', '32k')  # Bella inside the page is 32k to keep it small; mix and sarah were recorded at 48k

def lines():
    out = []; add = lambda *a: out.extend(a)
    for q, text in re.findall(r"text: (['\"])(.*?)\1 }", src('story.js')):  # a page is one recording, or, where characters speak, the storyteller's parts and each character's line
        if '@' not in text: add(text.replace('|', ' ')); continue
        groups = []
        for part in text.split('|'):
            if not part.startswith('@') and groups and not groups[-1].startswith('@'): groups[-1] += ' ' + part
            else: groups.append(part)
        add(*groups)
    for name, about in re.findall(r"name: '([^']*)', about: '([^']*)'", src('lessons.js')): add(name + '.', about + '.')
    N = range(0, 21)
    for i in N:
        add(f'{i}', f'{i}!', f'Build a tower of {i}.', f'Build {i}.', f'This tower has {i}.', f'Make it {i}.', f'This plate needs {i}.', f'There were {i}.', f'Ellie ate {i}.',
            f'Now there are {i}.', f'You are on {i}.', f'Hop back {i}.', f'{i} and {i}.', f'{i} is more.', f'{i} plus {10 - i} makes 10!' if i <= 10 else '', f'This tower needs {i}.', f'Make both towers {i}.')
    add('Ring the bell when you are done.', 'Here is a tower of 10.', 'How many dots did you see?', 'Build that many.', 'Tap the card to look again.', 'Look quickly!', 'Count on!',
        'Which tower has more?', 'Tap it!', 'Make them the same!', 'Add cubes to the small tower.', 'How many more make 10?', 'Tap the right card.', 'Give the extras to Percy!',
        'How many are left?', 'Hop to the answer!', 'How many were eaten?', 'Where do you land?',
        'Tap the answer on the floor!', 'Tap the number where you land!', 'Tap a snack to give it to Percy.')
    for c in range(2, 21):
        for a in range(1, c): add(f'{a} plus {c - a} makes {c}!', f'So {c} take away {a} makes what?')
    add('Yes!', 'Great counting!', 'Super!', "That's right!", 'You did it!', 'Well done!', 'Good job!', 'That is correct!', 'Count both towers!', 'Too many! Count them!', 'Too few! Count them!', 'Not the same yet! Count them!',
        'Count the empty spots!', 'Count each hop!', 'Count what is left!', "Let's put some cubes on first!", 'Tap where you want Fip to go!')
    add("Let's go to Block Corner!", "Let's go to Snack Time!", 'You fixed every room!', 'You found a sticker!', 'It goes in your sticker book.', 'You are the Star of the Week!',
        'Finish a room to be the Star of the Week!', 'Hi there!', 'Finish Block Corner first!', 'Finish the one before first!', 'Block Corner.', 'Snack Time.', 'Pick a lesson!',
        *[f'{r} opens soon!' for r in ('The Classroom', 'The Gym', 'The School Store', 'The Art Room', 'The Library')])
    add('Super star!', 'Great work!', 'One gold star!', 'Two gold stars!', 'Three gold stars!', 'You won the Counting Champ trophy!', 'You won the Snack Fixer trophy!')
    add('Your cubby!', 'Pick something to wear.', *[f'You need {c} coins.' for c in map(int, re.findall(r"cost: (\d+)", src('menus.js')))], 'Finish lessons to get more!', 'It is yours!')
    add('You have 1 sticker!', *[f'You have {n} stickers!' for n in range(2, 15)], 'Find stickers in wiggly bags!', 'You have 1 trophy!', 'You have 2 trophies!', 'Finish a room to win a trophy!',
        'The Counting Jar has 1 marble.', *[f'The Counting Jar has {n} marbles.' for n in range(0, 15) if n != 1], 'Ding, ding! Tidy-up time.', 'See you next time!')
    # the Classroom's number rods
    add('Which rod fills it?', 'Lay the rods, then hop to where they end!', 'Add all three rods!', 'Which rod fills the rest?', 'Where do the rods end?', 'Lay the rods first!', 'Count along the rods!',
        'Too long! Try another rod.', 'Too long! Try a shorter rod.', 'Too short! Try a longer rod.', "Let's go to the Classroom!", 'The Classroom.', 'Finish the Classroom first!', 'You won the Rod Master trophy!', 'You have 3 trophies!')
    for c in range(1, 11): add(f'This hole is {c} long.', f'The {c} rod is in.', f'Fill it with rods that make {c}!')
    for a in range(1, 11):
        for b in range(1, 11): add(f'What is {a} plus {b}?')
    add(*[f'You have {n} stickers!' for n in range(15, 22)], *[f'The Counting Jar has {n} marbles.' for n in range(15, 22)])
    # names: every word and animal pair from names.js (the number after it is its own clip), and the picker's lines
    names = src('names.js'); grab = lambda v: re.findall(r"(\w+): (?:\['(\w+)'|'(\w+)')", re.search(v + r' = \{(.*?)\};', names)[1])
    skip = re.findall(r"'(\w+ \w+)'", re.search(r'NAME_SKIP = \[(.*?)\]', names)[1])
    add(*[f'{w} {b}' for a, w, _ in grab('NAME_WORDS') for k, _, b in grab('NAME_ANIMALS') if f'{a} {k}' not in skip])
    add('Pick a name you like! Tap a picture to hear it.', 'Here are new names!', 'Tap a name first!', 'What a great name!', "Who's playing? Tap your picture.", 'New player!')
    return [x for x in dict.fromkeys(out) if x]

WORDS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def number(n):
    n = int(n); T = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
    if n < 20: return WORDS[n]
    if n < 100: return T[n // 10 - 2] + ('-' + WORDS[n % 10] if n % 10 else '')
    return WORDS[n // 100] + ' hundred' + (' and ' + number(n % 100) if n % 100 else '')
def spoken(t):
    t = re.sub(r'\d+', lambda m: number(m[0]), t)
    return t[0].upper() + t[1:] + ('' if t[-1] in '.!?' else '.')
def soft(x):  # keep the natural breath at each end, then fade gently
    e = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, 'same')); on = np.where(e > .004)[0]
    x = x[max(0, on[0] - 720):min(len(x), on[-1] + 4800)].copy(); x[:240] *= np.linspace(0, 1, 240); x[-2400:] *= np.linspace(1, 0, 2400) ** 2; return x
def record(who, out, i, n):
    global np; import numpy as np, onnxruntime as rt; from kokoro_onnx import Kokoro
    o = rt.SessionOptions(); o.intra_op_num_threads = 1
    k = Kokoro.from_session(rt.InferenceSession('m/model.onnx', o, providers=['CPUExecutionProvider']), 'm/voices.npz'); os.makedirs(out, exist_ok=True)
    names, speed = STORYTELLERS[who]; voices = np.load('m/voices.npz'); voice = sum(voices[n] for n in names).astype(np.float32) / len(names) if len(names) > 1 else names[0]
    for t in lines()[i::n]:
        f = f'{out}/{zlib.crc32(t.encode()):08x}.mp3'
        if os.path.exists(f): continue
        words, v, sp = t, voice, speed
        if t.startswith('@'):  # a character's line: the same voice whichever storyteller is chosen, so only the built-in pack has it
            if who != 'bella': continue
            name, words = t[1:].split(' ', 1); v, sp = CAST[name]; v = voices[v]
        x = soft(np.squeeze(k.create(spoken(words), voice=v, speed=sp, lang='en-us')[0])); x = np.clip(x * (.16 / np.sqrt((x[np.abs(x) > .02] ** 2).mean())), -.98, .98)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', KBPS, f], input=x.astype(np.float32).tobytes(), check=True)

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'record': record(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]))
    elif cmd == 'pack':
        read = lambda t: open(f'{sys.argv[2]}/{zlib.crc32(t.encode()):08x}.mp3', 'rb').read()
        own = len(sys.argv) <= 3 or sys.argv[3] == 'voices.json'  # the other storytellers' packs leave out the characters' lines
        json.dump({t: base64.b64encode(read(t)).decode() for t in lines() if own or not t.startswith('@')}, open(os.path.join(here, sys.argv[3] if len(sys.argv) > 3 else 'voices.json'), 'w'), separators=(',', ':'))
    else: l = lines(); print(len(l), sum(map(len, l)))
