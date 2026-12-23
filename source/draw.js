// ---------- drawing the frame ----------
let W = 0, H = 0, S = 1, dpr = 1;
function resize() { dpr = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; S = Math.min(H / 640, W / 660); }
// One art pixel covers a whole number of screen pixels, so every pixel is a perfect square.
const crisp = (v) => Math.max(1, Math.round(v * dpr - .15)) / dpr;
function fit(el, w, h, p) { // a canvas of w by h art pixels, each p wide on the page
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } const a = w * p + 'px', b = h * p + 'px'; if (el.style.width !== a || el.style.height !== b) { el.style.width = a; el.style.height = b; }
  const g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; return g;
}
// What must stay in sight, and clear of the question card: the fox, the logs to choose from and the river.
function keepInView(t, c, near, multi) {
  const b = { x0: P.x - 45, x1: P.x + 45, y0: P.y - 105, y1: P.y + 14 }, add = (x0, y0, x1, y1) => { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); };
  if (P.cut) { const o = P.cut.t.beaver, w = P.cut.l.v * Math.max(P.cut.t.q.U, 24) / 2 + 14; add(o.x - w, o.y - 122, o.x + w, o.y + 172); return b; }
  if (!t || !t.logs) return b;
  const busy = P.hold || c && c.anim;
  if (P.hold) { const w = P.hold.v * t.q.U / 2 + 6; add(P.x - w, P.y - 206, P.x + w, P.y); }
  if (!busy && t.pileAt === lastHere) for (const l of t.logs) if (!l.used) { const q = logAt(t, l), w = l.v * t.q.U / 2 + 8; add(q.x - w, q.y - 30, q.x + w, q.y + 30); }
  if (c && (busy || !multi || near)) { const d = c.dock; if (c.dx) add(Math.min(d.x, d.x + c.dx * RIVER) - 14, d.y - 114, Math.max(d.x, d.x + c.dx * RIVER) + 14, d.y + 30); else add(d.x - 40, Math.min(d.y, d.y + (busy ? c.dy * RIVER * .62 : 0)), d.x + 120, Math.max(d.y, d.y + (busy ? c.dy * RIVER * .62 : 0)) + 6); }
  return b;
}
function frame() {
  const title = mode === 'title', t = active && active.ch.length ? active : null, multi = t && (level || t.ch.length > 1), c = t && t.fc, near = c && (!multi || P.hold || atDock(c) < 230);
  const z = title ? 1.45 : mode === 'done' ? 1.15 : P.cut ? 1.12 : multi ? .82 : c && c.dy ? .86 : 1;
  let tx = P.x, ty = P.y - 20;
  if (title) { tx = P.x + 40; ty = P.y - (H > W ? 60 : 45); }
  else if (P.cut) { tx = P.cut.t.beaver.x; ty = P.cut.t.beaver.y - 40; }
  else if (c && multi) { // the whole island, leaning towards the river the fox is near
    const i = ISLES[lastHere], w = near ? .5 : 0; tx = P.x * .3 + (i.x + 380) * (.7 - w) + (c.dock.x + c.dx * 90) * w; ty = P.y * .3 + (i.y + 300) * (.7 - w) + (c.dock.y + c.dy * 60) * w;
  } else if (c) { // keep both the pile and the river in sight
    const d = c.dock, p = pileOf(t), mid = c.dx ? (p.y + d.y) / 2 + 10 : d.y - 15;
    tx = P.x * .3 + (d.x - c.dx * 45) * .7; ty = P.y * .25 + mid * .75;
  }
  let n = crisp(S * z / PX) * dpr; const mid = title ? .56 : H > W ? .5 : .56;
  if (mode === 'play') {
    const b = keepInView(t, c, near, multi), top = card.hidden ? 8 : card.offsetTop + card.offsetHeight + 8, u = () => n / dpr * PX, least = Math.max(1, Math.round(Math.max(S * .5 / PX, .95) * dpr));
    while (n > least && (b.x1 - b.x0 > (W - 12) / u() || b.y1 - b.y0 > (H - top - 6) / u())) n--;
    const id = [L.tasks.indexOf(active), lastHere, !!P.cut].join(); if (cam.id === id) n = Math.min(n, cam.n); cam.id = id; cam.n = n; // stay zoomed out for the whole question, so the view does not jump
    const q = u(), hold = (v, lo, hi, a, z) => Math.min(Math.max(v, hi - z / q), lo + a / q); // the top and left edges win when space is tight
    tx = hold(tx, b.x0, b.x1, W / 2 - 6, W / 2 - 6); ty = hold(ty, b.y0, b.y1, H * mid - top, H * (1 - mid) - 6);
    tx = hold(tx, P.x - 45, P.x + 45, W / 2 - 6, W / 2 - 6); ty = hold(ty, P.y - 105, P.y + 14, H * mid - top, H * (1 - mid) - 6);
  } else cam.id = '';
  const goal = n / dpr * PX / S;
  if (cam.snap) { cam.x = tx; cam.y = ty; cam.z = goal; cam.snap = false; }
  cam.x += (tx - cam.x) * cam.k; cam.y += (ty - cam.y) * cam.k; cam.z += (goal - cam.z) * cam.k; if (Math.abs(goal - cam.z) < .004) cam.z = goal;
  // the whole scene is painted small, then the browser enlarges it into big square pixels
  const p = S * cam.z / PX, w = Math.ceil(W / p) + 1, h = Math.ceil(H / p) + 1; fit(cv, w, h, p);
  const ox = Math.round(W / p / 2 - cam.x * PX), oy = Math.round(H / p * mid - cam.y * PX), x0 = -ox / PX, y0 = -oy / PX, x1 = x0 + w / PX, y1 = y0 + h / PX;
  Object.assign(cam, { ox, oy, p });
  const see = (o, a = 130, b = 230) => o.x > x0 - a && o.x < x1 + a && o.y > y0 - 60 && o.y < y1 + b;
  cx.setTransform(PX, 0, 0, PX, ox, oy);
  paintWater(cx, x0, y0, x1, y1);
  for (const k in ISLES) { const i = ISLES[k]; if (i.x < x1 + 40 && i.x + i.w > x0 - 40 && i.y < y1 + 40 && i.y + i.h > y0 - 60) paintIsle(cx, k); }
  if (L.feed && L.feed.solved && see(L.feed, 500)) paintHelper(cx);
  for (const c of L.ch) if (see({ x: c.dock.x + c.dx * 140, y: c.dock.y + c.dy * 140 }, 420, 420) || see(c.dock, 420, 420)) paintCrossing(cx, c);
  for (const t of L.tasks) paintPile(cx, t);

  // everything that stands up is drawn from back to front
  const list = [];
  for (const p of M.plants) if (see(p) && !(L.hat && L.hat.bush === p)) list.push([p.y, () => { const hide = p.k === 'palm' && P.y < p.y - 4 && P.y > p.y - 190 * p.s && Math.abs(P.x - p.x) < 95; if (hide) cx.globalAlpha = .45; PLANT[p.k](cx, p); cx.globalAlpha = 1; }]);
  if (L.hat && see(L.hat)) list.push([L.hat.y, () => paintHatBush(cx, L.hat)]);
  for (const b of L.berries) if (!b.got && see(b)) list.push([b.y, () => paintBerries(cx, b)]);
  for (const h of L.hearts) if (!h.got && see(h)) list.push([h.y, () => paintHeartFlower(cx, h)]);
  for (const l of L.lamps) if (see(l)) list.push([l.y, () => paintLamp(cx, l)]);
  for (const c of L.capys) if (see(c)) list.push([c.y, () => paintCapy(cx, c)]);
  for (const b of L.bees) if (see(b)) list.push([b.y, () => paintBee(cx, b)]);
  for (const p of L.pals) if (see(p)) list.push([p.y, () => { palShade(cx, p.k, p.x, p.y); cx.save(); cx.translate(p.x, p.y - (p.found ? 0 : Math.abs(Math.sin(clock * 3)) * 7)); cx.scale(p.face, 1); paintPal(cx, p.k, p.moving ? p.run : 0); cx.restore(); if (!p.found) pix(cx, words('!', '#ffc928', INK, 1), p.x, p.y - 74 + Math.sin(clock * 4) * 3); }]);
  const f = L.feed; if (f && !f.solved) for (const a of L.apples) if (!a.got && see(a)) list.push([a.y, () => { shade(cx, a.x, a.y, 14, 2); paintApple(cx, a.x, a.y); }]);
  if (f && f.open < .35) list.push([f.y, () => paintElephant(cx, f.x + f.dx * f.open * 160, f.y, { ...f, ch: null, flip: f.dx > 0 && f.solved })]);
  for (const t of L.tasks) if (t.beaver && see(t.beaver, 200)) list.push([t.beaver.y, () => paintBeaver(cx, t.beaver)], [t.beaver.y + 40, () => paintTable(cx, t.beaver)]);
  if (see(M.tent, 300)) list.push([M.tent.y, () => paintCamp(cx, M.tent.x, M.tent.y)], [M.fire.y, () => paintFire(cx, M.fire.x, M.fire.y)]);
  if (M.sign) list.push([M.sign.y - 5, () => paintSign(cx, M.sign.x, M.sign.y)]);
  list.push([P.y, () => {
    if (P.hurt > 0 && mode === 'play' && Math.floor(clock * 14) % 2) return;
    shade(cx, P.x, P.y, 24, 4);
    cx.save(); cx.translate(P.x, P.y); paintFox(cx, { dir: P.dir, face: P.face, run: P.run, moving: P.moving, joy: P.joy > 0 || mode === 'done', t: clock, hat: save.hat, outfit: save.outfit, carry: !!P.hold }); cx.restore();
  }]);
  list.sort((a, b) => a[0] - b[0]); for (const [, f] of list) f();

  for (const c of L.ch) if (c.anim) paintFlying(cx, c);
  if (P.hold && active) { const w = P.hold.v * active.q.U; paintLog(cx, P.x - w / 2, P.y - 112, w, P.hold.v, 0); }
  if (L.hat && L.hat.found && L.hat.fly < 1) paintHatFlight(cx, L.hat);
  paintDrift(cx, x0, y0, x1, y1);
  paintGuides(cx);
  for (const b of bits) { cx.globalAlpha = Math.min(1, b.t * 3); const q = b.r > 7 ? 3 : 2; cx.fillStyle = b.c; cx.fillRect(Math.round(b.x * PX) / PX, Math.round(b.y * PX) / PX, q / PX, q / PX); }
  for (const f of floaters) { cx.globalAlpha = Math.min(1, f.t * 2); pix(cx, words(f.text, '#ffc928', INK, 1), f.x, f.y); }
  cx.globalAlpha = 1;
}

let last = 0, acc = 0, beat = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  cam.k = 1 - Math.exp(-dt * 6);
  if (mode === 'trail' && !$('trail').hidden) { walkTrail(dt); music(); requestAnimationFrame(loop); return; }
  if (mode === 'story') { paintTale(dt); music(); requestAnimationFrame(loop); return; }
  if (mode !== 'paused') { acc += dt; while (acc >= 1 / 120) { acc -= 1 / 120; tick(1 / 120); } }
  // islands that are still out of sight get painted one at a time, so walking never stutters
  if (++beat % 8 === 0) { const k = Object.keys(ISLES).find((q) => !isleCache.has(level + q)); if (k) isleArt(k); }
  frame(); music();
  requestAnimationFrame(loop);
}

