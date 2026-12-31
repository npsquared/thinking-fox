"""Every line the storyteller says at Maple Hollow School. Keys must match the text the game passes to say().
Record: python3 lines.py record CLIPS SHARD SHARDS (in a folder with m/model.onnx and m/voices.npz); pack: python3 lines.py pack CLIPS"""
import os, re, sys, types, runpy, json, base64, zlib
here = os.path.dirname(os.path.abspath(__file__))
src = lambda n: open(os.path.join(here, n), encoding='utf-8').read()

def lines():
    out = []; add = lambda *a: out.extend(a)
    for q, text in re.findall(r"text: (['\"])(.*?)\1 }", src('story.js')): add(*text.split('|'))
    for name, about in re.findall(r"name: '([^']*)', about: '([^']*)'", src('lessons.js')): add(name + '.', about + '.')
    N = range(0, 21)
    for i in N:
        add(f'{i}', f'{i}!', f'Build a tower of {i}.', f'Build {i}.', f'This tower has {i}.', f'Make it {i}.', f'This plate needs {i}.', f'There were {i}.', f'Ellie ate {i}.',
            f'Now there are {i}.', f'You are on {i}.', f'Hop back {i}.', f'plus {i}', f'makes {i}!', f'So {i}', f'take away {i}', f'and {i}.', f'{i} is more.', f'This tower needs {i}.', f'Make both towers {i}.')
    add('Ring the bell when you are done.', 'Here is a tower of 10.', 'How many dots did you see?', 'Build that many.', 'Tap the card to look again.', 'Look quickly!', 'Count on!',
        'Which tower has more?', 'Tap it!', 'Make them the same!', 'Add cubes to the small tower.', 'How many more make 10?', 'Tap the right card.', 'Give the extras to Percy!',
        'How many are left?', 'Hop to the answer!', 'How many were eaten?', 'Where do you land?', 'makes what?')
    add('Yes!', 'Great counting!', 'Super!', "That's right!", 'You did it!', 'Count both towers!', 'Too many! Count them!', 'Too few! Count them!', 'Not the same yet! Count them!',
        'Count the empty spots!', 'Count each hop!', 'Count what is left!', "Let's put some cubes on first!", 'Tap where you want Fip to go!')
    add("Let's go to Block Corner!", "Let's go to Snack Time!", 'You fixed every room!', 'You found a sticker!', 'It goes in your sticker book.', 'You are the Star of the Week!',
        'Finish a room to be the Star of the Week!', 'Hi there!', 'Finish Block Corner first!', 'Finish the one before first!', 'Block Corner.', 'Snack Time.', 'Pick a lesson!',
        *[f'{r} opens soon!' for r in ('The Classroom', 'The Gym', 'The School Store', 'The Art Room', 'The Library')])
    add('Super star!', 'Great work!', 'One gold star!', 'Two gold stars!', 'Three gold stars!', 'You won the Counting Champ trophy!', 'You won the Snack Fixer trophy!')
    add('Your cubby!', 'Pick something to wear.', *[f'You need {c} coins.' for c in map(int, re.findall(r"cost: (\d+)", src('menus.js')))], 'Finish lessons to get more!', 'It is yours!')
    add('You have 1 sticker!', *[f'You have {n} stickers!' for n in range(2, 15)], 'Find stickers in wiggly bags!', 'You have 1 trophy!', 'You have 2 trophies!', 'Finish a room to win a trophy!',
        'The Counting Jar has 1 marble.', *[f'The Counting Jar has {n} marbles.' for n in range(0, 15) if n != 1], 'Ding, ding! Tidy-up time.', 'See you next time!')
    return [x for x in dict.fromkeys(out) if x]

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'record':  # reuse the game's recorder with this list
        sys.modules['lines'] = types.SimpleNamespace(lines=lines); sys.argv = ['record.py', *sys.argv[2:]]
        path = os.path.join(here, '..', 'voice', 'record.py'); code = open(path).read()
        words = "ONES = [say(i) for i in range(201)]\n"  # prices and the jar go past twenty
        say = "def say(n):\n    o = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); t = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()\n    if n < 20: return o[n]\n    if n < 100: return t[n // 10 - 2] + ('-' + o[n % 10] if n % 10 else '')\n    return o[n // 100] + ' hundred' + (' and ' + say(n % 100) if n % 100 else '')\n"
        code = re.sub(r"^ONES = .*$", lambda m: say + words, code, flags=re.M)
        exec(compile(code, path, 'exec'), {'__name__': '__main__', '__file__': path})
    elif cmd == 'pack':
        read = lambda t: open(f'{sys.argv[2]}/{zlib.crc32(t.encode()):08x}.mp3', 'rb').read()
        json.dump({t: base64.b64encode(read(t)).decode() for t in lines()}, open(os.path.join(here, 'voices.json'), 'w'), separators=(',', ':'))
    else: l = lines(); print(len(l))
