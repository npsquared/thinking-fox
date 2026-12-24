"""Every line the storyteller can say. Keys must match the text the game passes to say()."""
import json, os, re, subprocess
here = os.path.dirname(os.path.abspath(__file__))
src = lambda n: open(os.path.join(here, '..', n)).read()

def lines():
    out = []
    add = lambda *a: out.extend(a)
    for text in re.findall(r"text: '([^']*)'", src('tale.js') + src('chapters.js')): add(*text.split('|'))
    for name, about, story in re.findall(r"name: '([^']*)', about: '([^']*)', story: \"([^\"]*)\"", src('levels.js')):
        add(name + '.', about + ('' if about[-1] in '!.' else '.'), story)
    n = range(1, 21)
    add(*[f'What is {a} plus {b}?' for a in n for b in n if a + b <= 20])
    for i in n:
        add(f'{i}', f'plus {i}', f'plus {i}?', f'makes {i}!', f'makes {i}?', f'What is {i}', f'{i} plus what', f'Cut it into {i}', f'and {i}?',
            f"Ellie has {i} apple{'s' if i > 1 else ''}.", f'She wants {i}.', f'You have {i}.', f'This river is {i} steps wide.')
    add(*[f'First finish stop {i}.' for i in range(1, 8)], 'You got 1 star!', 'You got 2 stars!', 'You got 3 stars!')
    add(*[f'You found {p}!' for p in ('Tilly', 'Percy', 'Dot')], "That's everyone! Back to camp we go!", 'Hooray! All our friends are safe!')
    add('Go left or right to move the cut.', 'How many more does she need?', 'Bring Ellie that many apples.', 'Find the log that fits.', 'Find the log that fits the river.',
        'There are two ways to go, but only enough logs for one.', 'Use the same pile of logs for both rivers.', 'Bucky can cut a log in two.', 'Put logs together to make it.', 'You found the way!')
    task = src('play.js')[src('play.js').index('function taskText'):src('play.js').index('const nextTask')]
    add(*[t for t in re.findall(r"'([A-Z][^']*[!?])'", task)], 'Too few! Count them!', 'Too many! Count them!', 'Too long! Count!', 'Too short! Count!')
    add(*[f'You found the {name.lower()}!' for name in re.findall(r"name: '([^']*)', level:", src('wear.js'))], *[f'Find it on stop {i}.' for i in range(1, 8)])
    add('Touch Fip, and slide your finger to walk!', 'Look for the wiggly bush!', 'A hat is still hiding there.', 'Something is wiggling in that bush!')
    add('Bucky has a present for you!', 'You got a tool belt!', 'The Frosty Hills.', 'Coming soon!')
    add('Not yet!', 'All empty!', 'You took the berries.', 'Everyone is home!', 'Now get 3 stars on every stop.', 'The camp.', 'Finish every stop to get here.')
    return list(dict.fromkeys(out))

if __name__ == '__main__':
    l = lines(); print(len(l), sum(map(len, l))); print([x for x in l if not re.search(r'\d', x)])
