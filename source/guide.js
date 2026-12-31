// ---------- a finger guides Fip ----------
// Hold a finger down and Fip follows it. Tap a place and Fip walks there. Tap a log, an apple or a river and Fip goes there and uses it.
let finger = null, goal = null, route = null;
const toWorld = (sx, sy) => ({ x: (sx / cam.p - cam.ox) / PX, y: (sy / cam.p - cam.oy) / PX });
const GRAB = 38; // a finger that starts on Fip holds Fip by the tummy, not by the feet
function stopGuide() { finger = goal = route = null; }

function onFip(w) { return Math.abs(w.x - P.x) < 48 && w.y > P.y - 112 && w.y < P.y + 20; }
function onBubble(w) { const y = P.y - (P.hold ? 186 : 138); return Math.abs(w.x - P.x) < 58 && Math.abs(w.y - y) < 30; }
// What the child wants from the thing under the finger: where to go, and what the paw should do there.
function wishAt(w, tapped) {
  const on = (x, y, rx, up, down) => Math.abs(w.x - x) < rx && w.y > y - up && w.y < y + down;
  const tasks = L.tasks.filter((t) => t.q && !t.solved && t.from.includes(lastHere));
  const river = () => {
    for (const t of tasks) for (const c of t.ch) if (!c.full && c.from === lastHere) {
      const dx = w.x - c.dock.x, dy = w.y - c.dock.y, a = dx * c.dx + dy * c.dy, k = P.hold ? 'lay' : tapped && !single(t) && c.laid.length ? 'back' : '';
      if (k && a > -50 && a < RIVER + 30 && Math.abs(c.dx ? dy : dx) < 80) return { x: c.dock.x - c.dx * 25, y: c.dock.y - c.dy * 25, ok: (d) => d.k === k && active.fc === c };
    }
  };
  if (P.hold) {
    const b = active && active.beaver; if (b && b.isle === lastHere && on(b.x, b.y, 85, 130, 70)) return { x: b.x, y: b.y + 90, ok: (d) => d.k === 'table' || d.k === 'small' };
    const r = river(); if (r) return r;
  }
  for (const t of tasks) {
    if (t.type === 'fetch') {
      if (t.basket && on(t.x, t.y, 105, 175, 30)) return { x: t.x, y: t.y + 80, ok: (d) => d.k === 'feed' };
      const a = L.apples.filter((o) => !o.got && on(o.x, o.y, 40, 56, 26)).sort((p, q) => Math.hypot(p.x - w.x, p.y - w.y) - Math.hypot(q.x - w.x, q.y - w.y))[0];
      if (a) return { x: a.x, y: a.y, ok: (d) => d.k === 'apple' && d.o === a };
    } else if (t.pileAt === lastHere) { // a short log is hard to hit, so each log answers a wide margin round it, and the nearest one wins
      let best = null, least = 1e9;
      for (const l of t.logs) if (!l.used && !l.off && l !== P.hold) {
        const p = logAt(t, l), half = Math.max(l.v * t.q.U / 2, 23), gap = Math.hypot(Math.max(0, Math.abs(w.x - p.x) - half), w.y - p.y);
        if (on(p.x, p.y, half + 30, 46, 46) && gap < least) { least = gap; best = [l, p]; }
      }
      if (best) { const [l, p] = best; return { x: p.x, y: p.y + 6, ok: (d) => d.k === 'grab' && d.o === l }; }
    }
  }
  return P.hold ? null : river();
}

function fingerDown(id, x, y) {
  const w = toWorld(x, y); goal = route = null;
  finger = { id, x, y, x0: x, y0: y, t: performance.now(), moved: false, on: onFip(w), bubble: !onFip(w) && onBubble(w) };
  if (P.cut) slideCut(w);
}
function fingerMove(x, y) {
  finger.x = x; finger.y = y; if (Math.hypot(x - finger.x0, y - finger.y0) > 14) finger.moved = true;
  if (P.cut) slideCut(toWorld(x, y));
}
function fingerUp(lost) {
  const f = finger, tapped = !f.moved && performance.now() - f.t < 450; finger = route = null; if (lost || mode !== 'play') return;
  const w = toWorld(f.x, f.y), d = pawDoes(); if (P.cut) return tapped && leaveCut(w);
  if (f.on && f.moved) w.y += GRAB;
  // lifting the finger where Fip stands does what the bubble shows, so a child can drag Fip to a log and let go
  if (!tapped && d && d.k !== 'back' && Math.hypot(w.x - P.x, w.y - P.y) < 45) return paw();
  const wish = wishAt(w, tapped);
  if (tapped && (f.on || f.bubble)) { // a tap on Fip is the paw button; lifting a log back out needs a tap on the bubble
    if (d && (f.bubble || d.k !== 'back')) return paw();
    if (!wish) { P.joy = Math.max(P.joy, .5); sfx.tick(); return; } // something may lie behind Fip
  }
  goal = { x: w.x, y: w.y, still: 0, ...wish };
}
// At the beaver's table the finger slides the cut along the log. A tap on the paw print under it cuts.
function slideCut(w) {
  const k = P.cut, b = k.t.beaver, u = Math.max(k.t.q.U, 24), v = k.l.v; if (Math.abs(w.y - b.y - 6) > 62 || onPrint(w)) return;
  const n = clamp(Math.round((w.x - b.x + v * u / 2) / u), 1, v - 1); if (n !== k.at) { k.at = n; sfx.tick(); drawEq(k.t); }
}
const onPrint = (w) => { const k = P.cut, b = k.t.beaver, u = Math.max(k.t.q.U, 24); return Math.abs(w.x - b.x + (k.l.v / 2 - k.at) * u) < 34 && Math.abs(w.y - b.y - 52) < 26; };
function leaveCut(w) {
  const k = P.cut, b = k.t.beaver; if (onPrint(w) || onFip(w)) return paw();
  if (Math.abs(w.x - b.x) > k.l.v * Math.max(k.t.q.U, 24) / 2 + 80 || w.y > b.y + 190 || w.y < b.y - 150) { P.hold = k.l; P.cut = null; sfx.back(); calmCard(k.t); }
}

// ---------- finding a way round water, trees and tents ----------
// The map is cut into small squares. What never moves is worked out once per level.
const CELL = 20, grids = [];
function gridOf() {
  if (grids[level]) return grids[level];
  const is = Object.values(ISLES), x0 = Math.floor(Math.min(...is.map((i) => i.x)) / CELL) - 1, y0 = Math.floor(Math.min(...is.map((i) => i.y)) / CELL) - 1, w = Math.ceil(Math.max(...is.map((i) => i.x + i.w)) / CELL) - x0 + 2, h = Math.ceil(Math.max(...is.map((i) => i.y + i.h)) / CELL) - y0 + 2;
  const T = M.tent, hard = M.plants.filter((p) => p.solid).map((p) => [p.x, p.y - 6, p.solid]);
  for (const t of M.tasks) if (t.beaver) hard.push([t.beaver.x, t.beaver.y, 40]);
  hard.push([T.x - 70, T.y - 30, 62], [T.x, T.y - 40, 66], [T.x + 70, T.y - 30, 62], [M.fire.x, M.fire.y - 6, 30]); for (const l of M.lamps) hard.push([l.x, l.y - 4, 12]);
  return grids[level] = { x0, y0, w, h, hard, seen: new Uint8Array(w * h) }; // 0 not looked at, 1 free, 2 water, 3 something solid
}
// The way from a to b, as points to walk to in straight lines. If b cannot be reached, the way to the nearest place.
// A long way round is only taken when asked for, so Fip never runs off behind a child's back.
function findWay(a, b, long) {
  const g = gridOf(), { x0, y0, w, h, seen } = g, f = L.feed, moving = L.capys.map((c) => [c.x, c.y - 8, 34]); if (f && !f.solved) moving.push([f.x - 20, f.y - 20, 62], [f.x + 40, f.y - 20, 58]);
  const miss = (list, x, y, pad) => list.every(([p, q, r]) => (x - p) ** 2 + (y - q) ** 2 > (r + pad) ** 2), cell = (i) => ({ x: (x0 + i % w) * CELL, y: (y0 + Math.floor(i / w)) * CELL });
  const free = (n) => { const c = cell(n); seen[n] ||= !isleOf(c.x, c.y) ? 2 : miss(g.hard, c.x, c.y, 15) ? 1 : 3; return (seen[n] === 1 || seen[n] === 2 && onBridge(c.x, c.y)) && miss(moving, c.x, c.y, 15); };
  const close = g.hard.filter(([x, y, r]) => Math.abs(x - a.x) < 900 && Math.abs(y - a.y) < 900), open = (x, y) => dry(x, y) && miss(close, x, y, 13) && miss(moving, x, y, 13);
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 8); for (let i = 1; i <= n; i++) if (!open(p.x + (q.x - p.x) * i / n, p.y + (q.y - p.y) * i / n)) return false; return true; };
  if (Math.hypot(a.x - b.x, a.y - b.y) < 900 && clear(a, b)) return [b];
  const from = new Int32Array(w * h).fill(-2), steps = new Uint16Array(w * h), queue = []; // -2 not seen, -1 a start, -3 blocked
  const sx = Math.round(a.x / CELL) - x0, sy = Math.round(a.y / CELL) - y0, far = Math.hypot(a.x - b.x, a.y - b.y) * 2.5 + 700;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = sx + i, Y = sy + j, n = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && free(n)) { from[n] = -1; queue.push(n); } }
  if (!queue.length) return [b];
  let best = queue[0], least = 1e9, there = false;
  for (let k = 0; k < queue.length; k++) {
    const n = queue[k], c = cell(n), d = Math.hypot(c.x - b.x, c.y - b.y), gone = steps[n] * CELL, x = n % w, y = Math.floor(n / w); if (!long && gone > far) break;
    if (d < CELL * .75) { best = n; there = true; break; } if (d + gone * .15 < least) { least = d + gone * .15; best = n; }
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, m = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || from[m] !== -2) continue; if (free(m)) { from[m] = n; steps[m] = steps[n] + 1; queue.push(m); } else from[m] = -3; }
  }
  const path = []; for (let n = best; n >= 0; n = from[n]) path.unshift(cell(n)); if (there && open(b.x, b.y)) path.push(b);
  // walk straight wherever nothing is in the way
  const out = []; let at = a, i = 0; while (i < path.length && out.length < 6) { let j = i; while (j + 1 < path.length && clear(at, path[j + 1])) j++; out.push(at = path[j]); i = j + 1; }
  if (i < path.length) out.push(path[path.length - 1]);
  return out;
}
// The arrow beside Fip follows the bridges instead of pointing straight over the water.
let ahead = null;
function wayTo(t) {
  if (!ahead || ahead.x !== t.x || ahead.y !== t.y || clock - ahead.at > .5) { const p = findWay(P, t, true); ahead = { x: t.x, y: t.y, at: clock, p: p.find((q) => Math.hypot(q.x - P.x, q.y - P.y) > 60) || t }; }
  return ahead.p;
}

// Which way to walk now: x and y from -1 to 1
function guide(dt) {
  if (!finger && !goal || P.cut) return [0, 0];
  if (P.stuck > 0) return [0, 0];
  if (goal && goal.ok) { const d = pawDoes(); if (d && goal.ok(d)) { goal = route = null; paw(); return [0, 0]; } }
  let to = goal; if (finger) { if (!finger.moved && (finger.on || finger.bubble || performance.now() - finger.t < 120)) return [0, 0]; to = toWorld(finger.x, finger.y); if (finger.on) to.y += GRAB; }
  if (!route || (route.t -= dt) <= 0 || Math.hypot(route.to.x - to.x, route.to.y - to.y) > 30) {
    route = { to: { ...to }, t: .4, way: findWay(P, to) };
    // Boxed in between bushes, rocks and the shore, no way leads anywhere: squeeze out through the leaves, towards the middle of the island.
    const end = route.way[route.way.length - 1], i = ISLES[isleOf(P.x, P.y)];
    if (i && Math.hypot(end.x - P.x, end.y - P.y) < 30 && Math.hypot(to.x - P.x, to.y - P.y) > 60) {
      const mid = { x: i.x + 400, y: i.y + 340 }, back = findWay(P, mid).pop(); // a fox at the water's edge can still walk back inland; a boxed-in one cannot
      if (Math.hypot(back.x - mid.x, back.y - mid.y) > 40 && Math.hypot(mid.x - P.x, mid.y - P.y) > 60) { route.way = [mid]; route.t = .6; P.squeeze = .6; }
    }
  }
  const way = route.way; while (way.length > 1 && Math.hypot(way[0].x - P.x, way[0].y - P.y) < 12) way.shift();
  const dx = way[0].x - P.x, dy = way[0].y - P.y, d = Math.hypot(dx, dy), end = way.length === 1;
  if (goal) { // give up when nothing moves any more
    goal.still = Math.hypot(P.x - (goal.px ?? 1e9), P.y - (goal.py ?? 1e9)) < 6 ? goal.still + dt : (goal.px = P.x, goal.py = P.y, 0);
    if (goal.still > .7) { goal = route = null; return [0, 0]; }
  }
  if (end && d < (finger ? 12 : 7)) { if (goal && !goal.ok) goal = route = null; return [0, 0]; }
  if (!save.guided && (led += dt) > .8) { save.guided = true; store(); }
  const m = end ? clamp(d / 34, .3, 1) : 1; return [dx / d * m, dy / d * m];
}

// A paw print marks where Fip is going. Until a child has guided Fip once, a hand shows how.
let lesson = 0, led = 0;
function paintFinger(g) {
  if (P.cut) return;
  const to = finger ? finger.moved || !finger.on ? toWorld(finger.x, finger.y) : null : goal;
  if (to && Math.hypot(to.x - P.x, to.y - P.y) > 60) { pawPrint(g, to.x + 2.5, to.y + 2.5, '#1c4a14'); pawPrint(g, to.x, to.y, '#ffffff'); }
  if (!touchy || save.guided) return;
  if (finger || goal || P.moving || !lesson) lesson = clock; const wait = clock - lesson, t = (wait - 1) % 2.6; if (wait < 1 || t > 2.1) return;
  const k = calm ? 1 : clamp((t - .4) / 1.1, 0, 1), x = P.x + 10 + k * 150, y = P.y - 30;
  for (let i = 0; i < k * 6; i++) shade(g, P.x + 40 + i * 22, y + 4, 4, 2, '#ffffffc0');
  pix(g, keep('hand', () => { const s = new Art(20, 24); s.part(s.or(s.rr(6, 1, 9, 14, 1), s.rr(3, 11, 16, 21, 3), s.rr(10, 8, 16, 14, 2), s.poly([1, 11], [3, 10], [6, 14], [6, 18])), '#ffffff', null, '#d9ccb2', INK, 2); s.draw('#d9ccb2', [[11, 10], [11, 13]]); s.draw('#d9ccb2', [[14, 10], [14, 13]]); return s.done(7, 2); }), x, y);
}
