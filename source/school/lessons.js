// ---------- the lessons in each room. Numbers start where the child's grade says, then follow how they do ----------
// steps: the number range for each skill step. A right first answer moves one step up, a mistake one step down.
const LESSONS = {
  corner: [
    { id: 'c1', name: 'Count the cubes', about: 'Build the tower the card shows', kinds: ['build'], steps: [[1, 3], [2, 5], [3, 7], [4, 9]] },
    { id: 'c2', name: 'Quick look', about: 'See how many, without counting', kinds: ['peek'], steps: [[1, 3], [2, 4], [2, 5], [3, 6]] },
    { id: 'c3', name: 'More or fewer', about: 'Which tower has more?', kinds: ['more'], steps: [[1, 5], [2, 7], [3, 9], [4, 10]] },
    { id: 'c4', name: 'Fill the frame', about: 'How many more make 10?', kinds: ['frame'], steps: [[6, 9], [4, 9], [2, 9], [0, 9]] },
    { id: 'c5', name: 'Ten and more', about: 'Build the numbers after 10', kinds: ['teen'], steps: [[11, 13], [11, 15], [12, 17], [13, 20]] },
    { id: 'c6', name: 'Count on', about: 'Start from a tower and count on', kinds: ['on'], steps: [[4, 8], [6, 12], [8, 16], [10, 20]] },
    { id: 'c7', name: 'Rebuild the corner', about: 'A bit of everything', kinds: ['build', 'peek', 'more', 'frame', 'teen'], mix: true },
  ],
  lunch: [
    { id: 'l1', name: 'Too many crackers', about: 'Take away the extras', kinds: ['eat'], steps: [[3, 6], [4, 8], [5, 10], [6, 10]] },
    { id: 'l2', name: 'Who ate the grapes?', about: 'How many are left?', kinds: ['left'], steps: [[3, 6], [4, 8], [5, 10], [6, 10]] },
    { id: 'l3', name: 'The missing part', about: 'How many were eaten?', kinds: ['gone'], steps: [[3, 6], [4, 8], [5, 10], [6, 10]] },
    { id: 'l4', name: 'Hop back', about: 'Hop back along the number line', kinds: ['hop'], steps: [[5, 10], [7, 13], [9, 16], [11, 20]] },
    { id: 'l5', name: 'Ten in a carton', about: 'Take away from numbers after 10', kinds: ['eat'], steps: [[11, 13], [11, 15], [12, 17], [13, 20]], snack: 'cookie' },
    { id: 'l6', name: 'Fix the facts', about: 'Adding helps taking away', kinds: ['facts'], steps: [[4, 7], [5, 10], [8, 14], [10, 20]] },
    { id: 'l7', name: 'The short cups', about: 'A bit of everything', kinds: ['eat', 'left', 'gone', 'hop', 'facts'], mix: true },
  ],
  class: [ // after lunch in this list only so that the stickers already won keep their pictures; the hallway opens it second
    { id: 'k1', name: 'Meet the rods', about: 'Find the rod that fills the hole', kinds: ['lay'], steps: [[1, 4], [2, 6], [3, 8], [4, 10]] },
    { id: 'k2', name: 'Join two rods', about: 'Where do two rods end?', kinds: ['plus'], steps: [[2, 5], [3, 7], [4, 9], [5, 10]] },
    { id: 'k3', name: 'The missing rod', about: 'Which rod fills the rest?', kinds: ['gap'], steps: [[3, 6], [4, 8], [5, 10], [6, 10]] },
    { id: 'k4', name: 'Many ways to make', about: 'Fill the hole with any rods', kinds: ['make'], steps: [[3, 5], [4, 7], [5, 9], [6, 10]] },
    { id: 'k5', name: 'Three rods', about: 'Add three numbers', kinds: ['three'], steps: [[3, 6], [4, 8], [5, 10], [6, 12]] },
    { id: 'k6', name: 'Add to 20', about: 'Join rods past 10', kinds: ['plus'], steps: [[11, 13], [11, 15], [12, 17], [13, 20]], big: true },
    { id: 'k7', name: 'Fix the number line', about: 'A bit of everything', kinds: ['lay', 'plus', 'gap', 'make', 'three'], mix: true },
  ],
};
const ROOM_NAMES = { corner: 'Block Corner', lunch: 'Snack Time', class: 'the Classroom', gym: 'the Gym', store: 'the School Store', art: 'the Art Room', library: 'the Library' };
const TROPHY = { corner: 'Counting Champ', class: 'Rod Master', lunch: 'Snack Fixer' };
const PER_LESSON = 5, TOPSTEP = 3;
const lessonOf = (id) => { for (const r in LESSONS) { const i = LESSONS[r].findIndex((l) => l.id === id); if (i >= 0) return { room: r, i, l: LESSONS[r][i] }; } };
function skillIn(inRoom) { const k = kid(); if (k.skill[inRoom] === undefined) k.skill[inRoom] = GRADES.indexOf(k.grade); return clamp(Math.round(k.skill[inRoom]), 0, TOPSTEP); }
// a mixed lesson borrows the ranges of the lesson that teaches each kind
const stepsFor = (inRoom, kind, l) => (l.mix ? LESSONS[inRoom].find((m) => !m.mix && m.kinds[0] === kind && (kind !== 'eat' || !m.snack) && !m.big) : l).steps;
// Variety: each new question is the best of many tries, scored against the last three of the lesson,
// so no number the child sees or answers comes back round after round (a 5-year-old once met 10 four times in a row).
let recent = [];
const FACE = ['n', 'pre', 'a', 'b', 'k', 'm', 'c', 'ans'];
const faceOf = (p) => new Set(FACE.map((f) => p[f]).filter((v) => typeof v === 'number'));
const answerOf = (p) => p.ans ?? ({ eat: p.m - p.n, frame: 10 - p.k, gap: p.c - p.a, lay: p.c, make: p.c }[p.kind] ?? p.n);
function sameness(p) {
  let score = 0; const f = faceOf(p), a = answerOf(p);
  recent.forEach((q, i) => { const w = 2 ** (i + 3 - recent.length); if (q.key === p.key) score += 100 * w; if (a !== undefined && q.ans === a) score += 6 * w; for (const v of f) if (q.face.has(v)) score += w; });
  return score;
}
function makePuzzle(inRoom, l, j) {
  const kind = l.mix ? l.kinds[j % l.kinds.length] : l.kinds[0], [lo, hi] = stepsFor(inRoom, kind, l)[skillIn(inRoom)];
  if (j === 0) recent = [];
  let p = null, best = Infinity;
  for (let n = 0; n < 40 && best > 0; n++) { const q = roll(kind, lo, hi); q.kind = kind; const s = sameness(q); if (s < best) { best = s; p = q; } }
  recent.push({ key: p.key, face: faceOf(p), ans: answerOf(p) }); if (recent.length > 3) recent.shift();
  p.snack = l.snack || pick(['cracker', 'grape', 'orange']); p.tries = 0; p.at = j;
  if (kind === 'left') p.snack = 'grape';
  return p;
}
function roll(kind, lo, hi) {
  if (ROD_KINDS.includes(kind)) return rollRods(kind, lo, hi);
  const N = () => rnd(lo, hi);
  if (kind === 'build' || kind === 'peek') { const n = N(); return { n, have: 0, key: kind + n }; }
  if (kind === 'teen') { const n = N(); return { n, pre: 10, have: 10, key: 'teen' + n }; }
  if (kind === 'on') { const n = N(), k = Math.max(1, n - rnd(2, Math.min(5, n - 1))); return { n, pre: k, have: k, key: 'on' + n + k }; }
  if (kind === 'more') { let a = N(), b = N(); while (Math.abs(a - b) < (hi < 8 ? 2 : 1)) b = N(); return { a, b, have: 0, step: 'pick', key: 'more' + a + b }; }
  if (kind === 'frame') { const k = N(), ans = 10 - k; return { k, ans, cards: cardsFor(ans, 0, 10), key: 'frame' + k }; }
  if (kind === 'eat') { const m = N(), n = m - rnd(1, Math.min(m > 10 ? 9 : 4, m - 1)); return { m, n, have: m, key: 'eat' + m + n }; }
  if (kind === 'left') { const m = N(), k = rnd(1, Math.min(m - 1, 6)); return { m, k, ans: m - k, key: 'left' + m + k }; }
  if (kind === 'gone') { const m = N(), n = rnd(1, m - 1); return { m, n, ans: m - n, key: 'gone' + m + n }; }
  if (kind === 'hop') { const m = N(), k = rnd(1, Math.min(6, m)); return { m, k, ans: m - k, key: 'hop' + m + k }; }
  if (kind === 'facts') { const c = N(), a = rnd(1, c - 1), b = c - a; return { a, b, c, ans: b, key: 'facts' + c + a }; }
}
const cardsFor = (ans, lo, hi) => { const s = new Set([ans]); while (s.size < 3) s.add(clamp(ans + pick([-2, -1, 1, 2]), lo, hi)); return shuffle([...s]); };

// What the question card says, and what the storyteller reads out
const minus = '<i class="minus" role="img" aria-label="minus"></i>'; // drawn as a bar as wide as the plus: the pixel font has no minus sign of its own, so it showed as a small dash
function eqOf(p, solved) {
  const q = '<span class="q">?</span>', o = (x) => `<span>${x}</span>`, g = (n, c = 'a') => `<span class="g ${c}"><b>${n}</b></span>`;
  if (ROD_KINDS.includes(p.kind)) return rodEq(p, solved, g, o, q);
  switch (p.kind) {
    case 'build': case 'teen': return `${o('Build')}${g(p.n)}`;
    case 'peek': return p.shown ? `${o('Build')}${solved ? g(p.n) : q}` : o('Look!');
    case 'on': return `${g(p.pre)}${o('+')}${solved ? g(p.n - p.pre, 'b') : q}${o('=')}${g(p.n, 'c')}`;
    case 'more': return p.step === 'pick' ? `${g(p.a)}${o('or')}${g(p.b, 'b')}${o('?')}` : `${o('Make')}${g(Math.max(p.a, p.b))}${o('and')}${g(Math.max(p.a, p.b), 'b')}`;
    case 'frame': return `${g(p.k)}${o('+')}${solved ? g(p.ans, 'b') : q}${o('=')}${g(10, 'c')}`;
    case 'eat': return `${g(p.m)}${o(minus)}${solved ? g(p.m - p.n, 'b') : q}${o('=')}${g(p.n, 'c')}`;
    case 'left': case 'hop': return `${g(p.m)}${o(minus)}${g(p.k, 'b')}${o('=')}${solved ? g(p.ans, 'c') : q}`;
    case 'gone': return `${g(p.m)}${o(minus)}${solved ? g(p.ans, 'b') : q}${o('=')}${g(p.n, 'c')}`;
    case 'facts': return `<span class="line">${g(p.a)}${o('+')}${g(p.b, 'b')}${o('=')}${g(p.c, 'c')}</span><span class="line">${g(p.c, 'c')}${o(minus)}${g(p.a)}${o('=')}${solved ? g(p.b, 'b') : q}</span>`;
  }
}
function taskOf(p) {
  if (ROD_KINDS.includes(p.kind)) return rodTask(p);
  return { build: 'Ring the bell when it is right!', teen: 'Here is a ten. Count on!', peek: p.shown ? 'How many dots did you see?' : 'Look quickly!', on: 'Count on!', more: p.step === 'pick' ? 'Which tower has more?' : 'Make them the same!', frame: 'How many more make 10?',
    eat: 'Give the extras to Percy!', left: 'How many are left?', gone: 'How many were eaten?', hop: 'Where do you land?', facts: 'Tap the answer on the floor!' }[p.kind];
}
function askOf(p) { // the words of the read-aloud button; each part is one recording
  if (ROD_KINDS.includes(p.kind)) return rodAsk(p);
  switch (p.kind) {
    case 'build': return `Build a tower of ${p.n}.|Ring the bell when you are done.`;
    case 'teen': return `Here is a tower of 10.|Build ${p.n}.|Ring the bell when you are done.`;
    case 'peek': return p.shown ? 'How many dots did you see?|Build that many.|Tap the card to look again.' : 'Look quickly!';
    case 'on': return `This tower has ${p.pre}.|Make it ${p.n}.|Count on!`;
    case 'more': return p.step === 'pick' ? 'Which tower has more?|Tap it!' : 'Make them the same!|Add cubes to the small tower.';
    case 'frame': return 'How many more make 10?|Tap the right card.';
    case 'eat': return `This plate needs ${p.n}.|Give the extras to Percy!|Tap a snack to give it to Percy.|Ring the bell when you are done.`;
    case 'left': return `There were ${p.m}.|Ellie ate ${p.k}.|How many are left?|Tap the answer on the floor!`;
    case 'gone': return `There were ${p.m}.|Now there are ${p.n}.|How many were eaten?|Tap the answer on the floor!`;
    case 'hop': return `You are on ${p.m}.|Hop back ${p.k}.|Where do you land?|Tap the number where you land!`;
    case 'facts': return `${p.a} plus ${p.b} makes ${p.c}!|So ${p.c} take away ${p.a} makes what?|Tap the answer on the floor!`;
  }
}
// When a lesson starts, the storyteller says what it is about
const lessonIntro = (l) => `${l.name}.|${l.about}.`;
const PRAISE = ['Yes!', 'Great counting!', 'Super!', "That's right!", 'You did it!', 'Well done!', 'Good job!', 'That is correct!'];
