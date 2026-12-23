// ---------- the story: why Fip is out in the jungle ----------
const BOOM = 4.4; // seconds until the recorded ACHOO
const PAL_NAMES = ['Tilly', 'Percy', 'Dot'];
const TALE = [
  { at: 'camp', text: 'Meet Fip the fox!|Fip is camping with three best friends:|Tilly the turtle, Percy the piglet and Dot the chick.' },
  { at: 'sneeze', boom: BOOM, text: 'But Ellie the elephant has a tickly nose.|Ah... ah... ACHOO!|What a giant sneeze!' },
  { at: 'lost', text: 'Whoosh! It blew our friends all over the jungle islands.|It broke the bridges and blew away the hats, too!' },
  { at: 'help', text: 'Will you help Fip find them?|Fix the bridges with number logs, and bring our friends back to camp!' },
];
const ENDING = [
  { at: 'home', text: 'Hooray! Tilly, Percy and Dot are safe at camp.|Ellie has a big hanky now, so no more giant sneezes.' },
  { at: 'party', text: 'Time for marshmallows!|You and Fip make a great team.' },
  { at: 'spark', text: 'Look! A tiny bit of glowing fluff floats by.|It lands right on Ellie.|So that is the tickle!' },
  { at: 'hills', text: 'But where does the fluff come from?|It floats down from the Frosty Hills, far away.|Ah... ah... oh no, Ellie!' },
];
let tale = null, page = 0, pageAt = 0, afterTale = null;
function openTale(pages, then) {
  mode = 'story'; tale = pages; afterTale = then; hush(); shutTip();
  for (const id of ['title', 'trail', 'done', 'hud', 'pads']) $(id).hidden = true;
  $('story').hidden = false; turnPage(0);
}
function turnPage(n) {
  if (n >= tale.length) return closeTale();
  page = n; pageAt = clock; const p = tale[n];
  $('told').textContent = p.text.replace(/\|/g, ' '); $('onward').textContent = n < tale.length - 1 ? 'Next' : p.at === 'hills' ? 'The end' : "Let's go!";
  $('dots').innerHTML = tale.length > 8 ? '' : tale.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('');
  const told = tale; if (p.boom) setTimeout(() => { if (mode === 'story' && page === n && tale === told) sfx.sneeze(); }, p.boom * 1000);
  say(p.text);
}
function closeTale() { hush(); $('story').hidden = true; tale = null; afterTale(); }

// The pictures use a stage 620 wide and 400 high with 0, 0 in the middle. Wider or taller screens see more meadow or sea.
let stage = PX;
function paintTale(dt) {
  clock += dt; const box = $('frame'), w = box.clientWidth, h = box.clientHeight, t = clock - pageAt; if (!w || !tale) return;
  const z = Math.min(w / 620, h / 400), p = crisp(z / .3), cw = Math.ceil(w / p), ch = Math.ceil(h / p), g = fit($('scene'), cw, ch, p); stage = z / p;
  g.setTransform(stage, 0, 0, stage, Math.round(cw / 2), Math.round(ch * .52)); SCENE[tale[page].at](g, t, w / z / 2 + 5, h / z / 2 + 30);
}
const bounce = (t, i) => calm ? 0 : -Math.abs(Math.sin(t * 4 + i)) * 9;
const plant = (g, k, x, y, s, c = '#ff6fae') => stamp(g, { k, x, y, s, c });
const friend = (g, i, x, y, face = 1, turn = 0, lift = 0) => { if (!turn && lift <= 0) palShade(g, PAL_KINDS[i], x, y); g.save(); g.translate(x, y + lift); g.rotate(turn); g.scale(face, 1); paintPal(g, PAL_KINDS[i], 0); g.restore(); };
const hero = (g, x, y, o = {}) => { shade(g, x, y, 24, 4); g.save(); g.translate(x, y); paintFox(g, { dir: 'front', face: 1, run: 0, t: clock, hat: save.hat, outfit: save.outfit, ...o }); g.restore(); };
const tag = (g, text, x, y) => pix(g, words(text, '#ffffff', INK), x, y);
let ground = null;
function meadow(g, X, Y, dusk) {
  const w = g.canvas.width, h = g.canvas.height, id = [w, h, dusk].join();
  if (!ground || ground.id !== id) { const s = new Art(w, h); turf(s, seeded(77), dusk ? { grass: '#3f8f4e', tuft: '#2c7040' } : MEADOW); ground = s.done(); ground.id = id; }
  const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ground, 0, 0); g.setTransform(m);
  const r = seeded(77); for (let x = -X; x < X + 60; x += 40 / stage) { const tall = Y > 250 && r() < .6; plant(g, tall ? 'palm' : 'shrub', x + r() * 30, -Math.min(Y - 75, 172) + r() * 24, tall ? .6 : .9, r() < .5 ? '#ff8fb8' : '#ffd23e'); }
}
const sea = (g, X, Y) => paintWater(g, -X, -Y, X, Y, MEADOW);
const islet = (g, x, y, rx, ry) => { const a = Math.round(rx * stage), b = Math.round(ry * stage); pix(g, keep(`islet${a},${b}`, () => { const s = new Art(a * 2 + 8, b * 2 + 14, a + 4, b + 4), m = s.ell(-a, -b, a, b), low = s.or(m, s.ell(-a, -b + 5, a, b + 5)); s.part(s.grow(s.grow(low)), '#d6f4ff'); s.part(low, '#a8663a', null, '#74421f', INK); turf(s, seeded(a * 7 + b), MEADOW, m); const i1 = inset(s, m, 1), i5 = inset(s, i1, 3); s.part(m.map((v, i) => v && !i5[i] ? 1 : 0), '#f5dc9a'); s.part(m.map((v, i) => v && !i1[i] ? 1 : 0), '#d9b56a'); return s.done(0, 0); }), x, y); };
const cry = (g, text, x, y, k) => pix(g, words(text, '#ffc928', INK, k, '#fff2a8', '#e8902a'), x, y);
const gust = (g, x, y, d) => { const n = Math.round(d * 10); pix(g, keep('gust' + n, () => { const s = new Art(100, 90, 0, 45); for (let i = 0; i < 7; i++) { const a = -.5 + i * .16, R = 20 + n / 10 * (45 + i % 3 * 14); s.part(s.poly([Math.cos(a) * 8, Math.sin(a) * 8], [Math.cos(a) * R, Math.sin(a) * R - 2], [Math.cos(a) * R, Math.sin(a) * R + 2]), '#ffffff', null, '#cfe9ff'); } return s.done(0, 0); }), x, y); };
const SCENE = {
  camp(g, t, X, Y) {
    meadow(g, X, Y); paintCamp(g, -196, 40, true); paintFire(g, 26, 118);
    hero(g, -74, 120, { joy: true }); tag(g, 'Fip', -74, 142);
    [[108, 0], [236, 44], [146, 138]].forEach(([x, y], i) => { friend(g, i, x, y, -1, 0, bounce(t, i)); tag(g, PAL_NAMES[i], x, y + 20); });
  },
  sneeze(g, t, X, Y) {
    const boom = t > BOOM, k = boom ? t - BOOM : 0, shake = boom && k < 1.2 && !calm ? Math.sin(t * 60) * 5 : 0, back = boom || calm ? 0 : Math.min(3, Math.floor(t * .8)) * -4;
    meadow(g, X, Y); g.save(); g.translate(shake, 0); paintElephant(g, -190 + back, 140, { flip: true, solved: false, mood: boom ? 'boom' : t > 1.5 ? 'tickle' : '' });
    if (boom) {
      const d = calm ? 1 : Math.min(1, k * 1.6); gust(g, 14, 18, d);
      [0, 1, 2].forEach((i) => friend(g, i, 110 + d * 56 + i * 32, [84, 4, -66][i] - d * 40, 1, calm ? .4 : t * (3 + i), 1));
      cry(g, 'ACHOO!', 62, -128, Math.max(1, Math.round((.4 + d * .6) * 3 * stage / .3)));
    } else { [[140, 60], [230, 90], [170, 150]].forEach(([x, y], i) => friend(g, i, x, y, -1)); cry(g, t > BOOM - 1.1 ? 'Ah..ah..' : 'Ah..', 90, -116, 2); }
    g.restore();
  },
  lost(g, t, X, Y) {
    sea(g, X, Y); islet(g, -205, 118, 118, 62); islet(g, -150, -70, 104, 54); islet(g, 70, 30, 108, 56); islet(g, 235, -86, 100, 52); islet(g, 236, 142, 96, 46);
    plant(g, 'shrub', -206, -66, .6); plant(g, 'palm', 300, -74, .6); plant(g, 'shrub', 128, 22, .6, '#ffd23e'); plant(g, 'palm', 262, 152, .6);
    for (const [x, y, a] of [[-86, 92, -.5], [-42, 48, .4], [-182, 20, 1.4], [152, -26, -.9], [150, 104, .8]]) { g.save(); g.translate(x, y + (calm ? 0 : Math.sin(t * 2 + x) * 4)); g.rotate(a); pix(g, keep('bit', () => { const s = new Art(20, 11); s.part(s.rr(1, 1, 17, 8, 2), ...WOOD, INK); s.draw(WOOD[2], [[9, 2], [9, 7]]); return s.done(9, 5); })); g.restore(); }
    for (const [id, x, y, i] of [['frog', -258, -128, 0], ['wizard', 128, -132, 1], ['wool', -20, 150, 2]]) paintHat(g, id, x, y + (calm ? 0 : Math.sin(t * 2.4 + i * 2) * 8));
    hero(g, -205, 134); [[-122, -52, 0], [48, 48, 1], [218, -66, 2]].forEach(([x, y, i]) => { friend(g, i, x, y, -1, 0, bounce(t, i)); pix(g, words('?', '#ffc928', INK, 2), x, y - 104); });
  },
  help(g, t, X, Y) {
    sea(g, X, Y); islet(g, -205, 80, 128, 96); islet(g, 205, 60, 136, 108); plant(g, 'palm', -272, 40, .6); plant(g, 'palm', 290, 20, .6);
    const k = calm ? 1 : clamp((t - .8) * 1.6, 0, 1); paintLog(g, -92, 78, 78, 2, 0, REDLOG); g.save(); g.globalAlpha = k; paintLog(g, -14, 78 - (1 - k) * 120, 96, 3, 0, BLUELOG); g.restore();
    pix(g, plate(80, 26), 0, -120); [['2', -96, RED], ['+', -48, INK], ['3', 0, BLUE], ['=', 48, INK], ['5', 96, '#1f7a30']].forEach(([c, x, col]) => pix(g, words(c, col, null, 2), x, -122));
    hero(g, -170, 122, { joy: true }); [[136, 62], [222, 48], [206, 130]].forEach(([x, y], i) => friend(g, i, x, y, -1, 0, bounce(t, i)));
  },
  home(g, t, X, Y) {
    meadow(g, X, Y); paintCamp(g, 190, 10, true); paintElephant(g, -200, 118, { flip: true, solved: true });
    const w = calm ? 0 : Math.floor(t * 5) % 2; pix(g, keep('hanky' + w, () => { const s = new Art(24, 22); s.part(s.poly([2, 3], [12, w ? 1 : 4], [21, 2], [20, 12], [22, 19], [12, w ? 16 : 19], [3, 18], [4, 10]), '#ffffff', null, '#cfd8ee', INK, 2); s.dot('#ff8ac2', [8, 8], [9, 8], [8, 9], [9, 9], [15, 12], [16, 12], [15, 13], [16, 13]); return s.done(2, 18); }), -20, -66);
    paintBeaver(g, { x: 122, y: 92, yay: 1 }); hero(g, 14, 148, { joy: true }); [[106, 142], [196, 106], [256, 150]].forEach(([x, y], i) => friend(g, i, x, y, -1, 0, bounce(t, i)));
  },
  party(g, t, X, Y) {
    meadow(g, X, Y, true); shade(g, 0, 110, 130, 30, '#ffe26a30'); paintElephant(g, -222, 46, { flip: true, solved: false, mood: '' }); paintFire(g, 0, 118);
    const treat = (x, y, dir) => pix(g, keep('treat', () => { const s = new Art(26, 24); s.draw('#7a4520', [[2, 21], [17, 7]], 2); s.part(s.rr(14, 2, 21, 9, 2), '#ffffff', null, '#e2d3c0', INK); return s.done(2, 21); }), x, y, dir < 0);
    hero(g, -120, 140, { joy: true, carry: true }); treat(-88, 84, 1); [[120, 134], [204, 98], [240, 156]].forEach(([x, y], i) => friend(g, i, x, y, -1, 0, bounce(t, i))); treat(98, 104, -1); paintBeaver(g, { x: 34, y: 14, yay: 1 });
  },
};
