// ---------- the Classroom: adding with Mr. Bucky's number rods on the floor number line ----------
// A rod is as long as its number: the 3 rod covers three tiles. Holes in the line are filled with rods,
// and rods laid end to end from 0 show where a sum lands.
const ROD_KINDS = ['lay', 'plus', 'three', 'gap', 'make'];
const ROD_INK = [null, ['#ff8ac2', '#ffc4de', '#c8508a'], ['#ef5a4a', '#ff9d8f', '#a8231f'], ['#8fd06a', '#c2f0a0', '#4f9a35'], ['#c98ad8', '#e8b8f2', '#8a4fa0'], ['#ffc928', '#fff08a', '#d08d12'],
  ['#3faa3e', '#8fe06a', '#27793a'], ['#6a7a8c', '#9aaabb', '#3e4a58'], ['#a8683a', '#d8955e', '#6e3e1c'], ['#3a86ea', '#8cc2ff', '#2458a8'], ['#ff8a2b', '#ffb45e', '#c45a14']];
const SEG = TILEW * PX, RODY = TILEY - 19, ONTOP = TILEY - 62; // art pixels per unit; a rod in a hole, and a rod lying just above the line
const edge = (i) => tileX(i) + TILEW / 2; // where tile i ends and tile i + 1 begins
const rodSum = (a) => a.reduce((s, n) => s + n, 0);
const rackY = (i) => TILEY - 180 - i * 48;
const rodsOnTop = (p) => p.kind === 'plus' || p.kind === 'three';

function rodArt(n) {
  const w = Math.round(n * SEG), s = new Art(w + 2, 17), [a, b, c] = ROD_INK[n];
  s.part(s.rr(1, 1, w, 14, 3), a, b, c, INK, 2);
  for (let i = 1; i < n; i++) { const x = 1 + Math.round(i * SEG); fill(s, x, 3, x, 12, c); }
  return s.done(1, 8);
}
function holeArt(n) {
  const w = Math.round(n * SEG), s = new Art(w + 2, 20);
  s.part(s.rr(1, 2, w, 17, 3), '#4a2e14', null, '#2e1a08', INK);
  for (let x = 6; x < w - 4; x += 17) s.draw('#6e4a28', [[x, 6], [x + 4, 9], [x + 2, 13]]);
  return s.done(1, 17);
}
const paintRod = (g, n, x, y, u = TILEW) => { pix(g, keep('rod' + n, () => rodArt(n)), x, y); pix(g, words(n, '#ffffff', INK, 1), x + n * u / 2, y); }; // u: how wide one unit is where it is drawn

function rollRods(kind, lo, hi) {
  const N = () => rnd(lo, hi), at = (c) => rnd(0, 20 - c);
  if (kind === 'lay') { const c = N(); return { c, s: at(c), rack: cardsFor(c, 1, 10), laid: [], key: 'lay' + c }; }
  if (kind === 'plus') { const c = N(), a = rnd(Math.max(1, c - 10), Math.min(10, c - 1)); return { c, s: 0, ans: c, rack: [a, c - a], laid: [], used: [false, false], key: 'plus' + a + c }; }
  if (kind === 'three') { const c = Math.max(3, N()), a = rnd(1, c - 2), b = rnd(1, c - a - 1); return { c, s: 0, ans: c, rack: [a, b, c - a - b], laid: [], used: [false, false, false], key: 'three' + a + b + c }; }
  if (kind === 'gap') { const c = Math.max(2, N()), a = rnd(1, c - 1); return { c, a, s: at(c), rack: cardsFor(c - a, 1, 10), laid: [a], fixed: 1, key: 'gap' + a + c }; }
  if (kind === 'make') {
    const c = Math.max(2, N()), a = rnd(1, c - 1), r = new Set([a, c - a]);
    for (let n = 0; r.size < Math.min(4, c - 1) && n < 40; n++) r.add(rnd(1, c - 1));
    return { c, s: at(c), rack: shuffle([...r]), laid: [], key: 'make' + c };
  }
}

// Tapping a rod on the rack lays it in the hole, or end to end from 0.
function layRod(i) {
  const p = p0(); if (!p || p.done || p.flash) return;
  const n = p.rack[i];
  if (p.used) { if (p.used[i]) return sfx.bonk(); p.used[i] = true; }
  const from = p.s + rodSum(p.laid);
  fly.push({ k: 'rod', n, x0: edge(p.s), y0: rackY(i), x1: edge(from), y1: rodsOnTop(p) ? ONTOP : RODY, t: 0, d: .3 });
  p.laid.push(n); p.land = .3; sfx.apple(); calmCard(); showEq(p);
  const have = rodSum(p.laid);
  if (p.used) {
    if (p.used.every(Boolean)) { setTask(taskOf(p)); say('Where do the rods end?|Hop to the answer!'); } else say(String(have));
    return;
  }
  if (have === p.c) return solve(p);
  if (have < p.c && p.kind === 'make') { say(String(have)); return; }
  p.flash = 1; // a wrong rod shows where it sticks out, then goes back to the rack
  wrong(p, have > p.c ? (p.kind === 'make' ? 'Too long! Try another rod.' : 'Too long! Try a shorter rod.') : 'Too short! Try a longer rod.');
}
function takeRod() {
  const p = p0(); if (!p || p.done || p.flash || p.laid.length <= (p.fixed || 0)) return sfx.bonk();
  p.laid.pop(); sfx.back(); calmCard(); showEq(p); say(String(rodSum(p.laid)));
}
function rodTick(p, dt) {
  if (p.land > 0) p.land -= dt;
  if (p.flash && (p.flash -= dt) <= 0) { p.flash = 0; if (!p.done) { p.laid.pop(); showEq(p); } }
}
const showEq = (p) => { $('eq').innerHTML = eqOf(p, p.done); };

// what can be tapped in the Classroom
function rodThings(p, add) {
  const x0 = edge(p.s), spot = rodSpot(p);
  p.rack.forEach((n, i) => { if (!p.used || !p.used[i]) add(x0 + n * TILEW / 2, rackY(i) + 20, n * TILEW / 2 + 10, 45, 15, () => layRod(i), { spot, reach: 2000, k: 'rod' }); });
  if (p.kind === 'make') add(x0 + p.c * TILEW / 2, TILEY, p.c * TILEW / 2, 50, 12, takeRod, { spot, reach: 2000 });
  if (p.used && p.used.every(Boolean)) for (let i = 0; i <= 20; i++) add(tileX(i), TILEY, 30, 50, 12, () => answer(i), { spot: { x: tileX(i), y: TILEY - 12 }, reach: 0, k: 'tile' });
}
const rodSpot = (p) => ({ x: Math.max(60, edge(p.s) - 60), y: TILEY - 60 });
const rodsReady = (p) => !p.used || p.used.every(Boolean);
function rodView(p, add) {
  const x0 = edge(p.s), long = Math.max(p.c, ...p.rack, rodSum(p.laid));
  add(x0 - 110, rackY(p.rack.length - 1) - 40, x0 + long * TILEW + 40, TILEY + 25);
}

// The line on the Classroom floor, its hole, and the rods
function paintClassLine(g) {
  const p = L && L.room === 'class' && mode !== 'title' ? L.p : null, hole = p && !rodsOnTop(p) ? [p.s + 1, p.s + p.c] : [99, -1];
  for (let i = 0; i <= 20; i++) if (i < hole[0] || i > hole[1]) paintTile(g, tileX(i), TILEY, i, L && L.room === 'class' && L.lit === i);
  if (!p) return;
  if (!rodsOnTop(p)) { pix(g, keep('hole' + p.c, () => holeArt(p.c)), edge(p.s), TILEY); if (!p.done) { pix(g, plate(30, 18), edge(p.s) + p.c * TILEW / 2, TILEY - 78); pix(g, words(p.c, INK, null, 1), edge(p.s) + p.c * TILEW / 2, TILEY - 79); } }
  let x = edge(p.s); const y = rodsOnTop(p) ? ONTOP : RODY;
  p.laid.forEach((n, i) => { const last = i === p.laid.length - 1; if (!(last && p.land > 0)) { if (!(last && p.flash && Math.floor(clock * 8) % 2)) paintRod(g, n, x, y); } x += n * TILEW; });
}
function paintRack(put, p) {
  const x0 = edge(p.s);
  p.rack.forEach((n, i) => { if (p.used && p.used[i]) return; const y = rackY(i); put(y, (g) => { shade(g, x0 + n * TILEW / 2, y + 12, Math.round(n * SEG / 2) + 2, 3); paintRod(g, n, x0, y); }); });
}

// The room: a chalkboard, classmates at their desks, the teacher's desk
const chalkboardArt = () => { const s = new Art(150, 66); s.part(s.rr(1, 1, 148, 58, 2), '#a8683a', '#d8955e', '#6e3e1c', INK, 2); s.part(s.rect(6, 6, 143, 53), '#2f5d46'); s.part(s.rr(20, 57, 130, 64, 1), '#a8683a', '#d8955e', '#6e3e1c', INK); s.dot('#ffffff', [40, 60], [41, 60], [60, 60]); return s.done(75, 65); };
const pupilDeskArt = () => { const s = new Art(60, 30); for (const x of [6, 50]) s.part(s.rect(x, 10, x + 3, 29), '#8a5a2a', null, null, INK); s.part(s.rr(1, 2, 58, 12, 2), '#e4b170', '#f7cd8f', '#a86c30', INK, 2); return s.done(30, 29); };
const bigDeskArt = () => { const s = new Art(110, 44); s.part(s.rr(1, 10, 108, 42, 2), '#a8683a', '#d8955e', '#6e3e1c', INK, 2); s.part(s.rr(1, 4, 108, 14, 2), '#c98f4a', '#e9b97a', '#8a5a2a', INK); s.part(s.ell(18, -2, 30, 9), '#ef5a4a', '#ff9d8f', '#a8231f', INK); s.draw('#3f7a2a', [[24, -2], [26, -5]]); s.part(s.rr(70, 0, 96, 6, 1), '#ffffff', null, '#c9c2b2', INK); return s.done(55, 43); };
const CLASSMATES = [{ who: 'tilly', x: 360 }, { who: 'dot', x: 560 }, { who: 'mags', x: 760 }, { who: 'ellie', x: 960 }];
function classThings(put, block) {
  put(0, (g) => { pix(g, keep('win', windowArt), 330, 150); pix(g, keep('win', windowArt), 1240, 150); pix(g, keep('clock', clockArt), 1030, 70); pix(g, keep(['door', 'class', true, false].join(), () => doorArt('class', true, false)), 120, ROOMS.class.wall); });
  put(0, (g) => { pix(g, keep('chalk', chalkboardArt), 700, 215); pix(g, words('2 + 3 = 5', '#ffffff', null, 1), 700, 178); });
  for (const c of CLASSMATES) {
    const y = 430; put(y - 40, (g) => c.who === 'mags' ? paintMagpie(g, c.x, y - 30, 1) : paintKid(g, c.who, c.x, y - 35, { face: c.x < 700 ? 1 : -1, joy: L && L.yay > 0 }));
    put(y, (g) => { shade(g, c.x, y, 30, 3); pix(g, keep('desk', pupilDeskArt), c.x, y); }); block(c.x, y, 80, 60);
  }
  put(470, (g) => { shade(g, 1250, 470, 56, 4); pix(g, keep('bigdesk', bigDeskArt), 1250, 470); }); block(1250, 470, 140, 60);
  put(2, paintClassLine);
}

// Words for the question card and the storyteller
function rodEq(p, solved, g, o, q) {
  switch (p.kind) {
    case 'lay': return `${o('Fill')}${g(p.c)}`;
    case 'plus': return `${g(p.rack[0])}${o('+')}${g(p.rack[1], 'b')}${o('=')}${solved ? g(p.c, 'c') : q}`;
    case 'three': return `${g(p.rack[0])}${o('+')}${g(p.rack[1], 'b')}${o('+')}${g(p.rack[2])}${o('=')}${solved ? g(p.c, 'c') : q}`;
    case 'gap': return `${g(p.a)}${o('+')}${solved ? g(p.c - p.a, 'b') : q}${o('=')}${g(p.c, 'c')}`;
    case 'make': { const parts = p.laid.map((n) => g(n, 'b')); if (!solved) parts.push(q); if (parts.length < 2) parts.push(q); return `${parts.join(o('+'))}${o('=')}${g(p.c, 'c')}`; }
  }
}
const rodTask = (p) => ({ lay: 'Which rod fills the hole?', gap: 'Which rod fills the rest?', make: 'Fill the hole with rods!' })[p.kind] || (rodsReady(p) ? 'Where do the rods end?' : 'Tap the rods to lay them!');
function rodAsk(p) {
  switch (p.kind) {
    case 'lay': return `This hole is ${p.c} long.|Which rod fills it?`;
    case 'plus': return rodsReady(p) ? 'Where do the rods end?|Hop to the answer!' : `What is ${p.rack[0]} plus ${p.rack[1]}?|Lay the rods, then hop to where they end!`;
    case 'three': return rodsReady(p) ? 'Where do the rods end?|Hop to the answer!' : 'Add all three rods!|Lay the rods, then hop to where they end!';
    case 'gap': return `This hole is ${p.c} long.|The ${p.a} rod is in.|Which rod fills the rest?`;
    case 'make': return `This hole is ${p.c} long.|Fill it with rods that make ${p.c}!`;
  }
}
function rodSolved(p) {
  if (p.kind === 'plus') return `${p.rack[0]} plus ${p.rack[1]} makes ${p.c}!`;
  if (p.kind === 'gap') return `${p.a} plus ${p.c - p.a} makes ${p.c}!`;
  if (p.kind === 'make' && p.laid.length === 2) return `${p.laid[0]} plus ${p.laid[1]} makes ${p.c}!`;
  return `${p.c}!`;
}
