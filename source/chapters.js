// ---------- a short story before each level: Ellie's friends keep trying to stop the sneeze ----------
// Look closely: a bit of glowing fluff floats by every time. The ending says why.
const CHAPTERS = {
  fill: [
    { at: 'ribbon', text: 'Uh-oh. Ellie feels a new tickle!|She ties a ribbon round her trunk, nice and tight.|Will that stop the sneeze?' },
    { at: 'halves', boom: .1, text: 'ACHOO! No, it did not.|Away went our friends, and half of every bridge!' },
  ],
  share: [
    { at: 'leaf', text: 'Percy has a plan.|A big leaf on the end of the trunk!|Good idea, Percy!' },
    { at: 'twoways', boom: .1, text: 'ACHOO! Goodbye, leaf.|This time our friends flew two ways!' },
  ],
  three: [
    { at: 'drink', text: 'Tilly has a plan, too. Drink some water!|Slurp, slurp, slurp!|Ellie drinks up the whole pond.' },
    { at: 'wide', boom: .1, text: 'ACHOO! Out came all the water.|Now the rivers are very, very wide!' },
  ],
  beaver: [
    { at: 'sticks', boom: .1, text: 'ACHOO! This sneeze hit a big pile of sticks.|Knock, knock! Who lives in there?' },
    { at: 'bucky', text: 'It is Bucky the beaver!|Bucky loves to bite logs in two. Crunch!|What a good friend to have.' },
  ],
  way: [
    { at: 'hide', text: 'Ellie feels a tickle, so everybody hides.|Percy hides behind one very small flower.' },
    { at: 'spin', boom: .1, text: 'ACHOO! It spun all the signs around.|Now nobody knows the way to camp!' },
  ],
  trip: [
    { at: 'hug', text: 'Poor Ellie. I am so sorry, she says.|Nobody is cross, Ellie. We love you!|Time for a big, big hug.' },
    { at: 'biggest', boom: 4.1, text: 'Oh no. Hugs can tickle, too!|Ah... ah... ACHOO!|It is the biggest sneeze of all!' },
  ],
};
const titleOf = (d) => `${d.name}.|${d.about}${/[.!]$/.test(d.about) ? '' : '.'}`;
// The first visit to a level opens with its story. After that, the Story button on the title page tells it.
function enterLevel(n) {
  const id = LEVELS[n].id, pages = CHAPTERS[id]; if (!pages || save.heard.includes(id)) return startLevel(n);
  openTale(pages, () => { save.heard.push(id); store(); startLevel(n, true); });
}
const storySoFar = () => [...TALE, ...LEVELS.flatMap((d) => save.heard.includes(d.id) ? CHAPTERS[d.id] : []), ...(LEVELS.every((d) => save.done[d.id]) ? ENDING : [])];

// A dandelion seed with a soft glow
const fluff = (g, x, y) => {
  shade(g, x, y + 10, 26, 10, '#fff6a040'); shade(g, x, y + 5, 14, 6, '#fff6a070');
  pix(g, keep('fluff', () => { const s = new Art(15, 18, 7, 7); s.draw('#fff0a0', [[0, 0], [1, 8]]); s.part(s.rect(0, 8, 1, 10), '#d08d12'); for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8, X = Math.cos(a) * 6, Y = Math.sin(a) * 6; s.draw('#fffbe0', [[0, 0], [X, Y]]); s.dot('#ffffff', [X, Y]); } s.dot('#ffe26a', [0, 0], [0, -1]); return s.done(0, 0); }), x, y);
};
const floaty = (t, i = 0) => calm ? 0 : Math.sin(t * 1.3 + i * 2.1) * 12;
// The same fluff drifts over every level. Nobody mentions it until the end.
function paintDrift(g, x0, y0, x1, y1) {
  if (mode === 'title') return;
  const n = 1100; for (let j = Math.floor(y0 / n) - 1; j * n < y1; j++) for (let i = Math.floor(x0 / n) - 1; i * n < x1; i++) {
    const r = ((i * 37 + j * 71) % 100 + 100) % 100 / 100, go = calm ? .4 : (clock * .02 + r) % 1; fluff(g, (i + 1.1 - go) * n, (j + .15 + r * .5 + go * .2) * n + floaty(clock, r * 9));
  }
}

// ---------- the pictures ----------
const NOSE = [180, -152]; // the end of the trunk when Ellie draws breath, from where she stands
const ellie = (g, x, y, mood, solved = false) => paintElephant(g, x, y, { flip: true, solved, mood });
const three = (g, spots, t, face = -1) => spots.forEach(([x, y], i) => friend(g, i, x, y, face, 0, bounce(t, i)));
const fling = (t, wait = .1) => calm ? 1 : clamp((t - wait) / 1.7, 0, 1);
const flying = (g, i, from, to, k, t) => { const x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 90; friend(g, i, x, y, -1, k < 1 ? t * (5 + i) : 0, k < 1 ? -1 : bounce(t, i)); };
const plainLog = (g, x, y, n, tone = WOOD) => pix(g, logArt(Math.round(n * stage), 2, false, tone, true), x, y);
const drip = (g, x, y) => pix(g, keep('drip', () => { const s = new Art(9, 12); s.part(s.or(s.ell(1, 4, 7, 10), s.poly([4, 1], [1, 7], [7, 7])), '#5cc4f5', '#d4f4ff', '#2f8fc8', INK); return s.done(4, 11); }), x, y);
const ribbon = (g, x, y) => pix(g, keep('ribbon', () => { const s = new Art(27, 17, 13, 8); for (const k of [-1, 1]) { s.part(s.poly([0, 0], [k * 5, 7], [k * 9, 5]), ...SCARF, INK); s.part(s.poly([0, 0], [k * 11, -6], [k * 11, 4]), ...SCARF, INK); } s.part(s.ell(-3, -3, 2, 2), ...SCARF, INK); return s.done(0, 0); }), x, y);
Object.assign(SCENE, {
  ribbon(g, t, X, Y) {
    meadow(g, X, Y); paintCamp(g, 206, -6, true); ellie(g, -150, 128, t > 1.4 ? 'tickle' : ''); if (t > 3) ribbon(g, -150 + NOSE[0] - 26, 128 + NOSE[1] + 14);
    fluff(g, 130 - Math.min(t, 8) * 7, -110 + floaty(t)); hero(g, 56, 150); three(g, [[146, 104], [236, 88], [200, 160]], t);
  },
  halves(g, t, X, Y) {
    sea(g, X, Y); islet(g, -215, 90, 130, 96); islet(g, 60, -78, 96, 52); islet(g, 225, 96, 116, 80); plant(g, 'palm', -290, 40, .6); plant(g, 'palm', 300, 70, .6);
    const k = fling(t); paintLog(g, -92, 96, 90, 3, 0, REDLOG); for (const [x, y, a] of [[24, 70, .5], [66, 128, -.4], [-30, -20, 1.1]]) { g.save(); g.translate(x + k * 14, y + floaty(t, x) * .4); g.rotate(a + (1 - k) * 4); plainLog(g, -24, 0, 48, BLUELOG); g.restore(); }
    hero(g, -196, 128); cry(g, 'ACHOO!', -112, -132, 2); [[60, -56], [196, 88], [262, 130]].forEach((p, i) => flying(g, i, [-190, 40], p, k, t));
  },
  leaf(g, t, X, Y) {
    meadow(g, X, Y); paintCamp(g, 210, -10, true); ellie(g, -160, 128, 'tickle'); const k = calm ? 1 : clamp((t - 1.6) * 1.4, 0, 1);
    fluff(g, 120 - Math.min(t, 8) * 6, -130 + floaty(t)); friend(g, 1, 40, 150, -1, 0, bounce(t, 1)); paintHat(g, 'leaf', 40 + (-160 + NOSE[0] - 40) * k, 96 + (128 + NOSE[1] - 84) * k - Math.sin(k * Math.PI) * 60);
    hero(g, 122, 124, { joy: t > 5 }); friend(g, 0, 204, 96, -1, 0, bounce(t, 0)); friend(g, 2, 244, 140, -1, 0, bounce(t, 2));
  },
  twoways(g, t, X, Y) {
    sea(g, X, Y); islet(g, -215, 60, 124, 104); islet(g, 190, -84, 136, 62); islet(g, 190, 122, 136, 66); plant(g, 'palm', -290, 30, .6); plant(g, 'palm', 290, -84, .6);
    const k = fling(t); hero(g, -186, 106); [[136, -58], [208, -66], [180, 136]].forEach((p, i) => flying(g, i, [-180, 40], p, k, t)); g.save(); g.translate(-60 + k * 60, 20 - k * 40 + floaty(t)); g.rotate(calm ? 0 : Math.sin(t * 2) * .6); paintHat(g, 'leaf', 0, 0); g.restore();
    cry(g, 'ACHOO!', -112, -132, 2); arrow(g, 20, -10, -.6, 1); arrow(g, 20, 84, .5, 1);
  },
  drink(g, t, X, Y) {
    meadow(g, X, Y); const left = Math.round((1 - (calm ? .5 : clamp((t - 2.4) / 5, 0, .85))) * 12) / 12, a = Math.max(6, Math.round(104 * left * stage)), b = Math.max(3, Math.round(44 * left * stage));
    pix(g, keep(`mud${stage}`, () => { const A = Math.round(112 * stage), B = Math.round(50 * stage), s = new Art(A * 2 + 5, B * 2 + 5, A + 2, B + 2); s.part(s.ell(-A, -B, A, B), '#b98a52', '#8a6238', '#d9b56a', INK); return s.done(0, 0); }), 20, 110);
    pix(g, keep(`pond${a},${b}`, () => { const s = new Art(a * 2 + 5, b * 2 + 5, a + 2, b + 2); s.part(s.ell(-a, -b, a, b), MEADOW.water, '#d6f4ff', '#3488d8'); return s.done(0, 0); }), 20, 114);
    ellie(g, -158, 128, ''); if (t > 2.4 && t < 8 && !calm) for (let i = 0; i < 3; i++) drip(g, -44 + i * 10, 96 - (t * 60 + i * 14) % 42);
    fluff(g, 130 - Math.min(t, 8) * 7, -110 + floaty(t)); friend(g, 0, 206, 26, -1, 0, bounce(t, 0)); friend(g, 2, 122, 16, -1, 0, bounce(t, 2)); hero(g, 250, 154); friend(g, 1, 160, 164, -1);
  },
  wide(g, t, X, Y) {
    sea(g, X, Y); const k = fling(t); islet(g, -226, 100, 104, 74); islet(g, 236, -96, 74, 42); islet(g, 250, 120, 74, 46); islet(g, 86, -112, 60, 34); hero(g, -220, 128); cry(g, 'ACHOO!', -112, -132, 2);
    [[86, -94], [236, -76], [246, 138]].forEach((p, i) => flying(g, i, [-190, 50], p, k, t)); for (let i = 0; i < 6; i++) drip(g, -110 + i * 48, 60 + (i % 3) * 34 - (calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 26));
    for (const [x, a] of [[-104, Math.PI], [146, 0]]) arrow(g, x, 128, a, 1);
  },
  sticks(g, t, X, Y) {
    meadow(g, X, Y); const hit = !calm && t > .1 && t < 1.2 ? Math.sin(t * 60) * 5 : 0, knock = !calm && t > 3.4 && Math.floor(t * 6) % 6 < 2 ? 3 : 0;
    if (t < 2.4) gust(g, -290, 50, Math.min(1, t * 1.6)); fluff(g, 250 - Math.min(t, 8) * 6, -120 + floaty(t));
    shade(g, 100, 136, 130, 9); g.save(); g.translate(hit, -knock); for (const [x, y, n, a] of [[-10, 126, 190, 0], [40, 104, 170, .06], [-4, 96, 120, -.5], [150, 60, 120, .55], [36, 78, 130, -.05], [62, 50, 96, .1]]) { g.save(); g.translate(x, y); g.rotate(a); plainLog(g, 0, 0, n); g.restore(); }
    pix(g, keep('peek', () => { const s = new Art(26, 14); s.part(s.rr(1, 1, 24, 12, 4), '#2a1810', null, null, INK); for (const x of [7, 16]) { s.part(s.rect(x, 4, x + 3, 9), '#ffffff'); s.part(s.rect(x + 1, 5, x + 2, 8), INK); } return s.done(13, 12); }), 104, 112); g.restore();
    if (t > 3.4) cry(g, 'Knock!', 104, -44, 2); hero(g, -150, 140); friend(g, 0, -244, 120, 1); friend(g, 2, -76, 156, 1);
  },
  bucky(g, t, X, Y) {
    meadow(g, X, Y); const cut = calm || t > 4.2, d = cut ? 14 : 0; fluff(g, 260 - Math.min(t, 8) * 6, -120 + floaty(t));
    for (const [x, y, n] of [[172, 40, 110], [186, 14, 84]]) plainLog(g, x, y, n); paintBeaver(g, { x: 60, y: 86, yay: 1 }); paintLog(g, -36 - d, 134, 96, 3, 0, REDLOG); paintLog(g, 60 + d, 134, 96, 3, 0, BLUELOG); if (cut && t < 5.6) cry(g, 'Crunch!', 196, 92, 1);
    hero(g, -140, 130, { joy: true }); [0, 1, 2].forEach((i) => friend(g, i, [-250, -212, -64][i], [70, 150, 60][i], 1, 0, bounce(t, i))); tag(g, 'Bucky', 60, -92);
  },
  hide(g, t, X, Y) {
    meadow(g, X, Y); ellie(g, -180, 128, t > 1 ? 'tickle' : ''); fluff(g, 120 - Math.min(t, 8) * 9, -120 + floaty(t)); const up = (i) => calm ? 6 : Math.max(0, Math.sin(t * 1.6 + i * 2)) * 14;
    friend(g, 0, 126, -34 - up(0), -1, 0, 1); plant(g, 'shrub', 126, 24, .9); hero(g, 226, 56 - up(1) * .6); plant(g, 'shrub', 226, 76, .9, '#ffd23e'); friend(g, 2, 190, 80 - up(2), -1, 0, 1); plant(g, 'shrub', 190, 142, .9, '#ffffff');
    friend(g, 1, 56, 152, -1, 0, calm ? 0 : Math.sin(t * 22) * 1.5 + 1); plant(g, 'flower', 30, 158, .8, '#ff6fae');
  },
  spin(g, t, X, Y) {
    meadow(g, X, Y); const fast = calm ? 0 : Math.max(0, 1 - t / 5); if (t < 2) gust(g, -300, 30, Math.min(1, t * 1.6));
    [[-200, 40], [-50, -20], [90, 20], [236, -10], [226, 140]].forEach(([x, y], i) => { const n = fast ? Math.floor((t * 9 + i) * fast) % 2 : i % 2; g.save(); g.translate(x, y); if (n) g.scale(-1, 1); paintSign(g, 0, 0); g.restore(); });
    hero(g, 4, 144); for (const [x, y] of [[-44, 24], [52, 24]]) pix(g, words('?', '#ffc928', INK, 2), x, y + floaty(t, x) * .5); fluff(g, 160 - Math.min(t, 8) * 6, 90 + floaty(t)); if (t < 2.4) cry(g, 'ACHOO!', -60, -112, 2);
  },
  hug(g, t, X, Y) {
    meadow(g, X, Y); const hug = t > 5.6 || calm; ellie(g, -40, 110, '', false); if (!hug) { const q = t % 1.4; drip(g, 26, 2 + q * 60); }
    const s = hug ? 0 : 1; hero(g, 74 + s * 50, 138, { joy: hug }); friend(g, 0, -160 - s * 40, 122, 1); friend(g, 1, -80 - s * 30, 158, 1); friend(g, 2, 10 + s * 20, 160, -1, 0, bounce(t, 2)); paintBeaver(g, { x: 196 + s * 40, y: 104, yay: hug ? 1 : 0 });
    if (hug) for (let i = 0; i < 4; i++) { const q = calm ? .5 : (t * .35 + i / 4) % 1; pix(g, keep('love', () => { const s = new Art(20, 19); HEART(s, 1, 1); return s.done(9, 9); }), -130 + i * 80, -40 - q * 90); } fluff(g, 230 - Math.min(t, 9) * 14, -130 + Math.min(t, 9) * 6 + floaty(t));
  },
  biggest(g, t, X, Y) {
    const at = 4.1, boom = t > at, k = calm ? 1 : clamp((t - at) * .9, 0, 1), shake = boom && t < at + 1.8 && !calm ? Math.sin(t * 60) * 8 : 0;
    meadow(g, X, Y); g.save(); g.translate(shake, 0); ellie(g, -190 - (boom || calm ? 0 : Math.min(5, Math.floor(t)) * 4), 136, boom ? 'boom' : 'tickle'); if (!boom) fluff(g, -190 + NOSE[0] + 22, 136 + NOSE[1] - 6 + floaty(t) * .3);
    if (boom) { gust(g, 10, 14, k); gust(g, 60, -30, k); gust(g, 60, 60, k); three(g, [], t); [0, 1, 2].forEach((i) => friend(g, i, 90 + k * 90 + i * 40, [110, 30, -40][i] - k * 60, 1, calm ? .4 : t * (4 + i), 1)); g.save(); g.translate(130 + k * 110, 140 - k * 30); g.rotate(calm ? .4 : t * 3); paintSign(g, 0, 0); g.restore(); for (const [n, y] of [[60, -100], [90, 90]]) { g.save(); g.translate(60 + k * 200, y); g.rotate(calm ? .5 : t * 5); plainLog(g, -n / 2, 0, n); g.restore(); } cry(g, 'ACHOO!', 30, -128, Math.max(1, Math.round((.4 + k * .6) * 3 * stage / .3))); }
    else { hero(g, 60, 146); three(g, [[134, 92], [230, 88], [180, 156]], t); cry(g, t > at - 1.1 ? 'Ah..ah..' : 'Ah..', 90, -116, 2); } g.restore();
  },
  spark(g, t, X, Y) {
    meadow(g, X, Y, true); shade(g, 40, 120, 130, 30, '#ffe26a30'); paintFire(g, 40, 118); const k = calm ? 1 : clamp(t / 5, 0, 1), nose = [-190 + NOSE[0], 112 + NOSE[1] - 20];
    ellie(g, -190, 112, k === 1 ? 'tickle' : ''); fluff(g, 260 + (nose[0] - 260) * k, -170 + (nose[1] + 170) * k + floaty(t) * (1 - k)); paintBeaver(g, { x: 140, y: 28 }); hero(g, -40, 152); three(g, [[124, 134], [206, 98], [246, 156]], t);
  },
  hills(g, t, X, Y) {
    const sky = ['#2c2f6e', '#3f4590', '#6a62b0', '#b382c0']; sky.forEach((c, i) => { g.fillStyle = c; g.fillRect(-X, -Y + i * (Y + 30) / 4, X * 2, (Y + 30) / 4 + 2); });
    const r = seeded(12); g.fillStyle = '#fff6c0'; for (let i = 0; i < 26; i++) g.fillRect(-X + r() * X * 2, -Y + r() * (Y - 40), 1 / stage, 1 / stage);
    for (const [x, w, h, c] of [[-170, 190, 120, 0], [190, 210, 150, 0], [20, 200, 176, 1], [-290, 150, 90, 1], [310, 130, 96, 1]]) pix(g, keep(`hill${w},${h},${c},${stage}`, () => { const a = Math.round(w * stage), b = Math.round(h * stage), s = new Art(a * 2 + 4, b + 4), m = s.poly([2, b + 2], [a * .55, b * .45], [a * .85, b * .12], [a, 2], [a * 1.2, b * .2], [a * 1.5, b * .5], [a * 2, b + 2]); s.part(m, ...(c ? ['#dcecff', '#ffffff', '#a9c4ea'] : ['#b9cdf0', '#e2eeff', '#8ba6d8']), INK, 2); for (const [i, j] of [[.7, .6], [1.1, .5], [1.3, .75], [.9, .85]]) s.draw('#a9c4ea', [[a * i, b * j], [a * i + 5, b * j + 6]]); return s.done(a, b + 2); }), x, 46);
    g.fillStyle = '#3f8f4e'; g.fillRect(-X, 44, X * 2, Y); g.fillStyle = '#2c7040'; for (let i = 0; i < 60; i++) g.fillRect(-X + r() * X * 2, 52 + r() * (Y - 50), 3 / stage, 1 / stage); g.fillStyle = INK; g.fillRect(-X, 43, X * 2, 1 / stage);
    for (let i = 0; i < 7; i++) { const q = calm ? i / 7 : (t * .05 + i / 7) % 1; fluff(g, 40 - q * 260 + i * 34, -110 + q * 170 + floaty(t, i)); }
    const late = t > 4.8; ellie(g, -214, 150, late ? 'tickle' : ''); hero(g, -36, 152, { dir: late ? 'front' : 'back' }); [[60, 104], [132, 150], [222, 110]].forEach(([x, y], i) => friend(g, i, x, y, -1, 0, late ? 0 : bounce(t, i))); if (late) cry(g, 'Ah..ah..', 54, -108, 2);
    if (late) tag(g, 'More soon!', 150, -52);
  },
});
