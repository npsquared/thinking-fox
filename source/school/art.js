// ---------- school pictures, drawn in code like everything else ----------
const fill = (s, x0, y0, x1, y1, c) => { const v = ink32(c); for (let y = Math.max(0, y0); y <= Math.min(s.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(s.w - 1, x1); x++) s.a[y * s.w + x] = v; };
const CUBE = [['#3a86ea', '#8cc2ff', '#2458a8'], ['#ef5a4a', '#ff9d8f', '#a8231f'], ['#3faa3e', '#8fe06a', '#27793a'], ['#ffc928', '#fff08a', '#d08d12']];
const SILVER = ['#c9d3dd', '#ffffff', '#8b98a8'], PAPER = ['#fffaf0', '#ffffff', '#d9c9a8'], WALL = '#fbe9c8', WAINS = ['#9fd3c7', '#c8eee5', '#6aa89a'];
const MAPLE = (s, x, y, c = ['#ef5a3a', '#ff9a6a', '#b0301c']) => s.part(s.poly([x, y - 6], [x + 2, y - 2], [x + 6, y - 3], [x + 4, y + 1], [x + 6, y + 3], [x + 1, y + 3], [x, y + 6], [x - 1, y + 3], [x - 6, y + 3], [x - 4, y + 1], [x - 6, y - 3], [x - 2, y - 2]), ...c, INK);

// a linking cube, seen from a little above: g is which group of five it belongs to
const cubeArt = (g, glow) => { const s = new Art(12, 12), c = glow ? GOLD : CUBE[g % 4]; s.part(s.rect(1, 3, 10, 10), c[0], null, c[2], INK); s.part(s.rect(1, 1, 10, 3), c[1], null, null, INK); s.part(s.rect(4, 0, 7, 1), c[1], null, null, INK); return s.done(6, 11); };
const paintCube = (g, x, y, n, glow) => pix(g, keep('cube' + n % 4 + !!glow, () => cubeArt(n, glow)), x, y);
// a tower of cubes standing on the floor; every fifth cube changes colour so groups of five can be seen at a glance
function paintTower(g, x, y, n, from = 0, glow = -1, label) {
  for (let i = 0; i < n; i++) paintCube(g, x, y - i * 22.5, Math.floor((from + i) / 5), glow >= 0 && i >= glow);
  if (label) pix(g, words(label, '#ffffff', INK), x, y + 22);
}
const baseArt = () => { const s = new Art(70, 18); s.part(s.rr(1, 4, 68, 16, 4), '#c98ad8', '#e8b8f2', '#8a4fa0', INK); s.part(s.rr(5, 6, 64, 12, 3), '#d9a2e6'); return s.done(35, 12); };
const paintBase = (g, x, y) => { shade(g, x, y + 6, 34, 3); pix(g, keep('base', baseArt), x, y); };
const binArt = (full) => { const s = new Art(40, 28); s.part(s.rr(1, 6, 38, 26, 4), '#ffd23e', '#fff08a', '#d0960e', INK, 2); s.part(s.rr(4, 3, 35, 10, 3), '#fff4c2', null, '#e0b13a', INK); if (full) for (const [x, y, c] of [[9, 6, 0], [16, 4, 1], [23, 6, 2], [30, 4, 3], [13, 9, 3], [27, 8, 0], [20, 9, 1]]) { s.part(s.rect(x - 3, y - 2, x + 3, y + 3), CUBE[c][0], CUBE[c][1], CUBE[c][2], INK); } s.part(s.rr(4, 12, 35, 24, 3), '#ffd23e', '#ffe57a', '#e0a01e'); s.draw('#d0960e', [[8, 18], [31, 18]]); return s.done(20, 26); };
const paintBin = (g, x, y) => { shade(g, x, y, 22, 3); pix(g, keep('bin', () => binArt(true)), x, y); };
const bellArt = (down) => { const s = new Art(22, 22); s.part(s.rr(1, 16, 20, 20, 2), '#7a5230', '#a87a4a', '#4f3218', INK); s.part(s.and(s.ell(3, 6 + down, 18, 26 + down), (x, y) => y < 17), ...GOLD, INK); s.part(s.rect(10, 2 + down, 11, 6 + down), ...GOLD, INK); s.part(s.rect(8, 1 + down, 13, 2 + down), ...GOLD, INK); s.dot('#fff3b0', [7, 10 + down], [8, 9 + down]); return s.done(11, 21); };
const paintBell = (g, x, y, down) => { shade(g, x, y, 14, 2); pix(g, keep('bell' + !!down, () => bellArt(down ? 2 : 0)), x, y); };
// a little easel with a number card; dots under small numbers, or only dots for a quick look
function easelArt(text, dots, hidden) {
  const s = new Art(34, 44); s.draw(POLE[2], [[6, 43], [12, 20]], 2); s.draw(POLE[2], [[28, 43], [22, 20]], 2); s.part(s.rr(2, 2, 31, 31, 3), ...(hidden ? ['#8ad1f5', '#c9efff', '#4a9ad0'] : PAPER), INK);
  if (hidden) s.part(s.ell(11, 10, 22, 23), '#ffffff'); else if (dots) { const at = DICE[dots] || []; for (const [x, y] of at) s.part(s.ell(x - 2, y - 2, x + 2, y + 2), '#e0352b', '#ff8a7a', '#a8231f'); }
  const c = s.done(17, 43); return c;
}
const DICE = { 1: [[16, 16]], 2: [[9, 9], [24, 23]], 3: [[8, 8], [16, 16], [25, 24]], 4: [[9, 9], [24, 9], [9, 23], [24, 23]], 5: [[9, 9], [24, 9], [16, 16], [9, 23], [24, 23]], 6: [[9, 8], [24, 8], [9, 16], [24, 16], [9, 24], [24, 24]] };
function paintEasel(g, x, y, n, o = {}) {
  shade(g, x, y, 18, 2); pix(g, keep(['easel', o.dots || 0, !!o.hidden].join(), () => easelArt('', o.dots, o.hidden)), x, y);
  if (o.hidden) pix(g, words('?', '#ffffff', INK, 2), x, y - 70); else if (!o.dots && n !== '') pix(g, words(n, '#2b1a2e', null, String(n).length > 1 ? 2 : 3), x, y - 72);
}
// a ten frame: a mat of 2 rows of 5
const frameArt = () => { const s = new Art(66, 30); s.part(s.rr(1, 1, 64, 28, 3), '#fff3d6', '#ffffff', '#c9975b', INK, 2); for (let i = 0; i < 10; i++) { const x = 4 + (i % 5) * 12, y = 4 + Math.floor(i / 5) * 12; s.part(s.rect(x, y, x + 9, y + 9), '#f0dcb0', null, '#e2c38c'); } return s.done(33, 28); };
function paintFrame(g, x, y, n, glow = -1) {
  shade(g, x, y, 36, 3); pix(g, keep('frame', frameArt), x, y);
  for (let i = 0; i < n; i++) paintCube(g, x - 72 + (i % 5) * 30, y - 37 + Math.floor(i / 5) * 30, 0, glow >= 0 && i >= glow);
}
// snacks on a tray, in rows of five like a ten frame
const SNACK = {
  cracker: () => { const s = new Art(12, 12); s.part(s.rr(1, 1, 10, 10, 1), '#f2b84a', '#ffe08a', '#c07e1e', INK); s.dot('#c07e1e', [4, 4], [7, 4], [4, 7], [7, 7]); return s.done(6, 11); },
  grape: () => { const s = new Art(12, 12); s.part(s.ell(1, 2, 10, 11), '#8a4fc9', '#c49cf5', '#55268f', INK); s.dot('#ffffff', [4, 4]); s.draw('#3f8f2a', [[6, 2], [7, 0]]); return s.done(6, 11); },
  cookie: () => { const s = new Art(12, 12); s.part(s.ell(1, 1, 10, 10), '#d9a05a', '#f2c88a', '#9a6428', INK); s.dot('#5a3318', [4, 4], [7, 5], [5, 7], [8, 8]); return s.done(6, 11); },
  orange: () => { const s = new Art(12, 12); s.part(s.ell(1, 1, 10, 10), '#ff9a2b', '#ffc77a', '#c9601a', INK); s.part(s.ell(3, 3, 8, 8), '#ffd27a'); s.draw('#c9601a', [[5, 3], [5, 8]]); s.draw('#c9601a', [[3, 5], [8, 5]]); return s.done(6, 11); },
  crumb: () => { const s = new Art(12, 12); s.dot('#c9975b', [3, 8], [7, 9], [5, 6], [8, 7]); s.dot('#e0c08a', [4, 9], [6, 8]); return s.done(6, 11); },
};
const paintSnack = (g, k, x, y) => pix(g, keep('sn' + k, SNACK[k]), x, y);
const trayArt = (wide) => { const w = wide ? 132 : 66, s = new Art(w + 2, 32); s.part(s.rr(1, 2, w, 30, 4), '#e8eef5', '#ffffff', '#a8b8c8', INK, 2); for (let f = 0; f < (wide ? 2 : 1); f++) for (let i = 0; i < 10; i++) { const x = 5 + f * 66 + (i % 5) * 12, y = 6 + Math.floor(i / 5) * 12; s.part(s.rect(x, y, x + 9, y + 9), '#d6e0ea'); } return s.done(w / 2 + 1 | 0, 30); };
function paintTray(g, x, y, n, k, gone = 0, glow = -1) { // n snacks in place, then 'gone' empty spots with crumbs
  const wide = n + gone > 10; shade(g, x, y, wide ? 70 : 36, 3); pix(g, keep('tray' + wide, () => trayArt(wide)), x, y);
  const x0 = x - (wide ? 165 : 82.5) + 25, y0 = y - 50;
  for (let i = 0; i < n + gone; i++) { const f = Math.floor(i / 10), j = i % 10, X = x0 + f * 165 + (j % 5) * 30, Y = y0 + Math.floor(j / 5) * 30; if (i < n) { paintSnack(g, k, X, Y); if (glow >= 0 && i >= glow) pix(g, keep('ring', () => { const s = new Art(14, 14); s.part(s.and(s.ell(0, 0, 13, 13), (a, b) => (a - 6.5) ** 2 + (b - 6.5) ** 2 > 20), '#ffc928'); return s.done(7, 12); }), X, Y + 1); } else paintSnack(g, 'crumb', X, Y); }
}
// floor tiles with numbers: a number line Fip can hop along
const tileArt = (n, on) => { const s = new Art(24, 18), c = on ? GOLD : n % 5 ? ['#ffffff', '#ffffff', '#c8d6e0'] : ['#c9efff', '#ffffff', '#86bfdc']; s.part(s.rr(1, 1, 22, 16, 2), ...c, INK); return s.done(12, 16); };
function paintTile(g, x, y, n, on) { pix(g, keep('tile' + n + !!on, () => tileArt(n, on)), x, y); pix(g, words(n, '#2b1a2e', null, 1), x, y - 21); }

// ---------- furniture ----------
const deskArt = (w = 120) => { const s = new Art(w, 44); for (const x of [6, w - 10]) s.part(s.rect(x, 22, x + 3, 43), '#8b98a8', '#c9d3dd', '#5a6878', INK); s.part(s.rr(1, 2, w - 2, 26, 3), '#e9b97a', '#ffd9a0', '#b07a3a', INK, 2); s.part(s.rect(3, 22, w - 4, 26), '#c98f4a'); return s.done(w / 2, 43); };
const paintDesk = (g, x, y, w = 120) => { shade(g, x, y, w / 2, 4); pix(g, keep('desk' + w, () => deskArt(w)), x, y); };
const shelfArt = () => { const s = new Art(80, 56); s.part(s.rr(1, 1, 78, 54, 2), '#c98f4a', '#e9b97a', '#8a5a2a', INK, 2); for (const y of [4, 22, 38]) s.part(s.rect(4, y, 75, y + 13), '#7a4f28'); [[10, 8, 0], [28, 8, 1], [46, 8, 2], [64, 8, 3], [12, 26, 3], [30, 26, 0], [52, 26, 1], [66, 42, 2], [18, 42, 1], [40, 42, 3]].forEach(([x, y, c]) => s.part(s.rr(x - 7, y, x + 7, y + 9, 1), CUBE[c][0], CUBE[c][1], CUBE[c][2], INK)); return s.done(40, 55); };
const paintShelf = (g, x, y) => { shade(g, x, y, 42, 3); pix(g, keep('shelf', shelfArt), x, y); };
const rugArt = (w, h) => { const s = new Art(w, h), c = ['#ef5a4a', '#ffc928', '#3faa3e', '#3a86ea', '#c98ad8']; for (let i = 0; i < 5; i++) s.part(s.ell(1 + i * 9, 1 + i * 6, w - 2 - i * 9, h - 2 - i * 6), c[i], null, null, i ? null : INK); return s.done(w / 2, h / 2); };
const plantArt = () => { const s = new Art(30, 48); s.part(s.poly([7, 30], [23, 30], [21, 46], [9, 46]), '#e07a4a', '#ffa070', '#a84a28', INK); for (const [a, b] of [[15, 2], [5, 10], [25, 10], [9, 18], [21, 18]]) s.part(s.ell(a - 5, b - 2, a + 5, b + 14), ...PINE, INK); return s.done(15, 47); };
const paintPlant = (g, x, y) => { shade(g, x, y, 14, 2); pix(g, keep('pot', plantArt), x, y); };
const lunchTableArt = () => { const s = new Art(170, 46); for (const x of [10, 155]) s.part(s.rect(x, 24, x + 4, 45), '#8b98a8', '#c9d3dd', '#5a6878', INK); s.part(s.rr(1, 2, 168, 28, 3), '#8fd0f0', '#c9efff', '#4a9ad0', INK, 2); s.part(s.rect(3, 24, 166, 28), '#5ab0dc'); return s.done(85, 45); };
const counterArt = () => { const s = new Art(200, 50); s.part(s.rr(1, 10, 198, 48, 2), '#e9eef3', '#ffffff', '#a8b8c8', INK, 2); s.part(s.rr(1, 2, 198, 16, 2), '#c9d3dd', '#ffffff', '#8b98a8', INK); for (let x = 14; x < 190; x += 44) s.part(s.rr(x, 4, x + 30, 13, 2), '#ffe08a', '#fff4c2', '#d0960e', INK); return s.done(100, 49); };
const cubbyArt = (open) => { const s = new Art(64, 54); s.part(s.rr(1, 1, 62, 52, 2), '#3faa3e', '#8fe06a', '#27793a', INK, 2); for (let i = 0; i < 6; i++) { const x = 4 + (i % 3) * 19, y = 4 + Math.floor(i / 3) * 24; s.part(s.rect(x, y, x + 16, y + 20), '#1f6a2a'); } s.part(s.rr(8, 9, 18, 22, 2), '#ef5a4a', '#ff9d8f', '#a8231f', INK); s.part(s.rr(27, 31, 37, 45, 2), '#3a86ea', '#8cc2ff', '#2458a8', INK); s.part(s.rr(46, 9, 56, 22, 2), '#ffc928', '#fff08a', '#d08d12', INK); if (open) MAPLE(s, 32, 14, GOLD); return s.done(32, 53); };
const benchArt = () => { const s = new Art(70, 26); for (const x of [6, 60]) s.part(s.rect(x, 12, x + 3, 25), '#8a5a2a', null, null, INK); s.part(s.rr(1, 4, 68, 14, 2), '#c98f4a', '#e9b97a', '#8a5a2a', INK); s.part(s.rr(20, 0, 44, 8, 1), '#ef5a8a', '#ff9dbd', '#b0305a', INK); s.part(s.rect(31, 1, 33, 7), '#ffffff'); return s.done(35, 25); };
const trophyShelfArt = (n) => { const s = new Art(84, 44); s.part(s.rr(1, 28, 82, 42, 2), '#c98f4a', '#e9b97a', '#8a5a2a', INK, 2); s.part(s.rr(1, 1, 82, 30, 2), '#7a4f28', null, null, INK); for (let i = 0; i < 4; i++) { const x = 12 + i * 20; if (i < n) { s.part(s.rect(x - 5, 23, x + 5, 27), '#8a5a2a', null, null, INK); s.part(s.rect(x - 1, 17, x + 1, 22), ...GOLD, INK); s.part(s.and(s.ell(x - 7, 2, x + 7, 22), (a, b) => b < 14), ...GOLD, INK); s.dot('#fff3b0', [x - 3, 6], [x - 3, 7]); } else s.part(s.rect(x - 5, 25, x + 5, 27), '#5a3818'); } return s.done(42, 43); };

// ---------- the hallway wall: doors with signs, posters and the Star of the Week board ----------
const ROOM_SIGNS = { corner: ['Blocks', CUBE[0]], class: ['Class', GOLD], lunch: ['Lunch', ['#ef5a4a', '#ff9d8f', '#a8231f']], gym: ['Gym', CUBE[2]], store: ['Store', ['#c98ad8', '#e8b8f2', '#8a4fa0']], art: ['Art', ['#ff8a2b', '#ffb45e', '#c45a14']], library: ['Library', ['#3a86ea', '#8cc2ff', '#2458a8']] };
function doorArt(k, open, glow) {
  const s = new Art(58, 84), [name, c] = ROOM_SIGNS[k];
  s.part(s.rr(5, 18, 52, 83, 2), '#8a5a2a', '#c98f4a', '#5a3818', INK, 2); s.part(s.rr(9, 22, 48, 83, 1), open ? c[0] : '#b7a88b', open ? c[1] : '#d9ccb2', open ? c[2] : '#8a7a5e', INK);
  s.part(s.rr(17, 28, 40, 46, 2), glow ? '#fff3b0' : '#c9efff', '#ffffff', glow ? '#ffc928' : '#86bfdc', INK); s.part(s.rect(42, 54, 45, 57), ...GOLD, INK);
  s.part(s.rr(1, 1, 56, 16, 3), ...PAPER, INK);
  if (!open) { s.part(s.rr(22, 52, 35, 66, 2), '#8b98a8', '#c9d3dd', '#5a6878', INK); s.part(s.and(s.ell(24, 45, 33, 58), (a, b) => b < 53 && (a - 28.5) ** 2 + (b - 51.5) ** 2 > 6), '#8b98a8', null, null, INK); }
  return s.done(29, 83);
}
function paintDoor(g, d) {
  pix(g, keep(['door', d.k, d.open, d.glow].join(), () => doorArt(d.k, d.open, d.glow)), d.x, d.y);
  pix(g, words(ROOM_SIGNS[d.k][0], INK, null, 1), d.x, d.y - 186);
  if (d.k === 'class') paintJar(g, d.x, d.y - 108, kidMarbles(), true);
  if (d.glow && !calm) { const b = Math.abs(Math.sin(clock * 3)) * 10; arrow(g, d.x, d.y - 240 - b, Math.PI / 2, 1.4); }
  if (d.stars) pix(g, words(d.stars, '#ffc928', INK, 1), d.x, d.y + 26);
}
// the Counting Jar: one marble for each lesson finished
function paintJar(g, x, y, n, small) {
  const k = Math.min(n, 100), id = 'jar' + Math.min(30, Math.ceil(k / 3.4)) + !!small;
  pix(g, keep(id, () => { const s = new Art(22, 26), m = s.rr(2, 5, 19, 24, 5); s.part(m, '#e7f6ff', '#ffffff', '#a8cfe6', INK); const lv = Math.round(18 * Math.min(1, k / 100)); if (lv) s.part(s.and(m, (a, b) => b > 23 - lv), '#c98ad8'); for (let i = 0; i < Math.min(30, Math.ceil(k / 3.4)); i++) { const a = 5 + (i * 5) % 13, b = 21 - Math.floor(i / 3) * 1.8; s.dot(['#ffc928', '#ff8ac2', '#8cc2ff', '#8fe06a'][i % 4], [a, Math.round(b)], [a + 1, Math.round(b)]); } s.part(s.rr(4, 1, 17, 5, 1), '#ef5a4a', '#ff9d8f', '#a8231f', INK); return s.done(11, 25); }), x, y);
  if (!small) pix(g, words(n, '#ffffff', INK, 1), x, y + 22);
}
const posterArt = (kind) => { const s = new Art(34, 30); s.part(s.rr(1, 1, 32, 28, 1), ...PAPER, INK); if (kind === 0) { for (let i = 0; i < 5; i++) s.part(s.rect(5 + i * 5, 22 - i * 3, 8 + i * 5, 24), CUBE[i % 4][0]); } else if (kind === 1) { MAPLE(s, 17, 14); } else { s.part(s.ell(6, 6, 16, 16), ...GOLD, INK); s.part(s.ell(17, 13, 28, 24), CUBE[0][0], null, null, INK); } return s.done(17, 29); };
function boardArt(star) { const s = new Art(60, 44); s.part(s.rr(1, 1, 58, 42, 2), '#c98f4a', '#e9b97a', '#8a5a2a', INK, 2); s.part(s.rect(5, 5, 54, 38), '#e9c08a'); s.part(s.rr(8, 7, 51, 14, 1), ...GOLD, INK); if (star) { s.part(s.rr(19, 17, 40, 36, 1), ...PAPER, INK); s.part(s.ell(24, 21, 35, 32), ...FUR, INK); s.part(s.ell(26, 26, 33, 33), SNOW[0]); s.dot(INK, [27, 25], [32, 25], [29, 28], [30, 28]); } return s.done(30, 43); }

// ---------- the new friends ----------
const SPOTS = ['#e8a43a', '#ffd27a', '#b07020'];
function giraffeArt(step, wave) { // Miss Toulouse, tall and kind, with a cardigan
  const s = new Art(48, 112, 0, 0), f = step ? 1 : 0;
  for (const [x, d] of [[15, f], [26, -f]]) s.part(s.rr(x, 88 + d, x + 6, 110, 2), ...SPOTS, INK);
  s.part(s.rr(10, 58, 36, 94, 6), '#7a5ad8', '#a88cf0', '#4f2f92', INK, 2); s.part(s.rect(21, 60, 25, 92), '#ffffff'); for (const y of [66, 74, 82]) s.dot(GOLD[2], [23, y]);
  s.part(s.rr(17, 20, 29, 62, 4), ...SPOTS, INK); for (const [a, b] of [[20, 28], [25, 38], [20, 48]]) s.part(s.ell(a - 2, b - 2, a + 2, b + 2), '#b06a20');
  s.part(wave ? s.line([[34, 64], [42, 52], [44, 44]], 4) : s.line([[34, 64], [38, 80]], 4), ...SPOTS, INK); s.part(s.line([[12, 64], [8, 80]], 4), ...SPOTS, INK);
  s.part(s.rr(10, 6, 36, 24, 6), ...SPOTS, INK, 2); s.part(s.rr(16, 15, 34, 26, 5), '#f7d2a0', '#ffe8c8', '#d0a070', INK);
  for (const x of [15, 29]) { s.part(s.rect(x, 0, x + 2, 7), ...SPOTS, INK); s.part(s.rect(x - 1, -1, x + 3, 1), '#8a5a2a', null, null, INK); }
  s.part(s.poly([8, 10], [2, 8], [8, 14]), ...SPOTS, INK); s.part(s.poly([38, 10], [44, 8], [38, 14]), ...SPOTS, INK);
  for (const x of [17, 27]) { s.part(s.ell(x - 3, 10, x + 3, 16), '#ffffff', null, null, INK); s.part(s.rect(x - 1, 12, x, 14), INK); }
  s.draw(INK, [[21, 21], [24, 22], [27, 21]]); s.dot('#ff9a9a', [16, 18], [32, 18]);
  return s.done(24, 110);
}
function paintGiraffe(g, x, y, o = {}) { shade(g, x, y, 26, 4); const st = o.walk && !calm ? Math.floor(clock * 4) % 2 : 0; pix(g, keep('gir' + st + !!o.wave, () => giraffeArt(st, o.wave)), x, y, o.face < 0); }
function hedgehogArt(happy) { // Hazel, the lunch helper, with a little apron
  const s = new Art(38, 32), Q = ['#8a5a3a', '#b07a50', '#5a3418'];
  s.part(s.poly([3, 26], [1, 14], [6, 15], [5, 6], [11, 9], [14, 1], [18, 7], [23, 2], [25, 9], [31, 6], [30, 14], [35, 15], [32, 26]), ...Q, INK);
  s.part(s.ell(8, 10, 30, 30), '#f2d2a8', '#ffe8c8', '#c99a68', INK); s.part(s.rr(12, 20, 26, 30, 2), '#ffffff', null, '#cfd8e8', INK); s.part(s.rect(16, 23, 22, 25), '#ff8ac2');
  for (const x of [14, 23]) if (happy) s.draw(INK, [[x - 1, 15], [x, 14], [x + 1, 15]]); else s.part(s.rect(x, 13, x + 1, 15), INK);
  s.part(s.rect(18, 16, 20, 17), INK); return s.done(19, 31);
}
const paintHedgehog = (g, x, y, happy) => { shade(g, x, y, 18, 3); pix(g, keep('hh' + !!happy, () => hedgehogArt(happy)), x, y); };
function magpieArt(step) { // Mags, the new kid, who loves shiny things
  const s = new Art(34, 34); s.part(s.poly([2, 22], [10, 20], [9, 26]), '#2a3a6a', '#4a6aa8', '#1a2448', INK);
  s.part(s.ell(6, 10, 28, 30), '#2b2b3a', '#4a4a60', '#16161f', INK, 2); s.part(s.ell(11, 18, 25, 30), '#ffffff', null, '#d9dde8'); s.part(s.ell(10, 2, 26, 18), '#2b2b3a', '#4a4a60', '#16161f', INK, 2);
  s.part(s.poly([25, 9], [32, 11], [25, 13]), ...GOLD, INK); s.part(s.rect(19, 7, 20, 9), INK); s.dot('#ffffff', [19, 7]); s.part(s.ell(13, 20, 18, 25), '#ffc928', '#fff3b0', '#d08d12', INK); // the shiny pin
  for (const x of [14, 20]) s.draw('#e0a01e', [[x, 30], [x + (step ? 1 : 0), 33]]); return s.done(17, 33);
}
const paintMagpie = (g, x, y, face = 1) => { shade(g, x, y, 14, 2); pix(g, keep('mag', () => magpieArt(0)), x, y - (calm ? 0 : Math.abs(Math.sin(clock * 2)) * 3), face < 0); };
function starArt(dim) { // Twinkle, a tiny fallen star
  const s = new Art(28, 28), c = dim ? ['#d9c98a', '#f2e8b0', '#a8984a'] : GOLD; s.part(s.poly([14, 1], [17, 10], [27, 10], [19, 16], [22, 26], [14, 20], [6, 26], [9, 16], [1, 10], [11, 10]), ...c, INK, 2);
  s.part(s.rect(10, 12, 11, 14), INK); s.part(s.rect(16, 12, 17, 14), INK); s.draw(INK, [[12, 17], [14, 18], [15, 17]]); s.dot('#ff9a9a', [8, 15], [19, 15]); return s.done(14, 27);
}
function paintStar(g, x, y, dim) { const b = calm ? 0 : Math.sin(clock * 3) * 5; if (!dim) shade(g, x, y - 60 + b, 26, 26, '#ffe26a40'); pix(g, keep('twinkle' + !!dim, () => starArt(dim)), x, y + b); }
// little glittery star footprints: the clue
const paintPrints = (g, x, y, n = 5) => { for (let i = 0; i < n; i++) pix(g, keep('print', () => { const s = new Art(9, 9); s.part(s.poly([4, 0], [5, 3], [8, 3], [6, 5], [7, 8], [4, 6], [1, 8], [2, 5], [0, 3], [3, 3]), '#ffe26a', '#ffffff', '#e0a01e'); return s.done(4, 8); }), x + i * 34, y + (i % 2) * 18); };

// ---------- the sticker book, trophies and the badges for each child ----------
const STICKERS = ['star', 'apple', 'rainbow', 'pencil', 'rocket', 'cupcake', 'sun', 'heart', 'crayon', 'moon', 'leaf', 'balloon', 'bus', 'owl'];
function stickerArt(k) {
  const s = new Art(28, 28); s.part(s.ell(1, 1, 26, 26), '#ffffff', null, '#d9ccb2', INK);
  const P = { star: () => s.part(s.poly([14, 4], [16, 11], [23, 11], [17, 15], [19, 22], [14, 18], [9, 22], [11, 15], [5, 11], [12, 11]), ...GOLD, INK), apple: () => { s.part(s.or(s.ell(6, 8, 14, 21), s.ell(12, 8, 21, 21)), '#e8392c', '#ff8a78', '#a01e1e', INK); s.part(s.poly([14, 8], [18, 4], [19, 6]), '#6ccb35', null, null, INK); },
    rainbow: () => { ['#ef5a4a', '#ffc928', '#3faa3e', '#3a86ea'].forEach((c, i) => s.part(s.and(s.ell(4 + i * 2, 7 + i * 2, 23 - i * 2, 26 - i * 2), (a, b) => b < 17 && (a - 13.5) ** 2 + (b - 16.5) ** 2 > (7.5 - i * 2) ** 2), c)); },
    pencil: () => { s.part(s.poly([6, 20], [18, 6], [22, 10], [10, 24]), '#ffc928', '#fff08a', '#d08d12', INK); s.part(s.poly([6, 20], [10, 24], [4, 25]), '#f2d2a8', null, null, INK); s.part(s.poly([18, 6], [20, 4], [24, 8], [22, 10]), '#ff8ac2', null, null, INK); },
    rocket: () => { s.part(s.rr(10, 5, 17, 20, 3), '#e8eef5', '#ffffff', '#a8b8c8', INK); s.part(s.ell(11, 9, 16, 14), '#3a86ea'); s.part(s.poly([10, 16], [6, 22], [10, 20]), '#ef5a4a', null, null, INK); s.part(s.poly([17, 16], [21, 22], [17, 20]), '#ef5a4a', null, null, INK); s.part(s.poly([11, 21], [16, 21], [14, 25]), '#ffc928'); },
    cupcake: () => { s.part(s.poly([7, 14], [20, 14], [18, 23], [9, 23]), '#3a86ea', '#8cc2ff', '#2458a8', INK); s.part(s.ell(6, 6, 21, 16), '#ff9dbd', '#ffc6d8', '#d9688f', INK); s.part(s.ell(12, 3, 15, 7), '#e0352b', null, null, INK); },
    sun: () => { s.part(s.ell(8, 8, 19, 19), ...GOLD, INK); for (const [a, b] of [[13, 3], [13, 22], [3, 13], [22, 13], [6, 6], [20, 20], [6, 20], [20, 6]]) s.part(s.rect(a, b, a + 1, b + 1), '#ff9a2b'); },
    heart: () => HEART(s, 6, 7), crayon: () => { s.part(s.rr(5, 11, 20, 17, 1), '#3faa3e', '#8fe06a', '#27793a', INK); s.part(s.poly([20, 11], [24, 14], [20, 17]), '#3faa3e', null, null, INK); s.draw('#ffffff', [[9, 12], [9, 16]]); },
    moon: () => s.part(s.and(s.ell(6, 5, 21, 22), (a, b) => (a - 17) ** 2 + (b - 11) ** 2 > 30), '#fff08a', '#ffffff', '#e0c040', INK), leaf: () => MAPLE(s, 14, 14),
    balloon: () => { s.part(s.ell(8, 4, 19, 18), '#c98ad8', '#e8b8f2', '#8a4fa0', INK); s.draw(INK, [[13, 18], [12, 22], [14, 25]]); }, bus: () => { s.part(s.rr(4, 8, 23, 19, 2), ...GOLD, INK); for (const x of [6, 11, 16]) s.part(s.rect(x, 10, x + 3, 13), '#c9efff'); for (const x of [8, 19]) s.part(s.ell(x - 2, 18, x + 2, 22), INK); },
    owl: () => { s.part(s.ell(6, 6, 21, 23), '#a8683c', '#c98d58', '#74421f', INK); for (const x of [10, 17]) { s.part(s.ell(x - 3, 9, x + 3, 15), '#ffffff', null, null, INK); s.dot(INK, [x, 12]); } s.part(s.poly([12, 15], [15, 15], [13, 18]), GOLD[0]); } };
  P[k](); return s.done(14, 14);
}
const BADGE_ART = { fox: () => { const s = new Art(28, 28); for (const [x, k] of [[5, 1], [22, -1]]) s.part(s.poly([x, 12], [x + k, 2], [x + k * 8, 8]), ...FUR, INK); s.part(s.ell(3, 6, 24, 25), ...FUR, INK); s.part(s.and(s.ell(3, 6, 24, 25), (x, y) => y > 17), SNOW[0]); s.dot(INK, [9, 14], [9, 15], [18, 14], [18, 15], [13, 19], [14, 19]); return s.done(14, 14); } };
function badgeCanvas(k) { // a round face for each profile
  return keep('badge' + k, () => {
    if (BADGE_ART[k]) return BADGE_ART[k]();
    const s = new Art(32, 32), C = { turtle: SHELL, piglet: PINK, chick: CORN, bear: ['#a8683c', '#c98d58', '#74421f'], bunny: ['#e8e0f0', '#ffffff', '#b0a0c8'] }[k];
    if (k === 'bear') for (const x of [4, 22]) s.part(s.ell(x, 3, x + 7, 10), ...C, INK); if (k === 'bunny') for (const x of [9, 18]) s.part(s.rr(x, 0, x + 5, 14, 2), ...C, INK);
    s.part(s.ell(3, 6, 28, 30), ...C, INK, 2); if (k === 'piglet') s.part(s.ell(11, 18, 20, 25), '#ffd3e0', null, null, INK); if (k === 'chick') s.part(s.poly([13, 18], [19, 18], [16, 22]), ...BEAK, INK);
    s.dot(INK, [10, 15], [10, 16], [21, 15], [21, 16]); if (k !== 'piglet' && k !== 'chick') s.dot(INK, [15, 21], [16, 21]); return s.done(16, 16);
  });
}
