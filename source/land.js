// ---------- islands, rivers, logs and bridges ----------
// Grass with soft lighter patches and small tufts. r is a seeded random, so a place always looks the same.
function turf(s, r, look, m) {
  const { w, h, a } = s, G = ink32(look.grass), L = ink32(blend(look.grass, '#fbffb0', .24)), T = ink32(look.tuft), on = (i) => !m || m[i];
  for (let i = 0; i < a.length; i++) if (on(i)) a[i] = G;
  for (let n = w * h / 1500; n > 0; n--) { const x = Math.floor(r() * w), y = Math.floor(r() * h), d = 10 + Math.floor(r() * 16); for (let j = Math.max(0, y - (d / 3 | 0)); j < Math.min(h, y + d / 3); j++) for (let i = Math.max(0, x - d); i < Math.min(w, x + d); i++) { const q = ((i - x) / d) ** 2 + ((j - y) / (d / 3)) ** 2; if ((q < .55 || q < 1 && (i + j) % 2 === 0) && on(j * w + i)) a[j * w + i] = L; } }
  for (let n = w * h / 460; n > 0; n--) { const x = Math.floor(r() * (w - 7)), y = 4 + Math.floor(r() * (h - 4)); if (on(y * w + x) && on(y * w + x + 6)) for (const [i, j] of [[0, -2], [1, -1], [1, 0], [3, -3], [3, -2], [3, -1], [3, 0], [5, -1], [5, 0], [6, -2]]) a[(y + j) * w + x + i] = T; }
}
const SAND = ['#f0d08a', '#ffe8b4', '#c99f56'];
// A sandy path: discs along a line, with a lit and a shaded edge and a few pebbles
function sandy(s, lines, width, r, inside) {
  const m = new Uint8Array(s.w * s.h), R = width / 2;
  for (const pts of lines) for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 2)); for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n; for (let j = Math.max(0, Math.ceil(y - R)); j <= Math.min(s.h - 1, y + R); j++) { const e = Math.sqrt(R * R - (j - y) ** 2); for (let q = Math.max(0, Math.ceil(x - e)); q <= Math.min(s.w - 1, x + e); q++) m[j * s.w + q] = 1; } } }
  if (inside) for (let i = 0; i < m.length; i++) m[i] &= inside[i];
  s.part(m, ...SAND, null, 2); const D = ink32(SAND[2]); for (let n = s.w * s.h / 160; n > 0; n--) { const i = Math.floor(r() * m.length); if (m[i] && m[i + 2] && m[i - 2]) s.a[i] = D; }
}
const inset = (s, m, n) => { const { w, h } = s; let o = m; for (; n > 0; n--) { const p = o; o = p.map((v, i) => { const x = i % w; return v && x && x < w - 1 && i >= w && i < w * (h - 1) && p[i - 1] && p[i + 1] && p[i - w] && p[i + w] ? 1 : 0; }); } return o; };
const wavy = (pts) => { // corner points to a smooth line
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out = [];
  for (let j = 0; j < n; j++) { const a = mid(pts[(j + n - 1) % n], pts[j]), b = pts[j], c = mid(b, pts[(j + 1) % n]); for (let k = 0; k < 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } } return out;
};
// Island shapes: wobbly shores, but straight where a bridge lands
function shapeIsles() {
  M.shore = {}; M.track = {};
  for (const k in ISLES) {
    const i = ISLES[k], r = seeded(k.charCodeAt(0) * 991 + LEVELS[level].seed * 37), pts = [];
    const flat = (x, y) => M.cross.some((c) => Math.hypot(x - c.dock.x, y - c.dock.y) < 100 || Math.hypot(x - c.dock.x - c.dx * RIVER, y - c.dock.y - c.dy * RIVER) < 100);
    const put = (x, y, nx, ny) => { const o = flat(x, y) ? 0 : 5 + r() * 26; pts.push([x + nx * o, y + ny * o]); };
    for (let t = 70; t <= i.w - 50; t += 58) put(i.x + t, i.y, 0, -1);
    for (let t = 60; t <= i.h - 40; t += 58) put(i.x + i.w, i.y + t, 1, 0);
    for (let t = i.w - 60; t >= 50; t -= 58) put(i.x + t, i.y + i.h, 0, 1);
    for (let t = i.h - 60; t >= 40; t -= 58) put(i.x, i.y + t, -1, 0);
    M.shore[k] = wavy(pts);
  }
  for (const [k, t] of M.trails) {
    const q = t.map(([x, y]) => [ISLES[k].x + x, ISLES[k].y + y]), out = [q[0]];
    for (let j = 1; j < q.length - 1; j++) { const a = out[out.length - 1], b = q[j], c = j === q.length - 2 ? q[j + 1] : [(q[j][0] + q[j + 1][0]) / 2, (q[j][1] + q[j + 1][1]) / 2]; for (let n = 1; n <= 10; n++) { const s = n / 10, u = 1 - s; out.push([u * u * a[0] + 2 * u * s * b[0] + s * s * c[0], u * u * a[1] + 2 * u * s * b[1] + s * s * c[1]]); } }
    if (q.length === 2) out.push(q[1]); (M.track[k] ||= []).push(out);
  }
}
// Each island is painted once and then kept.
const PADX = 18, PADY = 18, isleCache = new Map();
function isleArt(k) {
  const id = level + k; let c = isleCache.get(id); if (c) return c;
  const i = ISLES[k], w = Math.round(i.w * PX) + PADX * 2, h = Math.round(i.h * PX) + PADY * 2 + 6, s = new Art(w, h), r = seeded(k.charCodeAt(0) * 71 + level * 13), to = ([x, y]) => [(x - i.x) * PX + PADX, (y - i.y) * PX + PADY], look = M.look;
  const m = s.poly(...M.shore[k].map(to)), a = s.a, foam = ink32(blend(look.wave, '#ffffff', .45)), C1 = ink32('#a8663a'), C2 = ink32('#74421f'), I = ink32(INK);
  // a low bank under the south shore, with foam around everything
  const bank = new Uint8Array(m); for (let q = 1; q < 8; q++) for (let j = h - 1; j > 0; j--) for (let x = 0; x < w; x++) { const n = j * w + x; if (!m[n] && j >= q && m[n - q * w] && !bank[n]) { bank[n] = 1; a[n] = q === 1 || q === 7 ? I : q < 4 ? C1 : C2; } }
  const f1 = s.grow(bank), f2 = s.grow(s.grow(f1)); for (let n = 0; n < a.length; n++) if (!bank[n]) { if (f1[n]) a[n] = foam; else if (f2[n] && (n % w * 7 + Math.floor(n / w) * 3) % 11 < 6) a[n] = ink32(look.wave); }
  turf(s, r, look, m); const in1 = inset(s, m, 1), in5 = inset(s, in1, 4), in6 = inset(s, in5, 1), dk = ink32('#d9b56a'), sd = ink32('#f5dc9a'), so = ink32(blend('#f5dc9a', look.grass, .5));
  for (let n = 0; n < a.length; n++) if (m[n]) { if (!in1[n]) a[n] = dk; else if (!in5[n]) a[n] = sd; else if (!in6[n]) a[n] = so; }
  sandy(s, (M.track[k] || []).map((t) => t.map(to)), 27, r, m);
  c = s.done(PADX, PADY); if (isleCache.size > 14) isleCache.clear(); isleCache.set(id, c); return c;
}
const paintIsle = (g, k) => pix(g, isleArt(k), ISLES[k].x, ISLES[k].y);
function paintWater(g, x0, y0, x1, y1, look = M.look) {
  g.fillStyle = look.water; g.fillRect(x0, y0, x1 - x0, y1 - y0); const deep = blend(look.water, '#1a3fa0', .22);
  const dash = keep('dash' + deep, () => { const s = new Art(15, 2); s.part(s.or(s.rect(3, 0, 14, 0), s.rect(0, 1, 9, 1)), deep); return s.done(0, 0); }), wave = keep('wave' + look.wave, () => { const s = new Art(9, 2); s.dot(look.wave, ...[1, 0, 0, 1, 1, 0, 0, 1].map((b, i) => [i, b])); return s.done(0, 0); });
  for (let j = Math.floor(y0 / 46); j * 46 < y1; j++) for (let i = Math.floor(x0 / 118) - 1; i * 118 < x1; i++) {
    const n = ((i * 7 + j * 13) % 5 + 5) % 5, drift = calm ? 0 : Math.round(Math.sin(clock * .8 + j * 1.7) * 3) * 2.500, x = i * 118 + (j & 1) * 55 + n * 9, y = j * 46 + n * 6;
    pix(g, n % 3 ? dash : wave, x + drift, y);
  }
}

// ---------- logs, rivers and their measuring ropes ----------
const RED = '#e0352b', BLUE = '#2a68d0', REDLOG = ['#ef5a4a', '#ff9a8a', '#a8231f'], BLUELOG = ['#4a8ff0', '#9cc6ff', '#24519f'], OLDLOG = ['#d98f62', '#f7bd94', '#96532e'], DULL = ['#b9ad99', '#ddd3c2', '#8c7d67'];
// One notch for each step. Logs are drawn lying or standing, so the light always falls the same way.
function logArt(L, v, up, tone, plain) {
  return keep(['log', L, v, up, tone[0], plain].join(), () => {
    const T = 19, s = up ? new Art(T + 6, L + 2, 3, 1) : new Art(L + 2, T + 4, 1, 1), m = up ? s.rr(0, 0, T - 1, L - 1, 3) : s.rr(0, 0, L - 1, T - 1, 3), u = L / v;
    s.part(m, ...tone, INK, 2); const box = (a, b, c, d) => up ? s.rect(b, a, d, c) : s.rect(a, b, c, d);
    for (let i = 1; i < v; i++) { const x = Math.round(i * u); s.part(box(x, 1, x, T - 2), tone[2]); if (u > 7) s.part(box(x + 1, 1, x + 1, T - 3), tone[1]); }
    if (u > 9) for (let i = 0; i < v; i++) { const x = Math.round(i * u); for (const [a, b] of [[4, 5], [5, 5], [7, 12], [3, 13]]) if (a < u - 2) s.dot(tone[2], up ? [b, x + a] : [x + a, b]); }
    if (!plain && L < 18) { s.part(m, tone === DULL ? '#e6dfcf' : '#fff3d6', '#ffffff', '#d9b98a', INK, 2); }
    if (!plain) { // the number sits on a cream disc, or on the whole log when that is too short
      const two = v > 9, w = two ? 19 : 15, cx = up ? T / 2 : L / 2, cy = up ? L / 2 : T / 2, dull = tone === DULL; if (L >= 18) s.part(s.rr(Math.round(cx - w / 2), Math.round(cy - 7.5), Math.round(cx - w / 2) + w - 1, Math.round(cy - 7.5) + 14, 7), dull ? '#e6dfcf' : '#fff3d6', '#ffffff', '#d9b98a', INK);
      const t = words(v, dull ? '#8c7d67' : INK).art, X = Math.round(cx - t.w / 2) + s.ox, Y = Math.round(cy - t.h / 2) + s.oy; for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (t.a[j * t.w + i] && Y + j >= 0 && Y + j < s.h && X + i >= 0 && X + i < s.w) s.a[(Y + j) * s.w + X + i] = t.a[j * t.w + i];
    }
    return s.done(up ? T >> 1 : 0, up ? 0 : T >> 1);
  });
}
// ang is a quarter turn: logs always point along one of the four directions
function paintLog(g, x, y, len, v, ang, tone = WOOD, dim) {
  const dx = Math.round(Math.cos(ang)), dy = Math.round(Math.sin(ang)), up = !!dy, X = dx < 0 ? x - len : x, Y = dy < 0 ? y - len : y, m = g.getTransform(), k = Math.hypot(m.a, m.b);
  const L = Math.abs(m.b) > 1e-4 ? Math.round(len * k) : Math.max(3, Math.round(up ? m.d * (Y + len) + m.f : m.a * (X + len) + m.e) - Math.round(up ? m.d * Y + m.f : m.a * X + m.e));
  pix(g, logArt(L, v, up, dim ? DULL : tone), X, Y);
}
const ROPES = [['#ef3f3f', '#ff9a8a', '#a8231f'], ['#3a7fe6', '#8fbcff', '#24519f'], ['#3faa3e', '#8fe06a', '#27793a'], ['#8a5ad8', '#c4a4ff', '#5a32a0']];
function rope(g, c, a, b, col, text) { // a coloured rope with one knot per step
  const u = unit(c) * PX, n = b - a, L = Math.round(n * u), up = !!c.dy, r = u < 8 ? 2 : 3;
  const art = keep(['rope', L, n, up, col].join(), () => { const s = up ? new Art(10, L + 9, 4, 4) : new Art(L + 9, 10, 4, 4), C = ROPES[col]; s.part(up ? s.rect(-1, 0, 1, L) : s.rect(0, -1, L, 1), C[0], null, C[2], INK); for (let i = 0; i <= n; i++) { const q = Math.round(i * u); s.part(up ? s.ell(-r, q - r, r - 1, q + r - 1) : s.ell(q - r, -r, q + r - 1, r - 1), ...C, INK); } return s.done(0, 0); });
  const side = up ? 0 : -40, off = up ? 44 : 0, from = c.dx < 0 || c.dy < 0 ? b : a, x = c.dock.x + c.dx * from * unit(c), y = c.dock.y + c.dy * from * unit(c); // the rope hangs beside the bridge line
  pix(g, art, x + off, y + side);
  const mid = (a + b) / 2 * unit(c), t = words(text, '#ffffff', ROPES[col][2], u * n < (up ? 18 : String(text).length * 14 - 2) ? 1 : 2); pix(g, t, c.dock.x + c.dx * mid + (up ? 58 + t.width / 2 / PX : 0), c.dock.y + c.dy * mid + (up ? 0 : -82));
}
const planks = (up, n) => keep('planks' + up + n, () => { const t = 7, W = 30, s = up ? new Art(W + 2, n * t + 3, 1, 1) : new Art(n * t + 3, W + 2, 1, 1); for (let i = 0; i < n; i++) s.part(up ? s.rr(0, i * t, W - 1, i * t + t - 2, 1) : s.rr(i * t, 0, i * t + t - 2, W - 1, 1), '#d99a58', '#f7cd8f', '#8a4d22', INK); return s.done(up ? W >> 1 : 0, up ? 0 : W >> 1); });
function paintCrossing(g, c) {
  const up = !!c.dy, t = c.t, u = t.q ? unit(c) : 0, reach = c.need * u, boards = (from, to) => { const n = Math.max(1, Math.round((to - from) * PX / 7)), a = c.dx < 0 || c.dy < 0 ? -to : from; pix(g, planks(up, n), c.dock.x + (up ? 0 : a), c.dock.y + (up ? a : 0)); };
  boards(-50, 0);
  if (u && reach < RIVER - 2) { // a jetty when the river is narrower than usual
    for (let q = reach + 20; q < RIVER; q += 50) for (const v of [-34, 34]) shade(g, c.dock.x + c.dx * q + (up ? v : 0), c.dock.y + c.dy * q + (up ? 0 : v) + 14, 8, 3, '#1a3f7050'); boards(reach, RIVER + 50);
  } else boards(RIVER, RIVER + 50);
  if (!u) return;
  if (!t.solved && !c.full) {
    if (!single(t)) rope(g, c, 0, c.need, 3, c.need);
    else { let s = 0; t.q.parts.forEach((v, i) => { rope(g, c, s, s + v, i, t.type === 'gap' && i ? '?' : v); s += v; }); }
  }
  let s = 0; const ang = Math.atan2(c.dy, c.dx), lay = (v, tone) => { paintLog(g, c.dock.x + c.dx * s * u, c.dock.y + c.dy * s * u, v * u, v, ang, tone); s += v; };
  if (c.pre) lay(c.pre, OLDLOG);
  for (const l of c.laid) lay(l.v);
}
function paintPile(g, t) {
  if (!t.logs || t.solved) return;
  for (const l of t.logs) {
    if (l.used || l === P.hold || P.cut && P.cut.l === l) continue;
    const p = logAt(t, l), w = l.v * t.q.U; shade(g, p.x, p.y + 24, Math.round(w * PX) - 4, 3);
    paintLog(g, p.x - w / 2, p.y, w, l.v, 0, WOOD, l.off);
  }
}
function paintFlying(g, c) {
  const a = c.anim; if (!a) return;
  const u = unit(c), len = a.l.v * u, ang = Math.atan2(c.dy, c.dx), q = clamp(a.t / .5, 0, 1), e = q * q * (3 - 2 * q);
  const sx = c.dock.x + c.dx * a.start * u + c.dx * len / 2, sy = c.dock.y + c.dy * a.start * u + c.dy * len / 2;
  const f = clamp((a.t - .7) / .6, 0, 1), turn = c.dx < 0 ? 0 : ang; // facing left needs no spin: the log just slides over
  const x = a.x + (sx - a.x) * e, y = a.y + (sy - a.y) * e - Math.sin(q * Math.PI) * 40, r = turn * e + (a.ok ? 0 : (a.long ? -.35 : .4) * f + (a.t > .5 && a.t < .7 ? Math.sin(a.t * 70) * .04 : 0));
  g.save(); g.translate(x + c.dy * -10 * f, y + 34 * f); g.globalAlpha = 1 - Math.max(0, f - .6) * 2.5; g.rotate(r); paintLog(g, -len / 2, 0, len, a.l.v, 0); g.restore();
}
const ring = (g, x, y, w, h) => pix(g, keep(`ring${w},${h}`, () => { const s = new Art(w + 6, h + 6), o = s.rr(1, 1, w + 3, h + 3, 6), i = s.rr(3, 3, w + 1, h + 1, 4); s.part(o.map((v, n) => v && !i[n] ? 1 : 0), '#ffffff', null, null, '#2b1a2e70'); return s.done(w / 2 + 2 | 0, h / 2 + 2 | 0); }), x, y);
const bubble = (w, h) => keep(`bub${w},${h}`, () => { const s = new Art(w + 2, h + 8), k = w >> 1; s.part(s.rr(1, 1, w, h, 4), '#ffffff', null, '#cfd8ee', INK); s.part(s.poly([k - 3, h + 1], [k + 4, h + 1], [k, h + 5]), '#ffffff', null, null, INK); s.part(s.rect(k - 3, h - 1, k + 4, h), '#ffffff'); return s.done(k + 1, h / 2 + 1 | 0); });
function paintGuides(g) {
  if (mode !== 'play') return; paintFinger(g);
  const d = pawDoes(), n = calm ? 0 : Math.sin(clock * 5) * 4;
  if (P.hold && active && !(d && (d.k === 'lay' || d.k === 'table'))) {
    const t = active, saw = t.beaver && t.beaver.isle === lastHere && !canFinish(t, lastHere) && P.hold.v > 1;
    if (saw) arrow(g, t.beaver.x, t.beaver.y - 142 + n, Math.PI / 2, 1);
    else for (const c of t.ch) if (!c.full && c.from === lastHere) arrow(g, c.dock.x - c.dx * 25, c.dock.y - c.dy * 25 - 64 + n, Math.PI / 2, 1);
  }
  if (d && d.k === 'grab') { const p = logAt(active, d.o); ring(g, p.x, p.y, Math.round(d.v * active.q.U * PX) + 6, 25); }
  if (d && d.k === 'apple') ring(g, d.o.x, d.o.y - 18, 22, 22);
  if (d && d.k !== 'chop') { // what the paw button will do
    const act = { grab: '#c9803f', lay: '#4fb52c', back: '#2f8fe0', apple: '#e8392c', feed: '#4fb52c', table: '#ff8a2b', small: '#b9ad99' }[d.k], y = P.y - (P.hold ? 186 : 138) + n, two = d.v > 9;
    pix(g, bubble(d.v ? two ? 41 : 34 : 24, 19), P.x, y); pawPrint(g, P.x - (d.v ? two ? 26 : 18 : 0), y + 1, act); if (d.v) pix(g, words(d.v, INK), P.x + (two ? 24 : 22), y);
  }
  if (!d && P.wait > 0 && L.pals.some((p) => !p.found)) { // the campfire party waits for everyone
    pix(g, bubble(100, 30), P.x, P.y - 156); L.pals.forEach((p, i) => { g.save(); g.translate(P.x + (i - 1) * 80, P.y - 128); g.globalAlpha = p.found ? 1 : .3; paintPal(g, p.k, 0); g.restore(); });
  }
  const t = nextStop();
  if (t && !active && Math.hypot(t.x - P.x, t.y - P.y) > 230) { const to = wayTo(t), a = Math.atan2(to.y - P.y, to.x - P.x); arrow(g, P.x + Math.cos(a) * (96 + n), P.y - 44 + Math.sin(a) * (100 + n), a, .85); }
}
function paintHelper(g) { // she wades in and holds the bridge up
  const t = L.tasks.find((k) => k.helper), o = clamp((L.feed.open - .35) / .65, 0, 1); if (!t || !o) return;
  const c = t.ch[0], x = c.dock.x + c.dx * RIVER / 2, y = c.dock.y + 118;
  g.save(); g.beginPath(); g.rect(x - 160, y - 400, 340, 400); g.clip(); paintElephant(g, x, y + 66 + (1 - o) * 130, { solved: false, open: 0, wade: true }); g.restore();
  pix(g, keep('ripple' + M.look.wave, () => { const s = new Art(92, 9), f = blend(M.look.wave, '#ffffff', .6); s.part(s.and(s.ell(0, -6, 90, 6), (a, b) => ((a - 45) / 44) ** 2 + ((b + .5) / 5) ** 2 > 1), f); return s.done(45, 0); }), x - 4, y);
}
