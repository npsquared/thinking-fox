// ---------- the trail: finish a stop to open the next one ----------
// Chests sit between some levels, and the camp waits at the end.
const STOPS = LEVELS.flatMap((d, n) => [{ k: 'level', n }, ...(n === 1 || n === 4 ? [{ k: 'chest', id: 'c' + n, after: n }] : [])]).concat({ k: 'camp' });
let fresh = -1, walk = null, tipFor = -1, way = null, foxAt = 0;
const starsOf = (n) => save.done[LEVELS[n].id] || 0;
const isDone = (i) => { const s = STOPS[i]; return s.k === 'level' ? starsOf(s.n) > 0 : s.k === 'chest' ? save.chests.includes(s.id) : LEVELS.every((_, n) => starsOf(n)); };
// The stop to play next: the first level that is not finished yet, or the camp.
const here = () => { const i = STOPS.findIndex((s, i) => s.k === 'level' && !isDone(i)); return i < 0 ? STOPS.length - 1 : i; };
const isOpen = (i) => { const s = STOPS[i]; return s.k === 'level' ? save.free || isDone(i) || i === here() : s.k === 'chest' ? starsOf(s.after) > 0 : isDone(i); };

function openTrail() {
  mode = 'trail'; letGo(); hush(); hideCard(); shutTip(); store();
  for (const id of ['title', 'done', 'paused', 'hud', 'pads', 'prize', 'wardrobe']) $(id).hidden = true;
  $('trail').hidden = false; $('purse3').textContent = save.coins;
  const g = fit($('hats3').querySelector('canvas'), 26, 20, crisp(1.7)); g.clearRect(0, 0, 26, 20); paintHat(g, 'crown', 12, 22);
  const to = here(), from = fresh < 0 ? to : STOPS.findIndex((s) => s.n === fresh); fresh = -1;
  walk = null; foxAt = from; layTrail(); lookAt(way.at[from].y, true);
  if (from === to) return showTip(to);
  // the finished stop gets its check mark, and then the fox walks on
  $('stops').children[from].classList.add('stamp'); sfx.yes();
  walk = { from, to, t: -.8, path: pathOf(from, to) };
}

// Where everything goes. The trail winds more on wide screens and stays inside narrow ones.
function layTrail() {
  const w = $('trail').clientWidth || W, p = crisp(clamp(Math.min(w / 390, H / 620), .84, 1.25) / PX), s = p * PX, gap = 152 * s, bend = Math.min(118 * s, w / 2 - 92 * s), top = 150 * s;
  const spot = STOPS.map((_, i) => ({ x: w / 2 + Math.sin(i * .92 + .35) * bend, y: top + i * gap }));
  spot[spot.length - 1].y += 60 * s;
  const h = Math.max(H, spot[spot.length - 1].y + 470 * s);
  way = { w, h, s, p, at: spot };
  // a smooth line through all the stops, kept as short steps
  const line = [], dots = [{ x: spot[0].x - 40 * s, y: -40 * s }, ...spot], q = (i) => dots[clamp(i, 0, dots.length - 1)];
  for (let i = 0; i < dots.length - 1; i++) for (let j = 0; j < 24; j++) {
    const t = j / 24, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), f = (k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    line.push({ x: f('x'), y: f('y') });
  }
  way.line = line.concat(dots[dots.length - 1]); // stop i sits at step (i + 1) * 24
  $('way').style.height = h + 'px';
  paintGround(); layStops();
  if (walk) walk.path = pathOf(walk.from, walk.to);
  if (tipFor >= 0) showTip(tipFor);
}
// The fox waits beside a stop, on the side with more room.
const beside = (i) => { const p = way.at[i], camp = STOPS[i].k === 'camp', left = p.x > way.w / 2; return { x: p.x + (left ? -1 : 1) * (camp ? 118 : 84) * way.s, y: p.y + (camp ? 44 : 26) * way.s }; };
function pathOf(a, b) {
  const pts = [beside(a), ...way.line.slice((a + 1) * 24 + 7, (b + 1) * 24 - 5), beside(b)], out = [{ ...pts[0], d: 0 }];
  for (let i = 1; i < pts.length; i++) out.push({ ...pts[i], d: out[i - 1].d + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) });
  return out;
}

const MEADOW = { grass: '#78c850', tuft: '#58a840', water: '#3c9fe8', wave: '#8fd8ff' };
function paintGround() {
  const { w, h, s, p, line, at: spot } = way, W0 = Math.ceil(w / p), H0 = Math.ceil(h / p), a = new Art(W0, H0), r = seeded(4242), pts = line.map((q) => [q.x / p, q.y / p]);
  turf(a, r, MEADOW); sandy(a, [pts], 23, r);
  // two rivers cross the trail, each with a log bridge
  const rivers = [3, 7].map((i) => (i + 1) * 24 + 12).filter((m) => line[m]), set = (x, y, c) => { if (y >= 0 && y < H0) a.a[y * W0 + x] = ink32(c); };
  for (const m of rivers) {
    const mid = Math.round(pts[m][1]), top = (x) => mid - 10 + Math.round(Math.sin(x * .08 + m) * 2);
    for (let x = 0; x < W0; x++) {
      const t = top(x), low = t + 21; for (let i = 1; i < 6; i++) { set(x, t - i, i < 5 ? '#f5dc9a' : '#d9b56a'); set(x, low + i, i < 5 ? '#f5dc9a' : '#d9b56a'); }
      set(x, t, '#d9b56a'); for (let y = t + 1; y <= low; y++) set(x, y, y === t + 1 || y === low ? '#d6f4ff' : MEADOW.water);
    }
    for (let i = 0; i < W0 / 16; i++) { const x = Math.floor(r() * (W0 - 16)), y = top(x) + 4 + Math.floor(r() * 13); if (i % 3) for (let q = 0; q < 13; q++) set(x + q, y, '#3488d8'); else [1, 0, 0, 1, 1, 0, 0, 1].forEach((d, q) => set(x + q, y + d, MEADOW.wave)); }
    const deck = a.or(...pts.filter((q) => Math.abs(q[1] - mid) < 17).map(([x, y]) => a.ell(x - 12, y - 6, x + 12, y + 6))); a.part(deck, '#d99a58', '#f7cd8f', '#8a4d22', INK);
    for (let y = mid - 24; y < mid + 26; y += 5) for (let x = 0; x < W0; x++) if (y > 0 && y < H0 && deck[y * W0 + x]) { set(x, y, '#8a4d22'); if (deck[(y + 1) * W0 + x]) set(x, y + 1, '#f7cd8f'); }
  }
  frosty(a, Math.round((h - 215 * s) / p), r, set);
  // paw prints on the part that is done
  const gone = (here() + 1) * 24;
  for (let i = 14; i < gone - 6; i += 5) {
    const q = line[i], n = line[i + 1], d = Math.hypot(n.x - q.x, n.y - q.y) || 1, side = i % 2 ? 4 : -4;
    if (spot.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 58 * s) || rivers.some((m) => Math.abs(line[m].y - q.y) < 46 * s)) continue;
    const x = Math.round(q.x / p - (n.y - q.y) / d * side), y = Math.round(q.y / p + (n.x - q.x) / d * side); a.dot('#c99f56', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1], [x - 1, y - 2], [x + 2, y - 2], [x - 2, y], [x + 3, y]);
  }
  const g = fit($('ground'), W0, H0, p); g.drawImage(a.done(), 0, 0); g.setTransform(1 / p, 0, 0, 1 / p, 0, 0);
  // plants fill the sides, drawn from back to front
  const plants = [], cols = ['#ff6fae', '#ffd23e', '#ff7a4d', '#ffffff'];
  for (let i = 0; i < w * h / 1700; i++) {
    const v = r(), k = v < .34 ? 'palm' : v < .66 ? 'shrub' : v < .88 ? 'flower' : 'rock', o = { x: r() * (w + 24 * s) - 12 * s, y: r() * (h + 30), k, s: k === 'palm' ? .6 : .6 + r() * .4, c: cols[Math.floor(r() * 4)] };
    const tall = (k === 'palm' ? 56 : 22) * p, wide = { palm: 32, shrub: 20, flower: 6, rock: 14 }[k] * p;
    if (line.some((q) => Math.abs(q.x - o.x) < wide + 32 * s && q.y > o.y - tall - 22 * s && q.y < o.y + 34 * s)) continue;
    if (spot.some((q, i) => { const f = beside(i), camp = i === spot.length - 1 ? 50 * s : 0; return [q, f].some((e) => Math.abs(e.x - o.x) < wide + 50 * s + camp && e.y > o.y - tall - 84 * s && e.y - camp * 1.6 < o.y + 86 * s); })) continue;
    if (o.y > h - 250 * s) continue;
    if (rivers.some((m) => o.y > line[m].y - 46 * s && o.y < line[m].y + 46 * s + (k === 'palm' ? tall : 20 * s))) continue;
    if (plants.some((e) => Math.hypot(e.x - o.x, (e.y - o.y) * 1.3) < (e.k === 'flower' || k === 'flower' ? 58 : k === 'palm' && e.k === 'palm' ? 150 : 96) * s)) continue;
    plants.push(o);
  }
  plants.sort((q, e) => q.y - e.y); for (const o of plants) stamp(g, o);
  frostyThings(g, w, h, s, p);
  if (isDone(spot.length - 1)) [-1, 0, 1].forEach((k, i) => { const x = spot[spot.length - 1].x + k * 74 * s, y = spot[spot.length - 1].y + (k ? 112 : 128) * s; palShade(g, PAL_KINDS[i], x, y); g.save(); g.translate(x, y); g.scale(k > 0 ? -1 : 1, 1); paintPal(g, PAL_KINDS[i], 0); g.restore(); });
}
// Past the camp the grass turns to snow: a first look at the next world.
function frosty(a, y0, r, set) {
  const W0 = a.w, H0 = a.h, edge = (x) => y0 + Math.round(Math.sin(x * .09) * 3 + Math.sin(x * .031 + 2) * 5);
  for (let x = 0; x < W0; x++) for (let y = Math.max(0, edge(x)); y < H0; y++) set(x, y, y < edge(x) + 2 ? '#ffffff' : y < edge(x) + 4 ? '#b9cdf0' : '#e6f0ff');
  for (let i = 0; i < W0 * (H0 - y0) / 420; i++) { const x = Math.floor(r() * W0), y = y0 + 12 + Math.floor(r() * (H0 - y0 - 12)); for (let q = 0; q < 6; q++) set(x + q < W0 ? x + q : x, y, i % 3 ? '#cfdff8' : '#ffffff'); }
}
const pineArt = () => { const s = new Art(36, 50, 18, 0), G = ['#2f7f74', '#58b09c', '#1d5560']; s.part(s.rect(-2, 38, 2, 47), ...POLE, INK); for (const [y, w] of [[22, 15], [12, 12], [2, 8]]) { s.part(s.poly([0, y], [w, y + 18], [-w, y + 18]), ...G, INK, 2); s.part(s.poly([0, y], [w * .6, y + 9], [w * .2, y + 7], [-w * .2, y + 10], [-w * .6, y + 9]), '#ffffff', null, '#cfdff8'); } return s.done(0, 48); };
function frostyThings(g, w, h, s, p) {
  const r = seeded(99); for (let i = 0, n = Math.ceil(w / (70 * s)); i <= n; i++) { const x = i * 70 * s + r() * 24 * s, mid = Math.abs(x - w / 2) < 165 * s; const y = mid ? h - (188 - r() * 8) * s : h - (170 - r() * 130) * s; if (!mid) { shade(g, x, y, 34, 4, '#7f9fd060'); pix(g, keep('pine', pineArt), x, y); } }
  const t = words('Frosty Hills', '#ffffff', INK), u = words('Coming soon', '#ffe26a', INK), W0 = t.width + 18, y = h - 92 * s;
  shade(g, w / 2, y + 23 * p, W0 >> 1, 3, '#7f9fd060');
  pix(g, keep('frostsign', () => { const s = new Art(W0 + 2, 50); for (const x of [14, W0 - 18]) s.part(s.rect(x, 30, x + 4, 47), ...POLE, INK); s.part(s.rr(1, 4, W0 - 1, 36, 3), '#4a7fc0', '#8fbcff', '#2f5590', INK, 2); s.part(s.or(s.rr(2, 1, W0 - 2, 6, 2), ...[10, 34, 60, 86].map((x) => s.ell(x, 3, x + 14, 9))), '#ffffff', null, '#cfdff8', INK); return s.done(W0 / 2 + 1 | 0, 24); }), w / 2, y);
  pix(g, t, w / 2, y - 4 * p); pix(g, u, w / 2, y + 7 * p); fluff(g, w / 2 - 120 * s, h - 225 * s); fluff(g, w / 2 + 130 * s, h - 160 * s);
  $('soon').style.height = 210 * s + 'px';
}
$('soon').addEventListener('click', () => { wake(); $('soon').blur(); shutTip(); sfx.tick(); say('The Frosty Hills.|Coming soon!'); });


// Each stop is a thick button: green when done, yellow when it is next, grey while it is closed.
const CHIP = (s, x, y, w, n, tone) => { s.part(s.rr(x, y, x + w - 1, y + 10, 2), ...tone, INK, 1); if (n !== '') { const c = NUM5[n].split(' '); c.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') s.dot('#ffffff', [x + (w - 5 >> 1) + i, y + 2 + j]); })); } };
const NUM5 = { 1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.', 2: '.###. #...# ....# ..##. .#... #.... #####', 3: '####. ....# ....# .###. ....# ....# ####.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', '?': '.###. #...# ....# ..##. ..#.. ..... ..#..' };
const GREEN = ['#3faa3e', '#94e07a', '#27793a'], PT = (s, p, tone) => s.part(s.poly(...p), ...tone, INK);
const STOP_ART = { // drawn around 0, 0, about 30 by 24 pixels
  learn: (s) => { CHIP(s, -16, -5, 14, 2, REDLOG); CHIP(s, -1, -5, 17, 3, BLUELOG); },
  fill: (s) => { CHIP(s, -16, -5, 14, 2, REDLOG); const m = s.rr(1, -5, 15, 5, 2), o = m.map((v, i) => v && !inset(s, m, 1)[i] ? 1 : 0); s.part(s.and(o, (x, y) => (x + y) % 4 > 1), INK); NUM5['?'].split(' ').forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') s.dot(INK, [6 + i, -3 + j]); })); },
  share: (s) => { PT(s, [[0, -14], [6, -8], [2, -8], [2, 8], [6, 8], [0, 14], [-6, 8], [-2, 8], [-2, -8], [-6, -8]], CREAM); CHIP(s, -11, -5, 23, 4, WOOD); },
  three: (s) => { CHIP(s, -16, -12, 14, 2, REDLOG); CHIP(s, -1, -12, 17, 3, BLUELOG); CHIP(s, -6, 1, 13, 1, GREEN); },
  beaver: (s) => { for (const x of [-13, 7]) s.part(s.ell(x, -6, x + 6, 0), '#8a5430', null, '#5a3318', INK); s.part(s.ell(-12, -9, 12, 11), ...FURB, INK); s.part(s.ell(-7, 1, 7, 10), '#e0b184'); s.part(s.rect(-3, 7, -1, 12), '#ffffff', null, null, INK); s.part(s.rect(1, 7, 3, 12), '#ffffff', null, null, INK); s.part(s.rect(-2, 2, 2, 4), INK); for (const x of [-7, 6]) s.part(s.rect(x, 0, x + 1, 3), INK); s.part(s.and(s.ell(-12, -14, 12, 8), (x, y) => y < -4), ...GOLD, INK); s.part(s.rr(-14, -4, 14, -2, 1), '#ffd95c', '#fff3b0', '#d08d12', INK); },
  way: (s) => { s.part(s.rect(-1, -13, 1, 13), ...POLE, INK); PT(s, [[-8, -11], [8, -11], [13, -7], [8, -3], [-8, -3]], CREAM); PT(s, [[8, 1], [-8, 1], [-13, 5], [-8, 9], [8, 9]], CREAM); },
  trip: (s) => { PT(s, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? 6 : 13.500; return [Math.cos(a) * q, Math.sin(a) * q + 1]; }), CREAM); },
};
function stopArt(kind, icon) {
  const s = new Art(44, 42, 21, 17), c = { done: ['#5cc23a', '#93e36a', '#2f8a2c'], now: GOLD, shut: ['#d9ccb2', '#f2e8d2', '#a6977a'] }[kind];
  s.part(s.ell(-19, -8, 19, 21), c[2], null, null, INK); s.part(s.rect(-19, 2, 19, 7), c[2]); for (let y = 2; y < 8; y++) s.dot(INK, [-20, y], [20, y]); s.part(s.ell(-19, -14, 19, 15), c[0], c[1], null, INK, 2);
  const m = s.ell(-15, -11, 15, 12), n = inset(s, m, 1); s.part(m.map((v, i) => v && !n[i] ? 1 : 0), c[1]);
  if (icon) { const t = new Art(44, 42, 21, 17); STOP_ART[icon](t); for (let i = 0; i < t.a.length; i++) if (t.a[i]) { if (kind === 'now') s.a[i] = t.a[i]; else { const v = t.a[i], b = s.a[i]; let o = 255 << 24; for (const q of [0, 8, 16]) o |= Math.round((v >> q & 255) * .42 + (b >> q & 255) * .58) << q; s.a[i] = o >>> 0; } } }
  if (kind === 'done') { const t = s.or(s.line([[-9, 1], [-3, 7], [9, -6]], 4)); s.part(s.grow(t), INK); s.part(t, '#ffffff'); }
  if (kind === 'shut') { s.draw(INK, [[11, 11], [11, 7], [13, 5], [16, 5], [18, 7], [18, 11]], 2); s.part(s.rr(8, 11, 20, 21, 2), ...CREAM, INK); s.part(s.rect(14, 15, 15, 18), INK); }
  return s.done(0, 0);
}
function chestArt(done, open) {
  const s = new Art(42, 40, 20, 20), K = open ? GOLD : ['#d9ccb2', '#f2e8d2', '#a6977a'], W = open ? ['#c9793a', '#eda35c', '#8a4a20'] : ['#b7a88b', '#d8cbb0', '#877a60'];
  if (done) { s.part(s.rr(-15, -17, 14, -5, 3), '#a45c26', '#c9793a', '#6d3a16', INK, 2); s.part(s.rect(-13, -9, 12, -1), '#3c1a22', null, null, INK); } else s.part(s.rr(-16, -15, 15, -1, 6), ...W, INK, 2);
  s.part(s.rr(-15, -1, 14, 15, 2), ...W, INK, 2); for (const x of [-11, 7]) s.part(s.rect(x, done ? 0 : -14, x + 3, 15), ...K); s.part(s.rect(-15, -2, 14, -1), INK); if (!done) { s.part(s.rr(-4, -5, 3, 4, 1), ...K, INK); s.part(s.rect(-1, -2, 0, 1), INK); }
  return s.done(0, 0);
}
function paintStop(g, i) {
  const s = STOPS[i], done = isDone(i), open = isOpen(i);
  if (s.k === 'camp') { paintCamp(g, 2, 27, true); return; }
  shade(g, 0, 18, 42, 6, '#8a6a2c70');
  if (s.k === 'chest') return pix(g, chestArt(done, open)); const kind = done ? 'done' : open ? 'now' : 'shut'; pix(g, stopArt(kind, done ? '' : LEVELS[s.n].id));
}
function layStops() {
  const { s, at: spot } = way;
  $('stops').innerHTML = STOPS.map((d, i) => {
    const size = (d.k === 'camp' ? 76 : 52) * way.p, L0 = LEVELS[d.n], n = d.k === 'level' ? starsOf(d.n) : 0, open = isOpen(i), done = isDone(i);
    const say = d.k === 'level' ? `Level ${d.n + 1}, ${L0.name}, ${done ? 'done, ' + n + ' of 3 stars' : open ? 'ready to play' : 'not open yet'}` : d.k === 'chest' ? `Treasure chest, ${done ? 'empty' : open ? 'ready to open' : 'not open yet'}` : 'The camp';
    return `<button class="stop${d.k === 'chest' && open && !done ? ' ready' : i === here() && d.k === 'level' ? ' now' : ''}" data-i="${i}" aria-label="${say}" style="left:${spot[i].x}px;top:${spot[i].y}px;width:${size}px;height:${size}px"><canvas></canvas>${n ? `<span>${[0, 1, 2].map((j) => `<svg class="${j < n ? '' : 'empty'}"><use href="#i-star"/></svg>`).join('')}</span>` : ''}${d.k === 'level' && open ? `<canvas class="hat" style="${spot[i].x > way.w / 2 ? 'right' : 'left'}:-32%"></canvas>` : ''}</button>`;
  }).join('');
  for (const b of $('stops').children) { const i = +b.dataset.i, n = STOPS[i].k === 'camp' ? 76 : 52, g = fit(b.firstChild, n, n, way.p); g.translate(n / 2, n / 2); paintStop(g, i); const h = b.querySelector('.hat'); if (h) hatIcon(h, hatOf(STOPS[i].n), way.p); }
}

// The bubble under a stop says what it is and starts it.
function showTip(i) {
  const d = STOPS[i], p = way.at[i], el = $('tip'), done = isDone(i), open = isOpen(i), L0 = LEVELS[d.n]; tipFor = i;
  const [head, text, go] = d.k === 'level' ? open ? [`${d.n + 1}. ${L0.name}`, L0.story, done ? 'Play again' : 'Start'] : ['Not yet!', `First finish stop ${STOPS[here()].n + 1}.`]
    : d.k === 'chest' ? done ? ['All empty!', 'You took the berries.'] : ['Not yet!', `First finish stop ${d.after + 1}.`] : done ? ['Everyone is home!', 'Now get 3 stars on every stop.', 'Party time!'] : ['The camp', 'Finish every stop to get here.'];
  const speak = talker ? `<button class="round" data-do="say" aria-label="Read it aloud">${icon('speak')}</button>` : '';
  el.innerHTML = `<h3>${head}</h3><p${go ? '' : ' style="padding-right:54px"'}>${text}</p>${go && d.k === 'level' ? `<small>${L0.about}</small>` : ''}${go || speak ? `<div class="row" ${go ? '' : 'style="position:absolute;right:14px;top:16px;margin:0"'}>${go ? `<button class="big" data-do="go">${go}</button>` : ''}${speak}</div>` : ''}`;
  el.dataset.words = go && d.k === 'level' ? `${L0.name}.|${L0.about}${/[.!]$/.test(L0.about) ? "" : "."}|${L0.story}` : `${head}${/[.!]$/.test(head) ? '' : '.'}|${text}`;
  el.className = !open ? 'shut' : done ? 'done' : ''; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  const w = el.offsetWidth, x = clamp(p.x - w / 2, 12, way.w - w - 12), low = p.y + (d.k === 'camp' ? 66 : done && d.k === 'level' ? 80 : 66) * way.s;
  el.style.left = x + 'px'; el.style.top = low + 'px'; el.style.setProperty('--ax', clamp(p.x - x - 4, 30, w - 38) + 'px');
  lookAt(low + el.offsetHeight / 2 - 60 * way.s);
}
function shutTip() { $('tip').hidden = true; tipFor = -1; }
function lookAt(y, now) { $('trail').scrollTo({ top: y - H * .5, behavior: now || calm ? 'instant' : 'smooth' }); }
function pressStop(i) {
  const d = STOPS[i], b = $('stops').children[i];
  if (walk) { walk = null; foxAt = here(); }
  if (d.k === 'chest' && isOpen(i) && !isDone(i)) {
    save.chests.push(d.id); save.coins += 15; store(); shutTip(); layStops(); $('stops').children[i].classList.add('stamp'); $('purse3').textContent = save.coins; sfx.heart(); sfx.coin();
    const f = document.createElement('div'); f.className = 'plus'; f.textContent = '+15'; f.style.left = way.at[i].x + 'px'; f.style.top = way.at[i].y - 30 * way.s + 'px'; $('way').append(f); setTimeout(() => f.remove(), 1500);
    return;
  }
  if (tipFor === i && !$('tip').hidden && isOpen(i) && d.k === 'level') return enterLevel(d.n); // a second tap on the stop starts it too
  if (!isOpen(i)) { sfx.bonk(); poke(b, 'nope'); } else sfx.tick();
  showTip(i);
}
$('stops').addEventListener('click', (e) => { const b = e.target.closest('.stop'); if (!b) return; wake(); b.blur(); if (held) { held = false; return; } pressStop(+b.dataset.i); });
$('tip').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; wake(); b.blur(); if (b.dataset.do === 'say') say($('tip').dataset.words); else if (STOPS[tipFor].k === 'camp') openTale(ENDING, openTrail); else enterLevel(STOPS[tipFor].n); });
$('way').addEventListener('click', (e) => { if (e.target === $('ground')) shutTip(); });
// For grown-ups: holding a closed stop for three seconds opens every level.
let held = false, holding = 0;
$('stops').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.stop'); held = false; clearTimeout(holding); if (!b || isOpen(+b.dataset.i) || STOPS[b.dataset.i].k !== 'level') return;
  holding = setTimeout(() => { held = true; save.free = true; store(); sfx.flag(); layStops(); showTip(+b.dataset.i); }, 3000);
});
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('stops').addEventListener(t, () => clearTimeout(holding));

function walkTrail(dt) {
  clock += dt; const el = $('walker'), s = way.s, q = way.p, g = fit(el, 64, 70, q);
  let p = beside(foxAt), dir = 'front', face = 1, moving = false;
  if (walk) {
    walk.t += dt; const { path, to } = walk, far = path[path.length - 1].d, d = Math.max(0, walk.t) * 210 * s;
    if (d >= far) { foxAt = to; walk = null; sfx.flag(); p = beside(to); showTip(to); if (STOPS[to].k === 'camp') openTale(ENDING, openTrail); }
    else if (walk.t > 0) {
      const i = Math.max(1, path.findIndex((q) => q.d > d)), a = path[i - 1], b = path[i], f = (d - a.d) / (b.d - a.d || 1), dx = b.x - a.x, dy = b.y - a.y;
      p = { x: a.x + dx * f, y: a.y + dy * f }; moving = true; if (Math.abs(dx) > Math.abs(dy) * .8) { dir = 'side'; face = dx < 0 ? -1 : 1; } else dir = dy < 0 ? 'back' : 'front';
      $('trail').scrollTop += (p.y - H * .5 - $('trail').scrollTop) * Math.min(1, dt * 5);
    }
  }
  g.clearRect(0, 0, 64, 70); g.translate(32, 66); shade(g, 0, 0, 24, 3);
  paintFox(g, { dir, face, moving, run: clock * 6, joy: walk && walk.t < 0 || here() === STOPS.length - 1 && !walk, t: clock, hat: save.hat, outfit: save.outfit });
  const snap = (v) => Math.round(v / q) * q; el.style.transform = `translate(${snap(p.x) - 32 * q}px, ${snap(p.y) - 66 * q}px)`;
}
