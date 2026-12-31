// ---------- state ----------
loadLevel(0);
let mode = 'title', L = buildLevel(), active = null, clock = 0, shown = null, cardOff = 0, hint = 0, lastHere = 'A';
const P = { x: M.start.x, y: M.start.y, vx: 0, vy: 0, face: 1, dir: 'front', run: 0, moving: false, hearts: 5, hurt: 0, joy: 0, stuck: 0, hold: null, cut: null, spawn: M.start, trail: [] };
const cam = { x: P.x, y: P.y, z: 1 };
const keys = { left: false, right: false, up: false, down: false };
let bits = [];
function puff(x, y, n, cols, pow = 220) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = pow * (.4 + Math.random() * .8); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .5, r: 4 + Math.random() * 6, c: pick(cols), t: .6 + Math.random() * .4 }); }
}
const PARTY = ['#ff5a4d', '#ffc928', '#4fb52c', '#2f8fe0', '#ff8ac2', '#fff'];
const floaters = [];
const floater = (x, y, text) => floaters.push({ x, y, text, t: 1.1 });

// ---------- status row ----------
function drawHearts(pop) {
  const h = $('hearts');
  h.innerHTML = Array.from({ length: 5 }, (_, i) => `<svg class="${i < P.hearts ? '' : 'lost'}${pop === i ? ' pop' : ''}"><use href="#i-heart"/></svg>`).join('');
  h.setAttribute('aria-label', P.hearts + ' of 5 hearts');
}
const rem = () => parseFloat(getComputedStyle(document.body).fontSize);
function drawPals() {
  const el = $('pals'); el.setAttribute('aria-label', L.pals.filter((p) => p.found).length + ' of 3 friends found, ' + (owns(hatOf(level)) ? 'hat found' : 'hat still hidden'));
  hatIcon($('hatspot'), hatOf(level), crisp(rem() * 1.9 / 32));
  [...el.children].forEach((c, i) => {
    const g = fit(c, 30, 24, crisp(rem() * 2.15 / 30)); g.clearRect(0, 0, 30, 24); g.translate(15, 23);
    paintPal(g, L.pals[i].k, 0);
    if (!L.pals[i].found) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b0a08c'; g.fillRect(-15, -23, 30, 24); g.globalCompositeOperation = 'source-over'; }
  });
}
function addCoins(n) { save.coins += n; L.earned += n; $('coins').textContent = save.coins; }

// ---------- logs and rivers ----------
const unit = (c) => c.t.q.U;
const laidSum = (c) => c.pre + total(c.laid.map((l) => l.v));
const single = (t) => t.type === 'sum' || t.type === 'gap'; // one log must reach right across
const isleOf = (x, y) => Object.keys(ISLES).find((k) => { const i = ISLES[k]; return x > i.x + 10 && x < i.x + i.w - 10 && y > i.y + 14 && y < i.y + i.h - 6; });
const spare = (t) => t.logs.filter((l) => !l.used);
const pileOf = (t) => t.pile[t.pileAt];
// Logs lie in rows. Short ones share a row, so a pile stays tidy after the beaver has been at it.
function stack(t) {
  const rows = []; let row = null;
  for (const l of t.logs) {
    const w = Math.max(l.v * t.q.U, 46);
    if (!row || t.rows || t.ch.length < 2 && !t.beaver || row.w + 16 + w > 350) rows.push(row = { w: -16, logs: [] });
    row.logs.push([l, w]); row.w += 16 + w;
  }
  rows.forEach((r, i) => { let x = -r.w / 2; for (const [l, w] of r.logs) { l.px = x + w / 2; l.py = i * 62; x += w + 16; } });
}
const logAt = (t, l) => ({ x: pileOf(t).x + l.px, y: pileOf(t).y + l.py });
function begin(t, here) {
  t.q = makeQ(t); t.cuts = null;
  if (t.type === 'fetch') return;
  t.pileAt = here; t.logs = t.q.logs.map((v) => ({ v, used: false, off: false }));
  t.ch.forEach((c, i) => { c.need = t.q.need[i]; c.pre = t.q.pre[i]; c.laid = []; c.full = false; });
  stack(t); if (t.after) dust(t);
}
const dust = (t) => spare(t).forEach((l) => { const p = logAt(t, l); puff(p.x, p.y, 7, ['#fff', '#e9f7c9'], 140); });
// Could the child still finish with the logs as they are now?
function canFinish(t, here, cutting) {
  const logs = spare(t).map((l) => l.v), left = (c) => c.full ? 0 : c.need - laidSum(c);
  const ways = t.type !== 'route' ? [t.ch.map(left)] : t.ch.filter((c) => c.from === here).map((c) => { const next = t.ch.find((d) => d.from === c.to); return next ? [left(c), left(next)] : [left(c)]; });
  return ways.some((w) => cutting ? total(w) <= total(logs) : canFill(logs, w.filter((n) => n > 0)));
}

// ---------- question card ----------
const card = $('card');
const poke = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
function setTask(t) { if ($('task').textContent !== t) $('task').textContent = t; }
function taskText(t) {
  if (t.type === 'fetch') return t.basket ? 'Feed Ellie!' : t.q.gap ? 'What is missing?' : 'Pick up apples!';
  if (P.cut) return t.ch.length > 1 ? 'Where to cut?' : `Where to cut? River: ${t.fc.need}`;
  if (single(t)) return P.hold ? 'Take it to the river!' : 'Which log fits?';
  const here = lastHere, ok = canFinish(t, here), saw = t.beaver && t.beaver.isle === here;
  if (!ok && saw && canFinish(t, here, true)) return P.hold ? P.hold.v > 1 ? 'Take it to Bucky!' : 'Too small to cut!' : 'Cut a log!';
  if (!ok) return t.ch.some((c) => c.from === here && c.laid.length) ? 'Take a log back!' : t.type === 'route' ? 'Not enough! Go back!' : 'Try other logs!';
  if (P.hold) return 'Take it to a river!';
  if (t.type === 'route') return 'Which way can you go?';
  if (t.ch.length > 1) return t.ch.some((c) => c.full) ? 'One more river!' : 'One pile, two rivers!';
  return t.beaver ? 'Now fill the river!' : t.three ? 'Use three logs!' : 'Use more than one log!';
}
const nextTask = (t) => { if (!hint) setTask(taskText(t)); };
const INKS = ['a', 'b', 'c'];
function drawEq(t) {
  const q = t.q, c = t.fc, op = (x) => `<span>${x}</span>`, ask = '<span class="q">?</span>', fetch = t.type === 'fetch';
  const small = (fetch || single(t)) && q.sum <= 10 && !hint;
  const num = (n, i) => `<span class="g ${INKS[i % 3]}"><b>${n}</b>${small ? `<span class="pics${fetch ? '' : ' bar'}" style="grid-template-columns:repeat(${Math.min(5, n)},auto)">${(fetch ? icon('apple') : '<i></i>').repeat(n)}</span>` : ''}</span>`;
  let h;
  if (P.cut) h = op(P.cut.l.v) + op('=') + num(P.cut.at, 0) + op('+') + num(P.cut.l.v - P.cut.at, 1);
  else if (fetch || single(t)) {
    const gap = q.gap || t.type === 'gap';
    h = q.parts.map((v, i) => gap && i ? (t.solved ? num(v, i) : ask) : num(v, i)).join(op('+')) + op('=') + (gap ? op(q.sum) : t.solved ? `<span class="q">${q.sum}</span>` : ask);
  } else if (t.solved && t.cuts && t.ch.every((d) => d.laid.length < 2)) h = t.cuts.map(([a, b, v]) => `<span class="line">${num(a, 0)}${op('+')}${num(b, 1)}${op('=')}${op(v)}</span>`).join(''); // one log cut in two: 11 + 3 = 14, not 11 = 11
  else if (t.solved && t.ch.length > 1) h = t.ch.filter((d) => d.full && d.laid.length > 1).map((d) => `<span class="line">${d.laid.map((l, i) => num(l.v, i)).join(op('+'))}${op('=')}${op(d.need)}</span>`).join('');
  else {
    const s = laidSum(c); h = c.laid.map((l, i) => num(l.v, i)).join(op('+'));
    if (s < c.need) h += (h ? op('+') : t.type === 'share' || t.type === 'make' ? ask + op('+') : '') + ask;
    h += op('=') + op(c.need);
  }
  $('eq').innerHTML = h; $('eq').classList.toggle('two', !!(t.solved && (t.ch.length > 1 || t.cuts && t.cuts.length > 1)));
  $('chart').hidden = t.ch.length < 2 || !!hint; if (!$('chart').hidden) drawChart(t);
}
// A tiny map of the rivers this pile of logs has to cross
function drawChart(t) {
  const el = $('chart'), ks = [...new Set(t.ch.flatMap((c) => [c.from, c.to]))], cs = ks.map((k) => ISLES[k].col), rs = ks.map((k) => ISLES[k].row), c0 = Math.min(...cs), r0 = Math.min(...rs);
  const gx = 48, gy = rs.every((r) => r - r0 < 2) ? 42 : 27, side = cs.every((v) => v === c0) ? 22 : 0, pos = (k) => [17 + side + (ISLES[k].col - c0) * gx, 18 + (ISLES[k].row - r0) * gy], w = 35 + side + (Math.max(...cs) - c0) * gx, h = 30 + (Math.max(...rs) - r0) * gy;
  const g = fit(el, w, h, crisp(rem() * (h > w ? 5.6 : 4.4) / h)); g.clearRect(0, 0, w, h);
  for (const c of t.ch) {
    const [x, y] = pos(c.from), [X, Y] = pos(c.to), up = X === x, n = Math.abs(X - x) + Math.abs(Y - y), tone = c.full ? WOOD : ['#8fd8f5', '#d4f4ff', '#4aa8d8'];
    pix(g, keep(['way', up, n, tone[0]].join(), () => { const s = up ? new Art(7, n) : new Art(n, 7); s.part(up ? s.rect(1, -1, 5, n) : s.rect(-1, 1, n, 5), ...tone, INK); return s.done(up ? 3 : 0, up ? 0 : 3); }), Math.min(x, X), Math.min(y, Y));
  }
  for (const k of ks) { const [x, y] = pos(k); pix(g, keep('dot', () => { const s = new Art(19, 18); s.part(s.ell(1, 3, 17, 16), '#a8663a', null, '#74421f', INK); s.part(s.ell(1, 1, 17, 13), '#78c850', '#a8e878', '#f5dc9a', INK); return s.done(9, 8); }), x, y); }
  for (const c of t.ch) {
    const [x, y] = pos(c.from), [X, Y] = pos(c.to), on = c === t.fc && !c.full, tone = c.full ? ['#4fb52c', '#8fe05c', '#2f7a1c'] : on ? GOLD : ['#7b4fc9', '#b48cf0', '#4f2f92'], v = c.need, two = v > 9 ? 23 : 17;
    const mx = (x + X) / 2, my = (y + Y) / 2; pix(g, keep(['need', two, tone[0]].join(), () => { const s = new Art(two + 2, 19); s.part(s.rr(1, 1, two, 17, 6), ...tone, INK); return s.done(two / 2 + 1 | 0, 9); }), mx, my); pix(g, words(v, on ? INK : '#ffffff'), mx, my);
  }
  if (t.goal) { const [x, y] = pos(t.goal); pix(g, keep('flag', () => { const s = new Art(16, 20); s.part(s.rect(3, 2, 4, 18), ...POLE, INK); s.part(s.poly([5, 2], [14, 5], [5, 9]), '#ff6fae', '#ffb0d2', '#c9407c', INK); return s.done(4, 19); }), x, y + 3); }
  const [x, y] = pos(ks.includes(lastHere) ? lastHere : ks[0]);
  pix(g, keep('face', () => { const s = new Art(22, 20); for (const [a, k] of [[2, 1], [19, -1]]) s.part(s.poly([a, 8], [a + k, 1], [a + k * 6, 5]), ...FUR, INK); const h = s.part(s.ell(1, 4, 20, 17), ...FUR, INK); s.part(s.and(h, (a, b) => b > 11 || b > 9 && Math.abs(a - 10.5) > 6), SNOW[0]); s.part(s.rect(6, 8, 7, 10), INK); s.part(s.rect(14, 8, 15, 10), INK); s.part(s.rect(9, 11, 12, 12), INK); return s.done(10, 14); }), x - side, y + (side ? 5 : 0));
}
function showCard(t) {
  shown = t; cardOff = 0; hint = 0;
  card.className = ''; card.hidden = false; poke(card, 'in');
  $('count').hidden = true; $('basket').hidden = t.type !== 'fetch'; $('have').textContent = t.basket;
  drawEq(t); nextTask(t);
}
function hideCard() { card.hidden = true; shown = null; hint = 0; }
function calmCard(t) { hint = 0; $('count').hidden = true; drawEq(t); nextTask(t); }
// After a wrong answer, the amounts are laid out in rows of ten and counted one by one.
function showHint(t, text) {
  const q = t.q, c = t.fc, stays = c && !single(t), sum = c ? c.need : q.sum, gap = stays || q.gap || t.type === 'gap', first = stays ? laidSum(c) : q.parts[0];
  hint = 1; poke(card, 'no'); setTask(text); drawEq(t);
  const step = sum > 10 ? .13 : .28, edge = gap ? [first, sum] : q.parts.map((_, i) => total(q.parts.slice(0, i + 1)));
  $('count').innerHTML = Array.from({ length: sum }, (_, i) => {
    const p = edge.findIndex((e) => i < e), text2 = gap ? (p ? i - first + 1 : '') : i + 1;
    return `<i class="${INKS[p]}" style="animation-delay:${(.3 + i * step).toFixed(2)}s">${text2}</i>`;
  }).join('');
  $('count').style.gridTemplateColumns = `repeat(${Math.min(10, sum)}, auto)`;
  $('count').hidden = false;
}
function solve(t, x, y) {
  t.solved = true; P.hold = P.cut = null;
  const clean = t.tries === 0;
  if (clean) { L.first++; save.skill = clamp(save.skill + (save.skill < 2 ? 1 : .5), 0, TOP); }
  addCoins(clean ? 5 : 3); floater(x, y - 60, '+' + (clean ? 5 : 3));
  store(); hush(); sfx.yes(); P.joy = 1; puff(x, y, 34, PARTY, 330);
  hint = 0; shown = t; card.hidden = false; drawEq(t);
  $('count').hidden = $('basket').hidden = $('chart').hidden = true;
  setTask(t.goal ? 'You found the way!' : pick(['Yes!', 'Great!', 'Super!', 'Wow!']));
  card.classList.remove('no'); card.classList.add('yes');
  cardOff = t.ch.length > 1 ? 3.2 : 2.2; active = null;
}
function wrong(t, text) {
  t.tries++;
  if (t.tries === 1) save.skill = clamp(save.skill - 1, 0, TOP);
  store(); sfx.no(); hush();
  if (loseHeart()) showHint(t, text);
}
function readAloud() {
  const t = shown; if (!t) return;
  const q = t.q, c = t.fc, chain = (a, n) => a.map((v, i) => i ? `plus ${v}` : `${v}`).join('|') + `|makes ${n}!`;
  const ask = (a) => a.length === 2 ? `What is ${a[0]} plus ${a[1]}?` : `What is ${a[0]}|plus ${a[1]}|plus ${a[2]}?`;
  if (t.solved && t.cuts && t.ch.every((d) => d.laid.length < 2)) return say(t.cuts.map(([a, b, v]) => chain([a, b], v)).join('|'));
  if (t.solved) return say(t.goal ? 'You found the way!' : t.ch.length && !single(t) ? t.ch.filter((d) => d.full).map((d) => chain(d.laid.map((l) => l.v), d.need)).join('|') : chain(q.parts, q.sum));
  if (P.cut) return say(`Cut it into ${P.cut.at}|and ${P.cut.l.v - P.cut.at}?|Go left or right to move the cut.`);
  if (t.type === 'fetch') return say(q.gap ? `Ellie has ${q.parts[0]} apple${q.parts[0] > 1 ? 's' : ''}.|She wants ${q.sum}.|How many more does she need?` : `${ask(q.parts)}|Bring Ellie that many apples.`);
  if (t.type === 'gap') return say(`${q.parts[0]} plus what|makes ${q.sum}?|Find the log that fits.`);
  if (t.type === 'sum') return say(`${ask(q.parts)}|Find the log that fits the river.`);
  const s = laidSum(c), now = s ? `You have ${s}.|` : '', task = $('task').textContent;
  say(`${now}This river is ${c.need} steps wide.|` + (t.type === 'route' ? 'There are two ways to go, but only enough logs for one.' : t.type === 'share' ? 'Use the same pile of logs for both rivers.' : t.beaver ? 'Bucky can cut a log in two.' : 'Put logs together to make it.') + (task ? '|' + task : ''));
}
function loseHeart() {
  goal = route = null; P.hearts--; P.hurt = 1.6; drawHearts(P.hearts);
  if (P.hearts > 0) return true;
  mode = 'over'; $('iris').hidden = false; hideCard();
  setTimeout(() => {
    $('iris').hidden = true;
    if (mode !== 'over') return;
    // fresh numbers, except where a bridge already stands: the fox may need it to get back
    for (const t of L.tasks) if (!t.solved && !t.ch.some((c) => c.full)) { t.q = t.logs = null; t.basket = 0; for (const c of t.ch) Object.assign(c, { laid: [], anim: null, full: false }); }
    if (L.feed && !L.feed.solved) for (const a of L.apples) a.got = false;
    active = null; P.hearts = 5; drawHearts(); placeFox(P.spawn); mode = 'play';
  }, 1500);
  return false;
}
function placeFox(p) { goal = route = null; Object.assign(P, { x: p.x, y: p.y, vx: 0, vy: 0, hurt: 1, hold: null, cut: null, stuck: 0, moving: false, dir: 'front', trail: [] }); }
function startLevel(n = level, told = false) {
  loadLevel(n); L = buildLevel(); L.hat = hideHat(); for (const p of L.pals) p.isle = isleOf(p.x, p.y);
  active = null; hideCard(); bits = []; floaters.length = 0; lastHere = 'A';
  P.hearts = 5; P.spawn = M.start; placeFox(M.start); P.hurt = 0; cam.snap = true;
  $('prize').hidden = true; drawHearts(); drawPals(); $('coins').textContent = save.coins;
  for (const id of ['title', 'done', 'paused', 'wardrobe', 'trail']) $(id).hidden = true; shutTip();
  $('hud').hidden = false; $('pads').hidden = !touchy;
  mode = 'play'; tuneStep = 0; wake(); say((told ? titleOf(LEVELS[n]) : LEVELS[n].story) + (touchy && !save.guided ? '|Touch Fip, and slide your finger to walk!' : ''));
}

// ---------- the paw button: one button does everything ----------
const atDock = (c) => Math.hypot(P.x - c.dock.x + c.dx * 25, P.y - c.dock.y + c.dy * 25);
// What the paw would do right now. The bubble over the fox shows it.
function pawDoes() {
  if (mode !== 'play' || P.stuck > 0) return null;
  const t = active; if (!t || !t.q || t.ch.some((c) => c.anim)) return null;
  if (P.cut) return { k: 'chop' };
  if (t.type === 'fetch') {
    if (Math.hypot(P.x - t.x, (P.y - t.y) * 1.2) < 135 && t.basket) return { k: 'feed' };
    let best = null, d = 58; for (const a of L.apples) if (!a.got) { const e = Math.hypot(a.x - P.x, a.y - P.y); if (e < d) { d = e; best = a; } }
    return best && { k: 'apple', o: best };
  }
  const c = t.fc, near = c && c.from === lastHere && atDock(c) < 92;
  if (P.hold && t.beaver && Math.hypot(P.x - t.beaver.x, P.y - t.beaver.y - 20) < 105) return P.hold.v > 1 ? { k: 'table', v: P.hold.v } : { k: 'small' };
  if (near && P.hold && !c.full) return { k: 'lay' };
  if (t.pileAt === lastHere) {
    let best = null, d = 48;
    for (const l of t.logs) if (!l.used && !l.off && l !== P.hold) {
      const p = logAt(t, l), half = l.v * t.q.U / 2, e = Math.hypot(Math.max(0, Math.abs(P.x - p.x) - half), (P.y - 6 - p.y) * 1.15) + Math.abs(P.x - p.x) * .001;
      if (e < d) { d = e; best = l; }
    }
    if (best) return { k: 'grab', o: best, v: best.v };
  }
  if (near && !P.hold && !single(t) && c.laid.length) return { k: 'back', v: c.laid[c.laid.length - 1].v };
  return null;
}
function paw() {
  const d = pawDoes(), t = active;
  if (!d) { if (P.hold) { P.hold = null; sfx.back(); if (t) nextTask(t); } return; } // set the log down: it rolls back to the pile
  const c = t.fc;
  if (d.k === 'apple') { d.o.got = true; sfx.apple(); puff(d.o.x, d.o.y, 5, ['#e8392c', '#fff'], 120); t.basket++; $('have').textContent = t.basket; poke($('basket'), 'pop'); nextTask(t); }
  if (d.k === 'grab') { P.hold = d.o; sfx.apple(); if (!single(t) && hint) calmCard(t); nextTask(t); }
  if (d.k === 'back') { const l = c.laid.pop(); l.used = false; c.full = false; P.hold = l; sfx.back(); calmCard(t); }
  if (d.k === 'small') { sfx.bonk(); poke(card, 'no'); setTask('Too small to cut!'); }
  if (d.k === 'table') { P.cut = { t, l: P.hold, at: Math.floor(P.hold.v / 2), rest: 0, armed: false }; P.hold = null; P.moving = false; Object.assign(P, { x: t.beaver.x, y: t.beaver.y + 158, vx: 0, vy: 0, dir: 'back' }); sfx.bonk(); calmCard(t); } // step back so the table can be seen
  if (d.k === 'chop') {
    const { l, at: n } = P.cut, i = t.logs.indexOf(l); P.cut = null; (t.cuts ||= []).push([n, l.v - n, l.v]); // remembered, so the 'Yes!' can show how the log was broken
    t.logs.splice(i, 1, { v: n, used: false, off: false }, { v: l.v - n, used: false, off: false }); stack(t);
    sfx.chomp(); t.beaver.yay = 1.2; puff(t.beaver.x, t.beaver.y + 20, 22, ['#e8bd80', '#c98a4b', '#fff1dc'], 240); dust(t); P.stuck = .25; calmCard(t);
  }
  if (d.k === 'feed') {
    if (t.basket === t.q.ans) { solve(t, t.x, t.y - 60); return; }
    const few = t.basket < t.q.ans; t.basket = 0; for (const a of L.apples) a.got = false; $('have').textContent = 0;
    wrong(t, few ? 'Too few! Count them!' : 'Too many! Count them!');
  }
  if (d.k === 'lay') {
    const l = P.hold, start = laidSum(c), end = start + l.v;
    P.hold = null; l.used = true; P.stuck = .75; P.moving = false;
    P.dir = c.dy ? (c.dy < 0 ? 'back' : 'front') : 'side'; if (c.dx) P.face = c.dx;
    c.anim = { l, start, t: 0, x: P.x, y: P.y - 104, ok: end === c.need || !single(t) && end < c.need, long: end > c.need };
  }
}
function moveLogs(c, dt) {
  const a = c.anim; if (!a) return;
  const was = a.t, t = c.t, mx = c.dock.x + c.dx * RIVER / 2, my = c.dock.y + c.dy * RIVER / 2; a.t += dt;
  if (was < .5 && a.t >= .5) {
    sfx.bonk();
    if (a.ok) {
      c.laid.push(a.l); c.anim = null; c.full = laidSum(c) === c.need;
      if (c.full && t.type !== 'route' && t.ch.every((d) => d.full)) solve(t, mx, my);
      else { calmCard(t); if (c.full) { sfx.flag(); puff(mx, my, 16, PARTY, 240); } else poke(card, 'in'); }
    }
  }
  if (a.t > 1.35 && c.anim) {
    c.anim = null; a.l.used = false; if (single(t)) a.l.off = true;
    sfx.splash(); puff(mx, my + 20, 20, ['#8fe3ff', '#fff', '#3bb6ea'], 300);
    wrong(t, a.long ? 'Too long! Count!' : 'Too short! Count!');
  }
}
// At the beaver's table, left and right move the cut. Up or down takes the log away again.
function moveCut(wx, wy, dt) {
  const k = P.cut, m = Math.hypot(wx, wy); k.rest -= dt;
  if (!k.armed) { k.armed = m < .3; return; }
  if (Math.abs(wx) > .5 && k.rest <= 0) { const n = clamp(k.at + Math.sign(wx), 1, k.l.v - 1); if (n !== k.at) { k.at = n; sfx.tick(); drawEq(k.t); } k.rest = .26; }
  if (m < .3) k.rest = 0;
  if (Math.abs(wy) > .75 && Math.abs(wx) < .4) { P.hold = k.l; P.cut = null; sfx.back(); calmCard(k.t); }
}

// ---------- walking ----------
const onBridge = (x, y) => L.ch.some((c) => { if (!c.full) return false; const a = (x - c.dock.x) * c.dx + (y - c.dock.y) * c.dy, b = c.dx ? y - c.dock.y : x - c.dock.x; return a > -24 && a < RIVER + 24 && Math.abs(b) < 20; });
const dry = (x, y) => isleOf(x, y) || onBridge(x, y);
function rounds() {
  const out = P.squeeze > 0 ? [] : M.plants.filter((p) => p.solid && Math.abs(p.x - P.x) < 120 && Math.abs(p.y - P.y) < 120).map((p) => [p.x, p.y - 6, p.solid]); // see guide()
  for (const c of L.capys) out.push([c.x, c.y - 8, 34]);
  const f = L.feed; if (f && !f.solved) out.push([f.x - 20, f.y - 20, 62], [f.x + 40, f.y - 20, 58]);
  for (const t of L.tasks) if (t.beaver) out.push([t.beaver.x, t.beaver.y, 40]);
  const T = M.tent; out.push([T.x - 70, T.y - 30, 62], [T.x, T.y - 40, 66], [T.x + 70, T.y - 30, 62], [M.fire.x, M.fire.y - 6, 30]);
  for (const l of L.lamps) out.push([l.x, l.y - 4, 12]);
  return out;
}

function tick(dt) {
  clock += dt;
  for (const b of bits) { b.t -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  bits = bits.filter((b) => b.t > 0);
  for (const f of floaters) { f.t -= dt; f.y -= 60 * dt; }
  while (floaters.length && floaters[0].t <= 0) floaters.shift();
  for (const b of L.bees) { b.t += dt; b.x = b.cx + Math.sin(b.t * .9) * b.rx; b.y = b.cy + Math.cos(b.t * .9) * b.ry; b.face = Math.cos(b.t * .9) >= 0 ? 1 : -1; }
  for (const c of L.capys) {
    c.wait -= dt; if (c.wait > 0) continue;
    if (Math.hypot(P.x - c.x - c.dir * 20, P.y - c.y) < 62) { c.wait = 1.2; c.dir *= -1; continue; }
    c.x += c.dir * 26 * dt; if (Math.abs(c.x - c.cx) > c.r) { c.dir = c.x > c.cx ? -1 : 1; c.wait = 1.5; c.x = clamp(c.x, c.cx - c.r, c.cx + c.r); }
  }
  for (const t of L.tasks) if (t.beaver && t.beaver.yay > 0) t.beaver.yay -= dt;
  if (L.feed && L.feed.solved && L.feed.open < 1) L.feed.open = Math.min(1, L.feed.open + dt * .6);
  P.joy = Math.max(0, P.joy - dt);
  if (mode !== 'play') return;
  L.time += dt; seekHat(dt);
  if (cardOff > 0 && (cardOff -= dt) <= 0) hideCard();
  P.hurt = Math.max(0, P.hurt - dt); P.stuck = Math.max(0, P.stuck - dt); P.squeeze = Math.max(0, (P.squeeze || 0) - dt);

  // steering in every direction
  let wx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), wy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (wx || wy) goal = null; else [wx, wy] = guide(dt); if (mode !== 'play') return;
  if (P.cut) { moveCut(wx, wy, dt); wx = wy = 0; }
  const m = Math.hypot(wx, wy); if (m > 1) { wx /= m; wy /= m; }
  if (P.stuck > 0) wx = wy = 0;
  const k = Math.min(1, dt * 14); P.vx += (wx * 240 - P.vx) * k; P.vy += (wy * 215 - P.vy) * k;
  P.moving = m > .15 && P.stuck <= 0;
  if (P.moving) {
    P.run += Math.hypot(P.vx, P.vy) * dt / 24;
    if (Math.abs(wx) > Math.abs(wy) * .75) { P.dir = 'side'; P.face = wx > 0 ? 1 : -1; } else P.dir = wy > 0 ? 'front' : 'back';
  }
  // near a finished bridge, ease the fox onto the middle so small hands don't miss it
  if (P.moving) for (const c of L.ch) if (c.full) {
    const along = c.dx ? (P.x - c.dock.x) * c.dx : (P.y - c.dock.y) * c.dy, off = c.dx ? P.y - c.dock.y : P.x - c.dock.x, fast = c.dx ? Math.abs(wx) > .5 : Math.abs(wy) > .5;
    if (fast && along > -45 && along < RIVER + 45 && Math.abs(off) < 60) { const n = -Math.sign(off) * Math.min(Math.abs(off), 170 * dt); if (c.dx) P.y += n; else P.x += n; }
  }
  if (dry(P.x + P.vx * dt, P.y)) P.x += P.vx * dt; else P.vx = 0;
  if (dry(P.x, P.y + P.vy * dt)) P.y += P.vy * dt; else P.vy = 0;
  for (const [x, y, r] of rounds()) {
    const dx = P.x - x, dy = P.y - y, d = Math.hypot(dx, dy) || 1, need = r + 13;
    if (d < need) { const nx = x + dx / d * need, ny = y + dy / d * need; if (dry(nx, ny)) { P.x = nx; P.y = ny; } }
  }
  // found friends walk along behind
  const tr = P.trail, end = tr[tr.length - 1];
  if (!end || Math.hypot(end.x - P.x, end.y - P.y) > 6) { tr.push({ x: P.x, y: P.y }); if (tr.length > 60) tr.shift(); }
  L.pals.filter((p) => p.found).forEach((p, i) => {
    const to = tr[tr.length - 9 - i * 8] || tr[0]; if (!to) return;
    const dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy), go = Math.min(d, (d > 160 ? 500 : 250) * dt);
    if (d > 3) { p.x += dx / d * go; p.y += dy / d * go; p.run += go / 14; if (Math.abs(dx) > 4) p.face = dx > 0 ? 1 : -1; p.moving = true; } else p.moving = false;
  });

  // questions appear when the fox reaches the island they belong to
  const here = isleOf(P.x, P.y);
  if (here) {
    const moved = here !== lastHere; lastHere = here;
    for (const t of L.tasks) {
      if (t.goal === here && t.q && !t.solved) { solve(t, P.x, P.y - 40); continue; } // the way was found
      if (t.solved || !t.from.includes(here) || t.after && !(L.feed.solved && L.feed.open >= 1)) continue;
      if (!t.q) begin(t, here);
      else if (t.pile && t.pileAt !== here) { t.pileAt = here; dust(t); if (t === active) nextTask(t); } // the logs come along
    }
    if (moved && active && active.q && active.ch.length > 1) { active.fc = null; }
  }
  for (const c of L.ch) { if (c.anim) moveLogs(c, dt); if (mode !== 'play') return; }

  let near = P.hold || P.cut ? active : null;
  if (near && here && !near.from.includes(here)) { P.hold = P.cut = null; near = null; }
  if (!near && !here && active && !active.solved && active.ch.length > 1) near = active;
  if (!near) {
    let best = 1e9;
    for (const t of L.tasks) if (t.q && !t.solved && t.from.includes(here)) {
      if (t.type === 'fetch') { if (best > 1e8) near = t; continue; }
      const d = t.ch.some((c) => c.anim) ? 0 : Math.min(...t.ch.filter((c) => c.from === here).map((c) => Math.hypot(P.x - c.dock.x, P.y - c.dock.y)), Math.hypot(P.x - pileOf(t).x, P.y - pileOf(t).y - 62) * .9);
      if (d < best && (level || d < 380)) { best = d; near = t; }
    }
  }
  if (near && near.ch.length && here) { // which of its rivers is the fox looking at?
    const list = near.ch.filter((c) => c.from === here), d = (c) => atDock(c) - (c === near.fc ? 60 : 0) + (c.full ? 90 : 0);
    const busy = list.find((c) => c.anim), c = busy || list.sort((a, b) => d(a) - d(b))[0];
    if (c && c !== near.fc) { near.fc = c; if (near === active) { if (hint) calmCard(near); else { drawEq(near); nextTask(near); } } }
  }
  const cheer = cardOff > 1.2 && shown && shown.solved; // let the 'Yes!' be seen first
  if (near !== active && !cheer) { active = near; if (active) showCard(active); else if (!(cardOff > 0)) hideCard(); }

  // things to pick up
  const touch = (o, r) => Math.hypot(o.x - P.x, o.y - P.y) < r;
  for (const b of L.berries) if (!b.got && touch(b, 34)) { b.got = true; addCoins(1); sfx.coin(); puff(b.x, b.y - 14, 5, ['#3a8fe6', '#fff'], 120); }
  for (const h of L.hearts) if (!h.got && touch(h, 38)) {
    h.got = true; puff(h.x, h.y - 40, 10, ['#ff5a4d', '#ffb3c9', '#fff'], 180); sfx.heart();
    if (P.hearts < 5) { P.hearts++; drawHearts(P.hearts - 1); } else { addCoins(3); floater(h.x, h.y - 40, '+3'); }
  }
  for (const l of L.lamps) if (touch(l, 95)) { if (!l.lit) { l.lit = true; sfx.flag(); store(); puff(l.x, l.y - 70, 10, ['#ffc928', '#fff'], 160); } P.spawn = { x: l.x + (l.x > ISLES[lastHere].x + 400 ? -45 : 45), y: l.y + 6 }; }
  for (const p of L.pals) if (!p.found && touch(p, 60)) { p.found = true; P.joy = 1; sfx.heart(); puff(p.x, p.y - 30, 26, PARTY, 280); drawPals(); poke($('pals'), 'pop'); say(`You found ${PAL_NAMES[PAL_KINDS.indexOf(p.k)]}!` + (L.pals.every((q) => q.found) ? "|That's everyone! Back to camp we go!" : '')); floater(p.x, p.y - 100, PAL_NAMES[PAL_KINDS.indexOf(p.k)] + '!'); }

  for (const b of L.bees) if (!P.hurt && !P.cut && Math.hypot(b.x - P.x, b.y - P.y) < 36) {
    const d = Math.hypot(P.x - b.x, P.y - b.y) || 1, bx = (P.x - b.x) / d, by = (P.y - b.y) / d;
    sfx.no(); for (let i = 0; i < 12; i++) if (dry(P.x + bx * 5, P.y + by * 5)) { P.x += bx * 5; P.y += by * 5; }
    P.stuck = .2; if (!loseHeart()) return;
  }
  P.wait = Math.max(0, (P.wait || 0) - dt);
  if (touch(M.fire, 120) && here === M.camp) { if (L.pals.every((p) => p.found)) finish(); else P.wait = .3; }
}
// Where to go next, for the little arrow that keeps young explorers from getting lost.
function nextStop() {
  const open = new Set(['A']); for (let i = 0; i < 12; i++) for (const c of L.ch) if (c.full && open.has(c.from)) open.add(c.to);
  if (L.pals.every((p) => p.found) && open.has(M.camp)) return M.fire;
  const list = L.pals.filter((p) => !p.found && open.has(p.isle));
  if (L.feed && !L.feed.solved && open.has(L.feed.from[0])) list.push(L.feed);
  for (const c of L.ch) if (!c.full && !c.t.solved && open.has(c.from) && !(c.t.after && !L.feed.solved)) list.push(c.dock);
  return list.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
}

function finish() {
  mode = 'done'; letGo(); P.moving = false; P.dir = 'front'; for (const p of L.pals) p.moving = false;
  const all = L.tasks.length, n = L.first >= all - (all > 4 ? 1 : 0) ? 3 : L.first >= Math.ceil(all / 2) ? 2 : 1;
  const id = LEVELS[level].id; if (!save.done[id]) fresh = level; save.done[id] = Math.max(save.done[id] || 0, n); store(); sfx.win(); puff(P.x, P.y - 100, 60, PARTY, 480);
  $('stars').innerHTML = [0, 1, 2].map((i) => `<svg class="${i < n ? 'won' : 'empty'}" style="animation-delay:${.3 + i * .35}s;"><use href="#i-star"/></svg>`).join('');
  $('stars').setAttribute('aria-label', n + ' of 3 stars');
  $('won').textContent = '+' + L.earned; const lost = !owns(hatOf(level)), gift = id === GIFT.gift && !owns(GIFT); hatIcon($('wonhat'), hatOf(level), crisp(rem() * 2.4 / 32));
  $('gift').hidden = !gift; if (gift) { save.owned.push(GIFT.id); save.outfit = GIFT.id; store(); const g = fit($('gift').querySelector('canvas'), 44, 40, crisp(rem() * 3 / 40)); g.clearRect(0, 0, 44, 40); g.translate(20, 38); paintFox(g, { dir: 'front', face: 1, run: 0, t: 1, hat: '', outfit: GIFT.id }); }
  $('done').dataset.words = `Hooray! All our friends are safe!|You got ${n} star${n > 1 ? 's' : ''}!${gift ? '|Bucky has a present for you!|You got a tool belt!' : ''}${lost ? '|A hat is still hiding there.|Look for the wiggly bush!' : ''}`; say($('done').dataset.words);
  setTimeout(() => { if (mode === 'done') { $('done').hidden = false; $('hud').hidden = $('prize').hidden = $('pads').hidden = card.hidden = true; } }, 1800);
}

