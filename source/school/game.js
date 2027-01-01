// ---------- playing: walking about the school and fixing each room ----------
let inRoom = 'hall', T = roomThings('hall'), L = null, grid = null, bits = [], floaters = [], fly = [];
const P = { x: 120, y: 470, vx: 0, vy: 0, face: 1, dir: 'front', run: 0, moving: false, hearts: 5, hurt: 0, joy: 0, stuck: 0 };
const cam = { x: 0, y: 0, z: 1, k: .1, snap: true, ox: 0, oy: 0, p: 1 };
const keys = { left: false, right: false, up: false, down: false };
const PARTY = ['#ff5a4d', '#ffc928', '#4fb52c', '#2f8fe0', '#ff8ac2', '#fff'];
function puff(x, y, n, cols, pow = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = pow * (.4 + Math.random() * .8); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .5, r: 4 + Math.random() * 6, c: pick(cols), t: .6 + Math.random() * .4 }); } }
const floater = (x, y, text) => floaters.push({ x, y, text, t: 1.1 });
const kidMarbles = () => Object.keys(kid().done).length;
const starsIn = (r) => { if (!LESSONS[r]) return ''; const n = LESSONS[r].reduce((s, l) => s + (kid().done[l.id] || 0), 0); return n ? n + '/' + LESSONS[r].length * 3 : ''; };
const roomDone = (r) => LESSONS[r] && LESSONS[r].every((l) => kid().done[l.id]);
const trophies = () => OPEN_NOW.filter(roomDone);
const nextRoom = () => OPEN_NOW.find((r) => !roomDone(r)) || '';
// a room opens when the one before it is done; a room a child already started stays open, even if a new room now comes before it
const opens = (r) => OPEN_NOW.includes(r) && (kid().open || r === OPEN_NOW[0] || roomDone(OPEN_NOW[OPEN_NOW.indexOf(r) - 1]) || kid().seen[r] || LESSONS[r].some((l) => kid().done[l.id]));
const nextLesson = (r) => LESSONS[r].findIndex((l) => !kid().done[l.id]);

function enterRoom(k, at) {
  inRoom = k; T = roomThings(k); grid = null; goal = route = null; bits = []; floaters.length = 0; fly = [];
  const s = at || ROOMS[k].start; Object.assign(P, { x: s.x, y: s.y, vx: 0, vy: 0, moving: false, dir: 'front', hurt: 0, stuck: 0 }); cam.snap = true;
}
function goHall(at) {
  hideCard(); L = null; mode = 'hall'; sheetsOff(); enterRoom('hall', at); showHud(); say(nextRoom() ? `Let's go to ${ROOM_NAMES[nextRoom()]}!` : 'You fixed every room!');
}

// ---------- a lesson ----------
function startLesson(r, i) {
  const l = LESSONS[r][i]; hush(); for (const id of ['done', 'lessons', 'paused']) $(id).hidden = true;
  L = { room: r, i, l, n: 0, puzzles: [], first: 0, earned: 0, yay: 0, munch: null, lit: -1, bag: hideBag(r, i), drop: 0, time: 0 };
  L.p = newPuzzle(); mode = 'play'; enterRoom(r, spotFor(L.p) || undefined); P.hearts = 5; showHud(); drawHearts(); showCard();
  say(lessonIntro(l) + (touchy && !save.guided ? '|Tap where you want Fip to go!' : ''));
}
function newPuzzle() {
  const p = makePuzzle(L.room, L.l, L.n); p.st = STATIONS[L.n % STATIONS.length]; p.tb = p.kind === 'left' ? TABLES[1] : TABLES[0]; // Ellie eats the grapes; Percy's table, the one nearer the small numbers, has the rest, so the plate and the answers fit on a phone together
  if (p.kind === 'frame') p.st = { x: p.st.x, y: Math.min(p.st.y, ROOMS.corner.h - 270) }; // its three number cards stand below the frame, so a station near the bottom wall moves up
  if (p.kind === 'peek') { p.shown = false; p.peek = 2.2; }
  if (p.kind === 'left') { p.eaten = 0; p.eating = .9; }
  if (p.kind === 'hop' && L) setTimeout(() => { if (L && L.p === p) { Object.assign(P, { x: tileX(p.m), y: TILEY + 20, dir: 'front' }); L.lit = p.m; cam.snap = true; } }, 0);
  grid = null; if (L) L.idle = 0;
  // Fip walks over to the next tower or plate, so the camera never has to show the whole room
  const to = spotFor(p); if (to && L.n > 0 && Math.hypot(to.x - P.x, to.y - P.y) > 120) goal = { x: to.x, y: to.y, still: 0 };
  return p;
}
const spotFor = (p) => L.room === 'class' ? rodSpot(p) : L.room === 'corner' ? { x: p.st.x, y: p.st.y + 110 } : p.kind === 'hop' ? null : p.kind === 'eat' ? { x: p.tb.x, y: p.tb.y + 90 } : { x: clamp(p.tb.x, tileX(0), tileX(lineTop(p))), y: TILEY - 70 }; // by the numbers the answer can be
const lineTop = (p) => p.kind === 'hop' ? p.m - 1 : p.kind === 'facts' ? p.c : p.m;
const tileX = (i) => TILE0 + i * TILEW;
const tileAt = (x, y) => { const i = Math.round((x - TILE0) / TILEW); return i >= 0 && i <= 20 && Math.abs(x - tileX(i)) < 30 && Math.abs(y - TILEY + 15) < 45 ? i : -1; };

// A sticker hides somewhere in every lesson, in a wiggly backpack or lunch box
const BAGS = { class: [{ x: 1380, y: 330 }, { x: 200, y: 340 }, { x: 1390, y: 700 }, { x: 60, y: 910 }, { x: 1390, y: 910 }, { x: 1100, y: 330 }, { x: 60, y: 430 }], corner: [{ x: 1100, y: 420 }, { x: 560, y: 330 }, { x: 140, y: 880 }, { x: 1150, y: 880 }, { x: 760, y: 330 }, { x: 80, y: 600 }, { x: 640, y: 880 }], lunch: [{ x: 1380, y: 330 }, { x: 760, y: 340 }, { x: 1380, y: 700 }, { x: 60, y: 900 }, { x: 760, y: 680 }, { x: 1250, y: 340 }, { x: 640, y: 700 }] };
function hideBag(r, i) { const id = LESSONS[r][i].id; return kid().stickers.includes(id) ? null : { ...BAGS[r][i], id, found: false, fly: 0 }; }
function findBag() {
  const b = L.bag; if (!b || b.found) return; b.found = true; kid().stickers.push(b.id); store(); sfx.heart(); puff(b.x, b.y - 40, 26, PARTY, 280); P.joy = 1;
  say('You found a sticker!|It goes in your sticker book.'); prize(stickerOf(b.id), 'Sticker!');
}
const stickerOf = (id) => STICKERS[Object.values(LESSONS).flat().findIndex((l) => l.id === id) % STICKERS.length];

// ---------- what can be tapped, and what it does ----------
// Each thing has a box to tap, a spot Fip walks to, and how near Fip must be to use it from where she stands.
function things() {
  const out = [], add = (x, y, w, up, down, act, o = {}) => out.push({ x, y, w, up, down, act, spot: o.spot || { x, y: y + 60 }, reach: o.reach ?? 300, k: o.k || '' });
  if (inRoom === 'hall') {
    DOORS.forEach((d, i) => { const x = 230 + i * 250; add(x, ROOMS.hall.wall, 62, 200, 30, () => openDoor(d), { spot: { x, y: ROOMS.hall.wall + 60 }, reach: 90, k: 'door' }); });
    add(230, 700, 82, 140, 10, openCubby, { spot: { x: 230, y: 590 }, reach: 130 }); add(560, 690, 90, 80, 10, openStickers, { spot: { x: 560, y: 600 }, reach: 130 });
    add(900, 700, 105, 120, 10, openTrophies, { spot: { x: 900, y: 590 }, reach: 130 }); add(855, 190, 75, 110, 0, () => say(kid().star ? 'You are the Star of the Week!' : 'Finish a room to be the Star of the Week!'), { spot: { x: 855, y: 300 }, reach: 160 });
    return out;
  }
  if (!L || mode !== 'play') return out;
  const p = L.p, b = L.bag; if (b && !b.found) add(b.x, b.y, 40, 70, 10, findBag, { spot: b, reach: 70, k: 'bag' });
  if (L.room === 'class') { rodThings(p, add); return out; }
  if (L.room === 'corner') {
    const s = p.st, front = { x: s.x, y: s.y + 110 };
    if (p.kind === 'frame') { p.cards.forEach((c, i) => add(s.x - 140 + i * 140, s.y + 170, 50, 120, 10, () => answer(c), { spot: { x: s.x - 140 + i * 140, y: s.y + 230 }, reach: 380 })); return out; }
    const two = p.kind === 'more', bx = s.x - (two ? 200 : 160), bell = s.x + (two ? 200 : 160);
    add(bx, s.y + 30, 62, 90, 10, addCube, { spot: front, reach: 380, k: 'bin' }); add(bell, s.y + 40, 44, 70, 10, ring, { spot: front, reach: 380, k: 'bell' });
    if (two) for (const [k, x] of [['a', s.x - 60], ['b', s.x + 60]]) add(x, s.y, 50, Math.max(p[k], p.have) * 22.5 + 60, 20, () => p.step === 'pick' ? pickTower(k) : takeCube(k), { spot: front, reach: 380 });
    else add(s.x, s.y, 60, Math.max(p.have, 1) * 22.5 + 60, 20, takeCube, { spot: front, reach: 380 });
    if (p.kind === 'peek') add(s.x - 160, s.y - 60, 46, 120, 0, peekAgain, { spot: front, reach: 380 });
  } else {
    const t = p.tb;
    if (p.kind === 'eat') { add(t.x, t.y - 40, p.m > 10 ? 175 : 95, 110, 20, eatOne, { spot: { x: t.x, y: t.y + 70 }, reach: 380, k: 'tray' }); add(t.x - 10, t.y - 80, 70, 120, 10, giveBack, { spot: { x: t.x, y: t.y + 70 }, reach: 380 }); add(t.x + 175, t.y - 40, 40, 60, 10, ring, { spot: { x: t.x + 140, y: t.y + 70 }, reach: 380, k: 'bell' }); }
    else for (let i = 0; i <= 20; i++) add(tileX(i), TILEY, 30, 50, 12, () => answer(i), { spot: { x: tileX(i), y: TILEY - 12 }, reach: 0, k: 'tile' });
  }
  return out;
}
const hitAt = (w) => things().filter((t) => Math.abs(w.x - t.x) < t.w && w.y > t.y - t.up && w.y < t.y + t.down).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0];
const nearFip = (t) => t.reach > 0 && Math.hypot(t.spot.x - P.x, t.spot.y - P.y) < t.reach;
function use(t) { if (mode !== 'play' && mode !== 'hall') return; wake(); if (L) L.idle = 0; P.face = t.x > P.x ? 1 : -1; t.act(); }

// ---------- the puzzles ----------
const p0 = () => L && L.p;
function addCube() {
  const p = p0(); if (!p || p.done || p.kind === 'peek' && !p.shown) return;
  const max = p.kind === 'more' ? 10 : 20, tower = p.kind === 'more' ? p.small : null;
  if (p.kind === 'more' && p.step === 'pick') { sfx.bonk(); setTask('Tap the tower with more!'); return; }
  const now = tower ? p[tower] : p.have; if (now >= max) { sfx.bonk(); return; }
  if (tower) p[tower]++; else p.have++; L.drop = 1; sfx.apple(); calmCard(); say(String(tower ? p[tower] : p.have));
  const s = p.st, h = tower ? p[tower] : p.have, X = tower === 'a' ? s.x - 60 : tower === 'b' ? s.x + 60 : h > 10 ? s.x + 18 : p.have > 10 || p.pre >= 10 ? s.x - 18 : s.x; fly.push({ k: 'cube', x0: s.x - (tower ? 200 : 160), y0: s.y - 10, x1: X, y1: s.y - ((h - 1) % 10 + 1) * 22.5, t: 0, d: .22 }); L.drop = 0;
}
function takeCube(k) {
  const p = p0(); if (!p || p.done) return; if (p.kind === 'more') { const t = p.small, base = p.base[t]; if (p[t] > base) { p[t]--; sfx.back(); say(String(p[t])); } else sfx.bonk(); return; }
  if (p.have > (p.pre || 0)) { p.have--; sfx.back(); calmCard(); say(String(p.have)); } else sfx.bonk();
}
function peekAgain() { const p = p0(); if (p && p.kind === 'peek' && !p.done) { p.peek = 1.6; sfx.tick(); } }
function pickTower(k) {
  const p = p0(); const right = p[k] > p[k === 'a' ? 'b' : 'a'];
  if (right) { sfx.flag(); puff(p.st.x + (k === 'a' ? -60 : 60), p.st.y - p[k] * 22.5, 14, PARTY, 200); p.step = 'same'; p.base = { a: p.a, b: p.b }; p.small = p.a < p.b ? 'a' : 'b'; showCard(); say(`Yes!|${p[k]} is more.|Make them the same!|Add cubes to the small tower.`); }
  else wrong(p, 'Count both towers!');
}
function ring() {
  const p = p0(); if (!p || p.done) return; L.ding = .3; sfx.flag();
  if (p.kind === 'peek' && !p.shown) return;
  if (p.kind === 'more') { if (p.step === 'pick') return; const big = p.small === 'a' ? 'b' : 'a'; return p.a === p.b ? solve(p) : wrong(p, p[p.small] > p[big] ? 'Too many! Count them!' : 'Not the same yet! Count them!'); }
  if (p.kind === 'eat') { if (p.have === p.n) return solve(p); return wrong(p, p.have > p.n ? 'Too many! Count them!' : 'Too few! Count them!'); }
  if (!p.have) { say("Let's put some cubes on first!"); return; }
  if (p.have === p.n) solve(p); else wrong(p, p.have > p.n ? 'Too many! Count them!' : 'Too few! Count them!');
}
function eatOne() {
  const p = p0(); if (!p || p.done || p.have <= 0) return sfx.bonk(); p.have--; L.munch = { who: 'percy', t: .7 }; sfx.chomp(); calmCard();
  const t = p.tb; fly.push({ k: 'snack', s: p.snack, x0: t.x, y0: t.y - 60, x1: t.x - 10, y1: t.y - 115, t: 0, d: .35 }); say(String(p.m - p.have));
}
function giveBack() { const p = p0(); if (!p || p.done || p.kind !== 'eat' || p.have >= p.m) return sfx.bonk(); p.have++; sfx.back(); calmCard(); say(String(p.m - p.have)); }
function answer(v) {
  const p = p0(); if (!p || p.done) return;
  if (ROD_KINDS.includes(p.kind)) { if (!rodsReady(p)) return say('Lay the rods first!'); return v === p.ans ? solve(p) : wrong(p, 'Count along the rods!'); }
  if (p.kind === 'left' && p.eaten < p.k) return; // let Ellie finish eating first
  if (v === p.ans) solve(p); else wrong(p, p.kind === 'frame' ? 'Count the empty spots!' : p.kind === 'hop' ? 'Count each hop!' : 'Count what is left!');
}
function solve(p) {
  p.done = true; const clean = p.tries === 0, k = kid(); k.seen['how' + p.kind] = true;
  if (clean) { L.first++; k.skill[L.room] = clamp((k.skill[L.room] ?? 0) + (k.skill[L.room] < 2 ? 1 : .5), 0, TOPSTEP); }
  tally(clean); addCoins(clean ? 5 : 3); const at = where(p); floater(at.x, at.y - 80, '+' + (clean ? 5 : 3));
  store(); hush(); sfx.yes(); P.joy = 1.2; puff(at.x, at.y - 40, 34, PARTY, 330); L.yay = 1.5;
  hint = 0; showCard(true); $('card').classList.add('yes'); setTask(pick(['Yes!', 'Great!', 'Super!', 'Wow!']));
  say(pick(PRAISE) + '|' + solvedWords(p));
  setTimeout(() => { if (!L || L.p !== p) return; L.puzzles.push(p); L.n++; if (L.n >= PER_LESSON) return finish(); L.p = newPuzzle(); L.lit = -1; showCard(); say(askOf(L.p)); }, 2300);
}
function solvedWords(p) {
  if (ROD_KINDS.includes(p.kind)) return rodSolved(p);
  switch (p.kind) {
    case 'build': case 'peek': case 'teen': case 'on': return `${p.n}!`;
    case 'more': return `${p.a} and ${p.a}.`;
    case 'frame': return `${p.k} plus ${p.ans} makes 10!`;
    case 'eat': return `${p.n}!`;
    default: return `${p.ans}!`;
  }
}
const where = (p) => L.room === 'class' ? { x: edge(p.s) + p.c * TILEW / 2, y: TILEY - 40 } : L.room === 'corner' ? { x: p.st.x, y: p.st.y - 100 } : p.kind === 'eat' ? { x: p.tb.x, y: p.tb.y - 60 } : { x: P.x, y: P.y - 60 };
let hint = 0;
function wrong(p, text) {
  p.tries++; const k = kid(); if (p.tries === 1) k.skill[L.room] = clamp((k.skill[L.room] ?? 0) - 1, 0, TOPSTEP);
  tally(false, p.kind); store(); sfx.no(); hush(); poke($('card'), 'no');
  if (!loseHeart()) return;
  showHint(p, text); say([text, hintWords(p)].filter(Boolean).join('|'));
}
function hintWords(p) { // count along with the child
  if (ROD_KINDS.includes(p.kind)) return rodsOnTop(p) ? '' : `This hole is ${p.c} long.`;
  const n = p.kind === 'more' ? Math.max(p.base.a, p.base.b) : p.kind === 'eat' ? p.n : p.kind === 'frame' ? p.ans : p.ans ?? p.n;
  if (['build', 'peek', 'teen', 'on'].includes(p.kind)) return `This tower needs ${p.n}.`;
  if (p.kind === 'more') return p.step === 'pick' ? '' : `Make both towers ${n}.`;
  if (p.kind === 'eat') return `This plate needs ${p.n}.`;
  return '';
}
function loseHeart() {
  P.hearts--; P.hurt = 1.4; drawHearts(P.hearts);
  if (P.hearts > 0) return true;
  mode = 'over'; $('iris').hidden = false; hideCard();
  setTimeout(() => { $('iris').hidden = true; if (mode !== 'over' || !L) return; P.hearts = 5; drawHearts(); L.p = newPuzzle(); mode = 'play'; showCard(); say(askOf(L.p)); }, 1600);
  return false;
}
// what the grown-ups see: right and wrong answers per room, and which kinds were tricky
function tally(ok, kind) {
  const s = kid().stats[L.room] ||= { right: 0, wrong: 0, tricky: {}, time: 0 };
  if (ok) s.right++; else { s.wrong++; s.tricky[kind] = (s.tricky[kind] || 0) + 1; }
}
function finish() {
  mode = 'done'; hideCard(); const k = kid(), id = L.l.id, n = L.first >= PER_LESSON - 1 ? 3 : L.first >= Math.ceil(PER_LESSON / 2) ? 2 : 1, firstTime = !k.done[id];
  k.done[id] = Math.max(k.done[id] || 0, n); const whole = roomDone(L.room) && firstTime; if (whole) k.star = L.room; store(); sfx.win(); puff(P.x, P.y - 100, 60, PARTY, 480);
  showDone(n, whole);
}

// ---------- the question card ----------
const card = $('card');
function setTask(t) { if ($('task').textContent !== t) $('task').textContent = t; }
function showCard(solved) {
  const p = p0(); if (!p) return; hint = 0; card.className = ''; card.hidden = false; if (!solved) poke(card, 'in');
  $('count').hidden = true; $('eq').innerHTML = eqOf(p, solved); $('eq').classList.toggle('two', p.kind === 'facts'); setTask(taskOf(p));
}
function calmCard() { if (hint) { hint = 0; $('count').hidden = true; setTask(taskOf(p0())); } }
function hideCard() { card.hidden = true; hint = 0; }
// After a wrong answer, the amounts are laid out in rows of five and counted one by one; what was taken away is crossed out.
function showHint(p, text) {
  hint = 1; setTask(text); const n = { build: p.n, peek: p.n, teen: p.n, on: p.n, more: p.base ? Math.max(p.base.a, p.base.b) : Math.max(p.a, p.b), frame: 10, eat: p.m, left: p.m, gone: p.m, hop: p.m, facts: p.c }[p.kind] ?? p.c;
  const cross = { eat: p.m - p.n, left: p.k, gone: p.m - p.n, hop: p.k, facts: p.a, frame: 0 }[p.kind] || 0, filled = p.kind === 'frame' ? p.k : n;
  $('count').innerHTML = Array.from({ length: n }, (_, i) => { const x = p.kind === 'frame' ? i >= filled : i >= n - cross, label = p.kind === 'frame' ? (x ? i - filled + 1 : '') : x ? '' : i + 1; return `<i class="${x ? 'x' : i < 5 || i >= 10 && i < 15 ? 'a' : 'b'}" style="animation-delay:${(.3 + i * (n > 10 ? .13 : .25)).toFixed(2)}s">${label}</i>`; }).join('');
  $('count').style.gridTemplateColumns = `repeat(${Math.min(10, n)}, auto)`; $('count').hidden = false;
}
function readAloud() { const p = p0(); if (p) say(p.done ? solvedWords(p) : askOf(p)); }

// ---------- the status row ----------
function showHud() {
  $('hud').hidden = false; $('hearts').hidden = mode !== 'play'; $('coins').textContent = kid().coins; $('pause').hidden = mode !== 'play';
  const b = $('kidbadge'); const g = fit(b, 32, 32, crisp(rem() * 1.6 / 32)); g.clearRect(0, 0, 32, 32); pix(g, badgeCanvas(kid().badge), 16, 16);
}
function drawHearts(pop) { const h = $('hearts'); h.innerHTML = Array.from({ length: 5 }, (_, i) => `<svg class="${i < P.hearts ? '' : 'lost'}${pop === i ? ' pop' : ''}"><use href="#i-heart"/></svg>`).join(''); h.setAttribute('aria-label', P.hearts + ' of 5 hearts'); }
function addCoins(n) { kid().coins += n; if (L) L.earned += n; $('coins').textContent = kid().coins; }
function prize(sticker, text) { const el = $('prize'); const g = fit($('prizehat'), 28, 28, crisp(rem() * 2 / 28)); g.clearRect(0, 0, 28, 28); pix(g, keep('st' + sticker, () => stickerArt(sticker)), 14, 14); $('prizename').textContent = text; el.hidden = false; poke(el, 'up'); clearTimeout(prize.t); prize.t = setTimeout(() => el.hidden = true, 2600); }

// ---------- walking: a finger, a tap or the arrow keys ----------
let finger = null, goal = null, route = null, led = 0;
const toWorld = (sx, sy) => ({ x: (sx / cam.p - cam.ox) / PX, y: (sy / cam.p - cam.oy) / PX });
const onFip = (w) => Math.abs(w.x - P.x) < 50 && w.y > P.y - 150 && w.y < P.y + 20;
function solids() {
  const out = [...T.solid], p = p0(); if (!p || mode !== 'play') return out;
  const box = (x, y, w, d = 30) => out.push({ x0: x - w, y0: y - d, x1: x + w, y1: y + 10 });
  if (L.room === 'corner') { const s = p.st; if (p.kind === 'frame') box(s.x, s.y, 85); else { box(s.x - (p.kind === 'more' ? 200 : 160), s.y + 30, 48); box(s.x + (p.kind === 'more' ? 200 : 160), s.y + 40, 26); box(s.x, s.y, p.kind === 'more' ? 120 : 85); } }
  return out;
}
const R0 = 18, free = (x, y, list) => list.every((r) => x < r.x0 - R0 || x > r.x1 + R0 || y < r.y0 - R0 || y > r.y1 + R0);
const CELL = 30;
function findWay(a, b) {
  const list = solids(), Rm = ROOMS[inRoom], w = Math.ceil(Rm.w / CELL), h = Math.ceil(Rm.h / CELL), id = (x, y) => y * w + x, ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h && free(x * CELL + 15, y * CELL + 15, list);
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 10); for (let i = 1; i <= n; i++) if (!free(p.x + (q.x - p.x) * i / n, p.y + (q.y - p.y) * i / n, list)) return false; return true; };
  if (clear(a, b)) return [b];
  const sx = clamp(Math.floor(a.x / CELL), 0, w - 1), sy = clamp(Math.floor(a.y / CELL), 0, h - 1), from = new Int32Array(w * h).fill(-2), q = [];
  for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok(sx + i, sy + j)) { from[id(sx + i, sy + j)] = -1; q.push(id(sx + i, sy + j)); }
  let best = q[0] ?? id(sx, sy), least = 1e9;
  for (let k = 0; k < q.length; k++) {
    const n = q[k], x = n % w, y = Math.floor(n / w), d = Math.hypot(x * CELL + 15 - b.x, y * CELL + 15 - b.y); if (d < least) { least = d; best = n; } if (d < CELL) break;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j; if (ok(X, Y) && from[id(X, Y)] === -2) { from[id(X, Y)] = n; q.push(id(X, Y)); } }
  }
  const path = []; for (let n = best; n >= 0; n = from[n]) path.unshift({ x: n % w * CELL + 15, y: Math.floor(n / w) * CELL + 15 });
  if (least < CELL && free(b.x, b.y, list)) path.push(b);
  const out = []; let at = a, i = 0; while (i < path.length && out.length < 8) { let j = i; while (j + 1 < path.length && clear(at, path[j + 1])) j++; out.push(at = path[j]); i = j + 1; }
  return out.length ? out : [b];
}
function fingerDown(id, x, y) { const w = toWorld(x, y); goal = route = null; finger = { id, x, y, x0: x, y0: y, t: performance.now(), moved: false, on: onFip(w) }; }
function fingerMove(x, y) { finger.x = x; finger.y = y; if (Math.hypot(x - finger.x0, y - finger.y0) > 14) finger.moved = true; }
function fingerUp(lost) {
  const f = finger, tapped = !f.moved && performance.now() - f.t < 500; finger = route = null; if (lost || (mode !== 'play' && mode !== 'hall')) return;
  if (!tapped) return; // a drag just walks Fip
  const w = toWorld(f.x, f.y), t = hitAt(w);
  if (t) { if (nearFip(t)) return use(t); goal = { x: t.spot.x, y: t.spot.y, t, still: 0 }; return; }
  goal = { x: w.x, y: w.y, still: 0 };
}
function guide(dt) {
  if (!finger && !goal || P.stuck > 0) return [0, 0];
  let to = goal; if (finger) { if (!finger.moved && performance.now() - finger.t < 150) return [0, 0]; to = toWorld(finger.x, finger.y); if (finger.on) to.y += 40; }
  if (!route || (route.t -= dt) <= 0 || Math.hypot(route.to.x - to.x, route.to.y - to.y) > 30) route = { to: { ...to }, t: .4, way: findWay(P, to) };
  const way = route.way; while (way.length > 1 && Math.hypot(way[0].x - P.x, way[0].y - P.y) < 14) way.shift();
  const dx = way[0].x - P.x, dy = way[0].y - P.y, d = Math.hypot(dx, dy), end = way.length === 1;
  if (goal) { goal.still = Math.hypot(P.x - (goal.px ?? 1e9), P.y - (goal.py ?? 1e9)) < 5 ? goal.still + dt : (goal.px = P.x, goal.py = P.y, 0); if (goal.still > .5) return arrive(); }
  if (goal && goal.t && goal.t.reach > 0 && nearFip(goal.t) && Math.hypot(goal.x - P.x, goal.y - P.y) < 60) return arrive();
  if (end && d < (finger ? 14 : 9)) { if (goal) return arrive(); return [0, 0]; }
  if (!save.guided && (led += dt) > .8) { save.guided = true; store(); }
  const m = end ? clamp(d / 34, .3, 1) : 1; return [dx / d * m, dy / d * m];
}
function arrive() { const g = goal; goal = route = null; if (g && g.t) { const t = g.t; if (t.k === 'tile' || nearFip(t) || Math.hypot(t.spot.x - P.x, t.spot.y - P.y) < 80) use(t); } return [0, 0]; }

// ---------- every tick ----------
let hopFrom = -1;
function tick(dt) {
  clock += dt;
  for (const b of bits) { b.t -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter((b) => b.t > 0);
  for (const f of floaters) { f.t -= dt; f.y -= 60 * dt; } while (floaters.length && floaters[0].t <= 0) floaters.shift();
  for (const f of fly) f.t += dt; fly = fly.filter((f) => f.t < f.d);
  P.joy = Math.max(0, P.joy - dt);
  if (L) { L.yay = Math.max(0, L.yay - dt); L.drop = Math.max(0, L.drop - dt * 5); L.ding = Math.max(0, (L.ding || 0) - dt); if (L.munch) L.munch.t -= dt; }
  if (mode === 'play' || mode === 'hall') { const k = kid(); playedToday(); k.today.s += dt; if (L) { L.time += dt; L.idle = P.moving || finger || goal ? 0 : (L.idle || 0) + dt; } }
  if (mode !== 'play' && mode !== 'hall') return;
  const p = p0(); if (p && ROD_KINDS.includes(p.kind)) rodTick(p, dt);
  if (p && p.kind === 'peek' && p.peek > 0 && (p.peek -= dt) <= 0) { if (!p.shown) { p.shown = true; showCard(); say(askOf(p)); } }
  if (p && p.kind === 'left' && p.eaten < p.k && (p.eating -= dt) <= 0) { p.eaten++; p.eating = .55; L.munch = { who: 'ellie', t: .5 }; sfx.chomp(); const t = p.tb; fly.push({ k: 'snack', s: p.snack, x0: t.x, y0: t.y - 60, x1: t.x + 20, y1: t.y - 110, t: 0, d: .35 }); }
  P.hurt = Math.max(0, P.hurt - dt); P.stuck = Math.max(0, P.stuck - dt);
  let wx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), wy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (wx || wy) goal = null; else [wx, wy] = guide(dt); if (mode !== 'play' && mode !== 'hall') return;
  const m = Math.hypot(wx, wy); if (m > 1) { wx /= m; wy /= m; }
  const k = Math.min(1, dt * 14); P.vx += (wx * 250 - P.vx) * k; P.vy += (wy * 225 - P.vy) * k; P.moving = m > .15;
  if (P.moving) { P.run += Math.hypot(P.vx, P.vy) * dt / 24; if (Math.abs(wx) > Math.abs(wy) * .75) { P.dir = 'side'; P.face = wx > 0 ? 1 : -1; } else P.dir = wy > 0 ? 'front' : 'back'; }
  const list = solids();
  if (free(P.x + P.vx * dt, P.y, list)) P.x += P.vx * dt; else P.vx = 0;
  if (free(P.x, P.y + P.vy * dt, list)) P.y += P.vy * dt; else P.vy = 0;
  // on the number line, every tile Fip passes is counted out loud
  if (p && (p.kind === 'hop' || L.room === 'lunch' && p.kind !== 'eat' || L.room === 'class' && rodsOnTop(p))) { const i = tileAt(P.x, P.y); if (i >= 0 && i !== L.lit) { L.lit = i; if (p.kind === 'hop' && !p.done) { sfx.tick(); say(String(i)); } } }
  const b = L && L.bag; if (b && !b.found && Math.hypot(b.x - P.x, b.y - P.y) < 60) findBag();
}

// ---------- drawing ----------
function keepInView() {
  const b = { x0: P.x - 50, x1: P.x + 50, y0: P.y - 150, y1: P.y + 20 }, add = (x0, y0, x1, y1) => { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); };
  const p = p0(); if (!p || mode !== 'play') return b;
  if (L.room === 'class') rodView(p, add);
  else if (L.room === 'corner') { const s = p.st, top = clamp(Math.max(p.n || 0, p.a || 0, p.b || 0, p.have || 0, 5), 5, 10); add(s.x - 240, s.y - top * 22.5 - 90, s.x + 240, s.y + (p.kind === 'frame' ? 200 : 60)); }
  else if (p.kind === 'eat' || p.kind === 'left' && p.eaten < p.k) { const t = p.tb; add(t.x - 220, t.y - 230, t.x + 220, t.y + 30); }
  else if (p.kind === 'hop') { add(tileX(Math.max(0, p.m - 6)) - 40, TILEY - 60, tileX(p.m) + 40, TILEY + 20); add(P.x - 230, TILEY - 60, P.x + 230, TILEY + 20); }
  else { // the numbers the answer can be, from 0 up, always in sight; the table too, unless that would make them too small to tap
    const t = p.tb, x0 = tileX(0) - 40, x1 = Math.max(tileX(lineTop(p)) + 40, x0 + 300); add(x0, TILEY - 60, x1, TILEY + 20);
    if (Math.max(b.x1, t.x + 200) - Math.min(b.x0, t.x - 200) < (W - 16) / (S * .62)) add(t.x - 200, t.y - 125, t.x + 200, t.y); }
  return b;
}
function frame() {
  const Rm = ROOMS[inRoom], z = mode === 'title' ? 1.3 : 1; let n = Math.max(1, Math.round(S * z / PX * dpr));
  let tx = P.x, ty = P.y - 60; const mid = H > W ? .54 : .56;
  if (mode === 'play') {
    const b = keepInView(), top = card.hidden ? 8 : card.offsetTop + card.offsetHeight + 8, u = () => n / dpr * PX, least = Math.max(1, Math.round(S * .5 / PX * dpr));
    while (n > least && (b.x1 - b.x0 > (W - 16) / u() || b.y1 - b.y0 > (H - top - 10) / u())) n--;
    tx = (b.x0 + b.x1) / 2; ty = (b.y0 + b.y1) / 2 - (top - 8) / 2 / u() + (H * (mid - .5)) / u();
  }
  const p = n / dpr, w = Math.ceil(W / p) + 1, h = Math.ceil(H / p) + 1, vw = w / PX, vh = h / PX;
  const hud = mode === 'hall' || mode === 'menu' ? ($('hud').offsetHeight || 0) / (p * PX) : 0; // in the hallway the status row may sit above the wall, so the door signs stay clear
  tx = vw >= Rm.w ? Rm.w / 2 : clamp(tx, vw / 2, Rm.w - vw / 2); ty = vh >= Rm.h ? Rm.h / 2 + 20 : clamp(ty, vh * mid - hud, Rm.h - vh * (1 - mid));
  if (cam.snap) { cam.x = tx; cam.y = ty; cam.snap = false; } cam.x += (tx - cam.x) * cam.k; cam.y += (ty - cam.y) * cam.k;
  fit(cv, w, h, p); const ox = Math.round(w / 2 - cam.x * PX), oy = Math.round(h * mid - cam.y * PX); Object.assign(cam, { ox, oy, p });
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#5a3818'; cx.fillRect(0, 0, w, h);
  cx.setTransform(PX, 0, 0, PX, ox, oy); pix(cx, floorArt(inRoom), 0, 0);
  const list = T.list.map((t) => [t.y, t.f]);
  if (L && mode !== 'title') paintLesson(list);
  list.push([P.y, () => { if (P.hurt > 0 && Math.floor(clock * 14) % 2) return; shade(cx, P.x, P.y, 24, 4); cx.save(); cx.translate(P.x, P.y); paintFox(cx, { dir: P.dir, face: P.face, run: P.run, moving: P.moving, joy: P.joy > 0 || mode === 'done', t: clock, hat: kid().hat, outfit: kid().outfit }); cx.restore(); }]);
  list.sort((a, b) => a[0] - b[0]); for (const [, f] of list) f(cx);
  for (const f of fly) { const k = f.t / f.d, x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 90; if (f.k === 'cube') paintCube(cx, x, y, 0); else if (f.k === 'rod') paintRod(cx, f.n, x, y); else paintSnack(cx, f.s, x, y); }
  if (mode === 'play' || mode === 'hall') paintPointer(cx);
  if (mode === 'play') paintShowMe(cx);
  for (const b of bits) { cx.globalAlpha = Math.min(1, b.t * 3); const q = b.r > 7 ? 3 : 2; cx.fillStyle = b.c; cx.fillRect(Math.round(b.x * PX) / PX, Math.round(b.y * PX) / PX, q / PX, q / PX); }
  for (const f of floaters) { cx.globalAlpha = Math.min(1, f.t * 2); pix(cx, words(f.text, '#ffc928', INK, 1), f.x, f.y); } cx.globalAlpha = 1;
}
// the lesson's own things: stations with towers, trays on the tables, the sticker bag
function paintLesson(list) {
  const p = L.p, put = (y, f) => list.push([y, f]), b = L.bag;
  if (b && !b.found) put(b.y, (g) => { const wig = calm ? 0 : Math.sin(clock * 9) * (Math.sin(clock * 1.3) > .3 ? 1 : 0); g.save(); g.translate(b.x, b.y); g.rotate(wig * .12); shade(g, 0, 0, 20, 3); pix(g, keep('bag' + L.room, () => bagArt(L.room === 'lunch')), 0, 0); g.restore(); });
  if (L.room === 'class') paintRack(put, p);
  else if (L.room === 'corner') {
    STATIONS.forEach((s, i) => { if (i < L.n) { const q = L.puzzles[i]; if (q) put(s.y, (g) => paintDoneTower(g, q, s)); } else if (i > L.n) put(s.y, (g) => paintToppled(g, s, i)); });
    paintStation(put, p, p.st);
  } else {
    const t = p.tb, z = t.y + 1;
    if (p.kind === 'eat') { put(z, (g) => paintTray(g, t.x, t.y - 40, p.have, p.snack, p.m - p.have, hint ? p.n : -1)); put(z, (g) => paintBell(g, t.x + 175, t.y - 40, L.ding > 0)); }
    else if (p.kind === 'left') put(z, (g) => paintTray(g, t.x, t.y - 40, p.m - p.eaten, p.snack, p.eaten));
    else if (p.kind === 'gone') put(z, (g) => paintTray(g, t.x, t.y - 40, p.n, p.snack, p.m - p.n));
    else if (p.kind === 'facts') put(z, (g) => { paintTray(g, t.x, t.y - 40, p.c, p.snack, 0); });
    if (p.kind === 'hop') put(TILEY - 40, (g) => { pix(g, plate(60, 18), tileX(p.m), TILEY - 120); pix(g, words('Start', INK, null, 1), tileX(p.m), TILEY - 122); });
  }
}
function paintStation(put, p, s) {
  const y = s.y;
  if (p.kind === 'frame') { put(y, (g) => paintFrame(g, s.x, y, p.done ? 10 : p.k, p.done ? p.k : -1)); p.cards.forEach((c, i) => put(y + 170, (g) => paintEasel(g, s.x - 140 + i * 140, y + 170, c))); return; }
  const two = p.kind === 'more', bx = s.x - (two ? 200 : 160), bell = s.x + (two ? 200 : 160);
  put(y + 30, (g) => paintBin(g, bx, y + 30)); put(y + 40, (g) => paintBell(g, bell, y + 40, L.ding > 0));
  if (p.kind === 'peek') put(y - 60, (g) => paintEasel(g, s.x - 160, y - 60, '', { dots: p.peek > 0 || p.done ? p.n : 0, hidden: !(p.peek > 0 || p.done) }));
  else if (!two) put(y - 60, (g) => paintEasel(g, s.x - 160, y - 60, p.n));
  const drop = L.drop * 60, glowAt = hint && p.have > p.n && !two ? p.n : -1;
  if (two) for (const [k, x] of [['a', s.x - 60], ['b', s.x + 60]]) put(y, (g) => { paintBase(g, x, y + 10); paintTower(g, x, y, p[k]); });
  else put(y, (g) => {
    paintBase(g, s.x, y + 10); const a = Math.min(10, p.have), c = p.have - a;
    if (p.have > 10 || p.pre >= 10) { paintTower(g, s.x - 18, y, a, 0, glowAt, p.pre >= 10 ? '10' : ''); if (c) { g.save(); g.translate(0, -drop * (p.have > 10 ? 1 : 0)); paintTower(g, s.x + 18, y, c, 10, glowAt >= 0 ? glowAt - 10 : -1); g.restore(); } }
    else { paintTower(g, s.x, y, Math.max(0, a - 1), 0, glowAt); if (a) { g.save(); g.translate(0, -drop); paintTower(g, s.x, y - (a - 1) * 22.5, 1, a - 1, glowAt >= 0 && a - 1 >= glowAt ? 0 : -1); g.restore(); } }
    if (p.kind === 'on' && p.pre) pix(g, plate(26, 14), s.x - 50, y - p.pre * 22.5 + 12), pix(g, words(p.pre, INK, null, 1), s.x - 50, y - p.pre * 22.5 + 10);
  });
}
const bagArt = (box) => { const s = new Art(30, 30); if (box) { s.part(s.rr(2, 10, 27, 28, 3), '#3a86ea', '#8cc2ff', '#2458a8', INK, 2); s.part(s.rr(10, 4, 19, 11, 2), '#2458a8', null, null, INK); s.part(s.rect(4, 16, 25, 17), '#ffc928'); } else { s.part(s.rr(3, 6, 26, 28, 6), '#ef5a4a', '#ff9d8f', '#a8231f', INK, 2); s.part(s.rr(7, 16, 22, 26, 3), '#d8402f', null, null, INK); s.draw(INK, [[10, 6], [12, 2], [17, 2], [19, 6]]); } return s.done(15, 29); };
const paintDoneTower = (g, q, s) => { s = q.st || s; paintBase(g, s.x, s.y + 10); const n = q.kind === 'frame' ? 10 : q.kind === 'more' ? q.a : q.n; if (n > 10) { paintTower(g, s.x - 18, s.y, 10); paintTower(g, s.x + 18, s.y, n - 10, 10); } else paintTower(g, s.x, s.y, n); };
const paintToppled = (g, s, i) => { const r = seeded(i * 31 + 7); for (let j = 0; j < 7; j++) paintCube(g, s.x - 90 + r() * 180, s.y - 10 + r() * 40, Math.floor(r() * 4)); };
// a soft arrow to the next thing to do, and a paw print where Fip is walking
function paintPointer(g) {
  const to = finger ? (finger.moved || !finger.on ? toWorld(finger.x, finger.y) : null) : goal;
  if (to && Math.hypot(to.x - P.x, to.y - P.y) > 60) { pawPrint(g, to.x + 2.5, to.y + 2.5, '#1c4a14'); pawPrint(g, to.x, to.y, '#ffffff'); }
  if (P.moving || finger) return; const t = nextThing(); if (!t) return;
  const d = Math.hypot(t.x - P.x, t.y - P.y); if (d < 220) return; const a = Math.atan2(t.y - 40 - (P.y - 60), t.x - P.x), b = calm ? 0 : Math.sin(clock * 5) * 6;
  arrow(g, P.x + Math.cos(a) * (70 + b), P.y - 60 + Math.sin(a) * (70 + b), a, 1);
}
// Show me: in Snack Time a bouncing arrow points at what to tap, at once the first time a child meets a kind of question,
// and again whenever they wait. Taking away is new to most five-year-olds, and "give the extras" or "hop to the answer" is not enough on its own.
function showMe() {
  const p = p0(); if (!L || L.room !== 'lunch' || !p || p.done || mode !== 'play') return null;
  if (L.idle < (kid().seen['how' + p.kind] ? 6 : 1.2) || L.yay > 0) return null;
  const t = p.tb;
  if (p.kind === 'eat') {
    if (p.have > p.n) { const i = p.have - 1, f = Math.floor(i / 10), j = i % 10; return { x: t.x - (p.m > 10 ? 165 : 82.5) + 25 + f * 165 + (j % 5) * 30, y: t.y - 150 + Math.floor(j / 5) * 30 }; } // the last snack on the plate
    if (p.have < p.n) return { x: t.x - 10, y: t.y - 190 }; // Percy has one too many: tap him to get it back
    return { x: t.x + 175, y: t.y - 125 }; // the bell
  }
  if (p.kind === 'left' && p.eaten < p.k) return null; // Ellie is still eating
  return { from: 0, to: lineTop(p) }; // the answer is a number on the floor, between 0 and where the question starts; // no arrow here, as an arrow over one number would look like the answer
}
function paintShowMe(g) {
  const m = showMe(); if (!m) return; const b = calm ? 0 : Math.abs(Math.sin(clock * 4)) * 12;
  if (m.to === undefined) return arrow(g, m.x, m.y - b, Math.PI / 2, 1);
  const x0 = tileX(m.from) - 36, x1 = tileX(m.to) + 36, y0 = TILEY - 50, y1 = TILEY + 10, r = 7.5; // a glowing frame round the numbers to choose from
  g.globalAlpha = calm ? 1 : .8 + .2 * Math.sin(clock * 5); g.fillStyle = INK; g.fillRect(x0 - r, y0 - r, x1 - x0 + 2 * r, r); g.fillRect(x0 - r, y1, x1 - x0 + 2 * r, r); g.fillRect(x0 - r, y0, r, y1 - y0); g.fillRect(x1, y0, r, y1 - y0);
  g.fillStyle = '#ffc928'; g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, 5); g.fillRect(x0 - 5, y1, x1 - x0 + 10, 5); g.fillRect(x0 - 5, y0, 5, y1 - y0); g.fillRect(x1, y0, 5, y1 - y0); g.globalAlpha = 1;
}
function nextThing() {
  if (inRoom === 'hall') { const r = nextRoom(); if (!r) return null; const i = DOORS.indexOf(r); return { x: 230 + i * 250, y: ROOMS.hall.wall + 40 }; }
  const p = p0(); if (!p || p.done) return null; if (L.room === 'class') return rodsReady(p) && rodsOnTop(p) ? { x: P.x, y: TILEY } : { x: edge(p.s) + 80, y: rackY(0) }; if (L.room === 'corner') return { x: p.st.x, y: p.st.y };
  if (p.kind === 'eat') return { x: p.tb.x, y: p.tb.y }; return p.kind === 'hop' ? null : { x: P.x, y: TILEY };
}
