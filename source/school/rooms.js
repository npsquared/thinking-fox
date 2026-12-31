// ---------- the rooms: floors, walls and furniture. Positions are in world units; 0, 0 is the top left ----------
const DOORS = ['corner', 'class', 'lunch', 'gym', 'store', 'art', 'library'];
const OPEN_NOW = ['corner', 'lunch']; // the first test opens these two; the rest say "coming soon"
const ROOMS = {
  hall: { w: 1960, h: 730, wall: 236, floor: ['#fff3d6', '#f3e2bd'], start: { x: 120, y: 470 } },
  corner: { w: 1200, h: 920, wall: 230, floor: 'wood', start: { x: 130, y: 330 } },
  lunch: { w: 1450, h: 960, wall: 230, floor: ['#ffffff', '#c9efff'], start: { x: 110, y: 600 } },
};
const STATIONS = [{ x: 330, y: 470 }, { x: 900, y: 470 }, { x: 610, y: 650 }, { x: 330, y: 840 }, { x: 900, y: 840 }];
const TABLES = [{ x: 470, y: 520, who: 'percy' }, { x: 1040, y: 520, who: 'ellie' }];
const TILE0 = 105, TILEW = 61, TILEY = 862; // the number line on the lunchroom floor, 0 to 20

// The floor and the wall are painted once per room into one big picture.
const floorCache = new Map();
function floorArt(k) {
  if (floorCache.has(k)) return floorCache.get(k);
  const R = ROOMS[k], w = Math.ceil(R.w * PX), h = Math.ceil(R.h * PX), wall = Math.round(R.wall * PX), s = new Art(w, h);
  if (R.floor === 'wood') for (let y = wall; y < h; y += 8) { const off = (y / 8 % 3) * 23; fill(s, 0, y, w, y + 7, (y / 8) % 2 ? '#e9b97a' : '#e4b170'); fill(s, 0, y + 7, w, y + 7, '#c98f4a'); for (let x = off; x < w; x += 70) fill(s, x, y, x, y + 7, '#c98f4a'); }
  else { const [a, b] = R.floor, t = k === 'hall' ? 20 : 16; for (let y = wall; y < h; y += t) for (let x = 0; x < w; x += t) fill(s, x, y, x + t - 1, y + t - 1, ((x / t | 0) + (y / t | 0)) % 2 ? b : a); }
  fill(s, 0, 0, w, wall, WALL); for (let x = 0; x < w; x += 6) fill(s, x, 2, x, wall - 30, '#f6dfb4');
  fill(s, 0, wall - 26, w, wall - 4, WAINS[0]); fill(s, 0, wall - 26, w, wall - 25, WAINS[1]); for (let x = 3; x < w; x += 12) fill(s, x, wall - 23, x, wall - 6, WAINS[2]);
  fill(s, 0, wall - 4, w, wall - 1, '#8a5a2a'); fill(s, 0, wall, w, wall + 1, '#00000022');
  const c = s.done(0, 0); floorCache.set(k, c); return c;
}
const windowArt = () => { const s = new Art(64, 44); s.part(s.rr(1, 1, 62, 42, 2), '#ffffff', null, '#d9ccb2', INK); s.part(s.rect(5, 5, 58, 38), '#9fdcff'); s.part(s.rect(5, 26, 58, 38), '#8fd06a'); s.part(s.ell(44, 8, 54, 18), '#fff3b0'); s.part(s.rect(31, 5, 32, 38), '#ffffff'); s.part(s.rect(5, 21, 58, 22), '#ffffff'); return s.done(32, 43); };
const clockArt = () => { const s = new Art(22, 22); s.part(s.ell(1, 1, 20, 20), '#ffffff', null, '#d9ccb2', INK, 2); s.draw(INK, [[10, 10], [10, 5]]); s.draw(INK, [[10, 10], [14, 12]]); return s.done(11, 11); };

// What stands in the room, drawn back to front, and what Fip can't walk through.
function roomThings(k) {
  const R = ROOMS[k], wall = (g) => g, list = [], solid = [{ x0: -50, y0: -50, x1: R.w + 50, y1: R.wall + 30 }, { x0: -60, y0: -50, x1: 20, y1: R.h + 50 }, { x0: R.w - 20, y0: -50, x1: R.w + 60, y1: R.h + 50 }, { x0: -50, y0: R.h - 25, x1: R.w + 50, y1: R.h + 60 }];
  const put = (y, f) => list.push({ y, f }), block = (x, y, w, d = 50) => solid.push({ x0: x - w, y0: y - d, x1: x + w, y1: y + 12 });
  if (k === 'hall') {
    DOORS.forEach((d, i) => { const x = 230 + i * 250; put(0, (g) => paintDoor(g, { k: d, x, y: R.wall, open: OPEN_NOW.includes(d), glow: d === nextRoom(), stars: starsIn(d) })); });
    [355, 605, 1105, 1355, 1605].forEach((x, i) => put(0, (g) => pix(g, keep('poster' + i % 3, () => posterArt(i % 3)), x, 160)));
    put(0, (g) => pix(g, keep('board' + !!kid().star, () => boardArt(!!kid().star)), 855, 190));
    put(0, (g) => pix(g, keep('clock', clockArt), 980, 70));
    put(700, (g) => { shade(g, 230, 700, 32, 4); pix(g, keep('cubby' + !!kid().owned.length, () => cubbyArt(false)), 230, 700); });
    put(690, (g) => { shade(g, 560, 690, 34, 3); pix(g, keep('bench', benchArt), 560, 690); });
    put(700, (g) => { shade(g, 900, 700, 42, 3); pix(g, keep('troph' + trophies().length, () => trophyShelfArt(trophies().length)), 900, 700); });
    for (const x of [60, 1250, 1900]) put(690, (g) => paintPlant(g, x, 690));
    block(230, 700, 80, 70); block(560, 690, 90, 40); block(900, 700, 105, 60); for (const x of [60, 1250, 1900]) block(x, 690, 30, 30);
  }
  if (k === 'corner') {
    put(0, (g) => { pix(g, keep('win', windowArt), 620, 150); pix(g, keep('win', windowArt), 920, 150); pix(g, keep('clock', clockArt), 780, 70); pix(g, keep('poster0', () => posterArt(0)), 380, 150); });
    put(0, (g) => pix(g, keep(['door', 'corner', true, false].join(), () => doorArt('corner', true, false)), 140, R.wall));
    for (const x of [1080]) { put(300, (g) => paintShelf(g, x, 300)); block(x, 300, 100, 60); }
    put(300, (g) => paintPlant(g, 1150, 300)); block(1150, 300, 30, 30);
    put(1, (g) => pix(g, keep('rug', () => rugArt(300, 150)), 610, 660));
  }
  if (k === 'lunch') {
    put(0, (g) => { pix(g, keep('win', windowArt), 900, 150); pix(g, keep('win', windowArt), 1180, 150); pix(g, keep('clock', clockArt), 700, 70); pix(g, keep(['door', 'lunch', true, false].join(), () => doorArt('lunch', true, false)), 120, R.wall); });
    put(250, (g) => paintHedgehog(g, 380, 250, L && L.yay > 0)); put(330, (g) => { shade(g, 380, 330, 100, 4); pix(g, keep('counter', counterArt), 380, 330); }); block(380, 330, 250, 70);
    for (const t of TABLES) { put(t.y, (g) => { shade(g, t.x, t.y, 85, 4); pix(g, keep('ltable', lunchTableArt), t.x, t.y); }); block(t.x, t.y, 210, 60); }
    put(TABLES[0].y - 70, (g) => paintEater(g, 'percy', TABLES[0].x - 10, TABLES[0].y - 70)); put(TABLES[1].y - 60, (g) => paintEater(g, 'ellie', TABLES[1].x + 20, TABLES[1].y - 60));
    put(2, (g) => { for (let i = 0; i <= 20; i++) paintTile(g, TILE0 + i * TILEW, TILEY, i, L && L.lit === i); });
  }
  return { list, solid };
}
// Percy and Ellie sit behind the tables and eat what Fip hands them
function paintEater(g, who, x, y) {
  const munch = L && L.munch && L.munch.who === who && L.munch.t > 0;
  if (who === 'ellie') paintElephant(g, x, y, { flip: true, solved: !!munch, mood: munch ? 'happy' : '' });
  else { g.save(); g.translate(x, y - (munch && !calm ? Math.abs(Math.sin(clock * 12)) * 8 : 0)); g.scale(-1, 1); g.scale(1.25, 1.25); paintPal(g, 'piglet', 0); g.restore(); }
}
