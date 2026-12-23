// ---------- Fip the fox ----------
const FUR = ['#f5822a', '#ffac54', '#c9541c'], SNOW = ['#fff0d8', '#ffffff', '#e2bd97'], SOCK = ['#5a2a2a', '#7a3f3a', '#3c1a22'], TEAL = ['#2aa198', '#5fd8c8', '#187068'], CAPE = ['#3a86ea', '#7fb4ff', '#24519f'], SCARF = ['#ef3f3f', '#ff8a7a', '#a8231f'];
const hammer = (s, x, y) => { s.part(s.rect(x, y, x, y + 5), '#e0a45e', null, null, INK); s.part(s.rect(x - 2, y - 1, x + 2, y + 1), '#b9c4cc', '#e2e9ee', '#7f8c99', INK); };
// step: 0 stands, 1 and 3 have a foot forward, 2 passes. Hats sit at the same place on every head.
function foxArt(o) {
  const s = new Art(52, 66, 8, 28), { dir, step } = o, up = o.joy || o.carry, lift = step === 2 || step === 4 ? -1 : 0, foot = step === 1 ? [-3, 0] : step === 3 ? [0, -3] : [0, 0], coat = o.outfit === 'vest' ? TEAL : FUR, sleeve = o.outfit === 'vest' ? TEAL : ['#dd6a20', '#ffac54', '#a8431a'];
  const y = (v) => v + lift, P2 = (...p) => s.poly(...p.map(([a, b]) => [a, y(b)])), E = (a, b, c, d) => s.ell(a, y(b), c, y(d)), R = (a, b, c, d, r) => s.rr(a, y(b), c, y(d), r);
  const ears = (inner) => { for (const [x, k] of [[4, 1], [27, -1]]) { s.part(P2([x, 10], [x + k, 0], [x + k * 9, 6]), ...FUR, INK); s.part(P2([x + k * 2, 7], [x + k * 2, 3], [x + k * 5, 6]), inner); } };
  if (dir === 'side') {
    const w = step === 1 || step === 3 ? 1 : 0, sw = step === 1 ? 4 : step === 3 ? -4 : 0;
    s.part(P2([12, 31], [5, 32], [-2, 29], [-5, 22], [-4, 15], [0, 11], [3, 16], [3, 22], [10, 25]), ...FUR, INK); s.part(P2([-5, 22], [-4, 15], [0, 11], [3, 16], [3, 19], [0, 18], [-2, 22]), ...SNOW);
    if (o.outfit === 'cape') s.part(P2([14, 22], [4, 26 - w], [-3 - w * 2, 33 - w * 2], [6, 35 - w], [16, 33]), ...CAPE, INK);
    s.part(s.rr(12 - sw, 31 - (sw < 0 ? 2 : 0), 16 - sw, 36 - (sw < 0 ? 2 : 0), 1), ...SOCK, INK); s.part(s.rr(17 + sw, 31 - (sw > 0 ? 0 : sw < 0 ? 0 : 0), 21 + sw, 36, 1), ...SOCK, INK);
    s.part(E(8, 20, 24, 34), ...coat, INK); if (o.outfit !== 'vest') s.part(s.and(E(8, 20, 24, 34), (x, v) => x > 18 && v > y(23)), SNOW[0], null, SNOW[2]);
    else s.part(P2([15, 27], [17, 24], [19, 27], [21, 28], [19, 30], [20, 32], [17, 31], [14, 32], [15, 30], [13, 28]), '#ffe26a');
    if (up) s.part(R(12, 17, 15, 25, 1), sleeve[0], sleeve[1], null, INK); else s.part(R(12 + sw / 2, 24, 15 + sw / 2, 30, 1), sleeve[0], sleeve[1], null, INK);
    s.part(P2([4, 9], [5, -1], [13, 5]), ...FUR, INK); s.part(P2([6, 6], [7, 2], [10, 5]), SOCK[0]); s.part(P2([17, 5], [25, -1], [26, 10]), ...FUR, INK); s.part(P2([20, 5], [23, 2], [24, 6]), SOCK[0]);
    const h = s.part(s.or(E(1, 5, 28, 24), E(20, 13, 33, 23)), ...FUR, INK, 2);
    s.part(s.and(h, (x, v) => ((x - 11) / 7) ** 2 + ((v - y(20)) / 4.5) ** 2 < 1 || x > 16 && v > y(17.5)), SNOW[0], null, SNOW[2]);
    if (o.joy || o.blink) { s.draw(INK, [[14, y(14)], [15, y(12)], [16, y(12)], [17, y(14)]]); s.draw(INK, [[23, y(14)], [24, y(12)], [25, y(14)]]); } else for (const x of [15, 24]) { s.part(s.rect(x, y(11), x + 1, y(15)), INK); s.dot('#ffffff', [x, y(11)]); }
    s.dot('#ff8f7a', [9, y(18)], [10, y(18)], [11, y(18)]); s.part(s.rect(31, y(14), 34, y(16)), INK); s.dot(INK, [27, y(20)], [28, y(21)], [29, y(21)], [30, y(20)]); if (o.joy) s.part(s.rect(27, y(21), 30, y(22)), '#d8443c');
    if (o.outfit === 'scarf') { s.part(P2([10, 23], [0, 22 + w * 3], [-4, 26 - w * 3], [1, 28 - w], [10, 26]), '#c92a2a', '#ef5a4a', '#8a1a1a', INK); s.part(R(8, 23, 24, 26, 1), ...SCARF, INK); }
    if (o.outfit === 'cape') s.part(R(10, 23, 22, 24, 0), ...GOLD, INK);
    if (o.outfit === 'belt') { s.part(R(9, 28, 23, 30, 0), ...POLE, INK); s.part(R(19, 28, 21, 30, 0), ...GOLD); hammer(s, 13, y(29)); }
  } else {
    const back = dir === 'back', wag = step === 1 ? 1 : 0;
    const tail = () => { s.part(P2([18, 30], [27, 32], [33, 28], [35 + wag, 20], [33 + wag, 13], [29, 10], [26, 16], [27, 22], [20, 25]), ...FUR, INK); s.part(P2([35 + wag, 20], [33 + wag, 13], [29, 10], [27, 16], [30, 16], [31, 20]), ...SNOW); };
    if (!back) tail(); if (o.outfit === 'cape' && !back) s.part(P2([9, 22], [3, 34], [28, 34], [22, 22]), ...CAPE, INK);
    s.part(s.rr(10, 31 + foot[0], 14, 36 + foot[0], 1), ...SOCK, INK); s.part(s.rr(18, 31 + foot[1], 22, 36 + foot[1], 1), ...SOCK, INK);
    s.part(E(8, 20, 23, 34), ...coat, INK);
    if (!back) { if (o.outfit === 'vest') s.part(P2([15.5, 24], [17, 27], [20, 27], [18, 29], [19, 32], [15.5, 30], [12, 32], [13, 29], [11, 27], [14, 27]), '#ffe26a'); else s.part(E(11, 23, 20, 34), SNOW[0], null, SNOW[2]); }
    if (up) for (const [a, b] of [[4, 7], [24, 27]]) s.part(R(a, 17, b, 25, 1), sleeve[0], sleeve[1], null, INK); else for (const [x, f] of [[7, foot[1]], [21, foot[0]]]) s.part(R(x, 24 + f / 3 | 0, x + 3, 30 + f / 3 | 0, 1), sleeve[0], sleeve[1], null, INK);
    if (back) { if (o.outfit === 'cape') s.part(P2([10, 21], [4, 34 + wag], [15, 36], [27, 34 - wag], [21, 21]), ...CAPE, INK); else tail(); }
    ears(back ? FUR[2] : SOCK[0]); const h = s.part(E(2, 5, 29, 24), ...FUR, INK, 2);
    if (!back) {
      s.part(s.and(h, (x, v) => { const q = v - y(19.5); return ((x - 7) / 7.5) ** 2 + (q / 5.5) ** 2 < 1 || ((x - 24) / 7.5) ** 2 + (q / 5.5) ** 2 < 1 || Math.abs(x - 15.5) < 5 && q > -2.500; }), SNOW[0], null, SNOW[2]);
      for (const x of [9, 21]) if (o.joy || o.blink) s.draw(INK, [[x - 1, y(14)], [x, y(12)], [x + 1, y(12)], [x + 2, y(14)]]); else { s.part(s.rect(x, y(11), x + 1, y(15)), INK); s.dot('#ffffff', [x, y(11)]); }
      s.dot('#ff8f7a', ...[5, 6, 7, 24, 25, 26].map((x) => [x, y(18)])); s.part(s.rect(14, y(16), 17, y(17)), INK); s.dot(INK, ...[[15, 18], [16, 18], [13, 20], [14, 21], [15, 20], [16, 20], [17, 21], [18, 20]].map(([a, b]) => [a, y(b)])); if (o.joy) s.part(s.rect(14, y(21), 17, y(22)), '#d8443c');
    }
    if (o.outfit === 'scarf') { s.part(R(8, 23, 23, 26, 1), ...SCARF, INK); if (!back) s.part(R(19, 26, 23, 32, 1), '#c92a2a', '#ef5a4a', '#8a1a1a', INK); }
    if (o.outfit === 'cape' && !back) s.part(R(10, 23, 21, 24, 0), ...GOLD, INK);
    if (o.outfit === 'belt') { s.part(R(9, 28, 22, 30, 0), ...POLE, INK); if (!back) { s.part(R(14, 28, 17, 30, 0), ...GOLD); hammer(s, 11, y(29)); } }
  }
  hatOn(s, o.hat, dir === 'back', lift); return s.done(16, 37);
}
const BLOOM = (s, x, y, c) => { s.part(s.or(s.rect(x - 1, y - 3, x + 1, y + 3), s.rect(x - 3, y - 1, x + 3, y + 1), s.rect(x - 2, y - 2, x + 2, y + 2)), c, null, blend(c, '#7a2a5a', .3), INK); s.part(s.rect(x - 1, y - 1, x + 1, y + 1), c === '#ffd23e' ? '#e8702a' : '#ffe26a'); };
function hatOn(s, hat, back, dy = 0) {
  const p = (...q) => s.poly(...q.map(([a, b]) => [a, b + dy])), e = (a, b, c, d) => s.ell(a, b + dy, c, d + dy);
  if (hat === 'cap') { s.part(s.and(e(6, -7, 25, 12), (x, y) => y < 5 + dy), '#e8c98f', '#fff0c4', '#b98d4e', INK); s.part(s.rect(7, 2 + dy, 24, 4 + dy), '#4fb52c', '#8fe05c'); s.part(e(1, 4, 30, 9), '#dcb878', '#f7dca6', '#a87c40', INK); }
  if (hat === 'party') { s.part(p([15, -16], [16, -16], [23, 6], [8, 6]), '#ff6fae', '#ffb0d2', '#c9407c', INK); s.draw('#ffe26a', [[10, 3], [19, -4]], 2); s.draw('#ffe26a', [[13, -6], [17, -9]], 2); s.part(e(13, -20, 18, -15), '#ffffff', null, '#cfd8e8', INK); }
  if (hat === 'flower') for (const [x, y, c] of [[5, 7, '#ff6fae'], [12, 4, '#ffd23e'], [20, 4, '#ffffff'], [27, 7, '#7fc4ff']]) BLOOM(s, x, y + dy, c);
  if (hat === 'pirate') { s.part(p([1, 8], [4, -2], [10, -6], [15, -10], [16, -10], [21, -6], [27, -2], [30, 8], [22, 5], [9, 5]), '#3f3a5c', '#6a6490', '#26223c', INK); if (!back) { s.part(e(12, -5, 19, 0), '#ffffff'); s.part(s.rect(14, dy, 17, 1 + dy), '#ffffff'); s.dot('#3f3a5c', [14, -3 + dy], [17, -3 + dy], [14, -2 + dy], [17, -2 + dy], [15, 1 + dy]); } }
  if (hat === 'leaf') { s.draw(PINE[2], [[15, -5], [16, -10], [19, -13]].map(([a, b]) => [a, b + dy]), 2); s.edge(); s.part(p([0, 8], [3, 1], [9, -4], [16, -6], [23, -4], [28, 1], [31, 8], [26, 6], [23, 9], [19, 5], [15.5, 8], [12, 5], [8, 9], [5, 6]), '#57bd45', '#a4ec7c', '#2f8f3a', INK, 2); s.draw('#2f8f3a', [[15, -4 + dy], [15, 4 + dy]]); for (const k of [-1, 1]) s.draw('#2f8f3a', [[15 + k * 2, -2 + dy], [15 + k * 9, 4 + dy]]); }
  if (hat === 'wool') { s.part(s.and(e(5, -9, 26, 14), (x, y) => y < 4 + dy), '#3a86ea', '#7fb4ff', '#24519f', INK, 2); s.draw('#ffffff', [6, 9, 12, 15, 18, 21, 24].map((x, i) => [x, (i % 2 ? -4 : -1) + dy]), 2); s.part(e(11, -17, 20, -8), '#ffffff', null, '#cfd8ee', INK, 2); s.part(s.rr(4, 2 + dy, 27, 7 + dy, 2), '#ff7a4d', '#ffb08a', '#c9471f', INK); for (let x = 7; x < 27; x += 4) s.draw('#c9471f', [[x, 4 + dy], [x, 6 + dy]]); }
  if (hat === 'frog') { for (const x of [5, 18]) s.part(e(x, -14, x + 8, -5), '#6ccf4a', '#b4f08c', '#3a8f32', INK); s.part(s.and(e(3, -9, 28, 16), (x, y) => y < 7 + dy), '#6ccf4a', '#b4f08c', '#3a8f32', INK, 2); if (!back) { for (const x of [7, 20]) { s.part(e(x, -12, x + 4, -7), '#ffffff'); s.part(s.rect(x + 1, -11 + dy, x + 3, -8 + dy), INK); s.dot('#ffffff', [x + 1, -11 + dy]); } s.draw(INK, [[10, 0], [12, 2], [19, 2], [21, 0]].map(([a, b]) => [a, b + dy])); s.part(s.rect(6, 1 + dy, 8, 2 + dy), '#ff9dbd'); s.part(s.rect(23, 1 + dy, 25, 2 + dy), '#ff9dbd'); } }
  if (hat === 'spin') { s.part(s.rect(15, -12 + dy, 16, -6 + dy), GOLD[0], null, null, INK); s.part(e(5, -16, 14, -12), '#ff6fae', '#ffb0d2', '#c9407c', INK); s.part(e(17, -16, 26, -12), '#7fc4ff', '#d4f0ff', '#3a86ea', INK); s.part(s.rect(14, -15 + dy, 17, -12 + dy), ...GOLD, INK); const d = s.and(e(5, -8, 26, 14), (x, y) => y < 5 + dy); s.part(d, '#ef3f3f', '#ff8a7a', '#a8231f', INK, 2); s.part(s.and(d, (x) => x > 11 && x < 20), '#ffd23e', '#fff08a', '#d08d12', null, 2); s.part(s.rr(3, 4 + dy, 28, 7 + dy, 1), '#3a86ea', '#7fb4ff', '#24519f', INK); }
  if (hat === 'builder') { s.part(s.and(e(4, -9, 27, 14), (x, y) => y < 5 + dy), ...GOLD, INK, 2); s.part(s.rr(13, -11 + dy, 18, 3 + dy, 2), '#ffe26a', '#fffbd0', '#d08d12', INK); s.part(s.rr(0, 4 + dy, 31, 7 + dy, 1), '#ffd95c', '#fff3b0', '#d08d12', INK); if (!back) s.part(s.rect(7, -1 + dy, 10, 1 + dy), '#ffffff'); }
  if (hat === 'wizard') { s.part(p([20, -19], [23, -15], [21, -11], [25, 6], [6, 6], [12, -9]), '#7b4fc9', '#b48cf0', '#4f2f92', INK, 2); s.part(p([8, 1], [23, 1], [25, 5], [6, 5]), ...GOLD); for (const [x, y] of [[14, -3], [19, -9]]) s.dot('#ffe26a', [x, y + dy], [x - 1, y + dy], [x + 1, y + dy], [x, y - 1 + dy], [x, y + 1 + dy]); s.part(e(-1, 4, 32, 9), '#7b4fc9', '#b48cf0', '#4f2f92', INK); }
  if (hat === 'unicorn') { for (const q of [[[5, 0], [6, -10], [12, -5]], [[26, 0], [25, -10], [19, -5]]]) s.part(p(...q), '#ffffff', null, '#d8cbe8', INK); s.part(s.and(e(4, -8, 27, 15), (x, y) => y < 6 + dy), '#ffffff', null, '#d8cbe8', INK, 2); s.part(p([15, -20], [16, -20], [19, -6], [12, -6]), ...GOLD, INK); for (const y of [-15, -11, -8]) s.draw('#d08d12', [[14, y + 1 + dy], [17, y - 1 + dy]]); for (const [x, y, c] of [[4, -1, '#7fc4ff'], [8, -5, '#ff8ac2'], [19, -5, '#ffd23e'], [23, -1, '#8fe06a'], [13, -6, '#c79bff']]) s.part(e(x, y, x + 5, y + 5), c, null, blend(c, '#7a2a5a', .25), INK); }
  if (hat === 'crown') { s.part(p([8, 6], [5, -6], [11, -1], [15, -9], [16, -9], [20, -1], [26, -6], [23, 6]), ...GOLD, INK); s.part(s.rect(15, 1 + dy, 16, 3 + dy), '#ef3f3f'); s.dot('#3a86ea', [11, 2 + dy], [11, 3 + dy], [20, 2 + dy], [20, 3 + dy]); }
}
const paintHat = (g, hat, x = 0, y = 0) => pix(g, keep('h' + hat, () => { const s = new Art(34, 32, 1, 21); hatOn(s, hat, false); return s.done(16, 10); }), x, y);
function paintFox(g, o) {
  const step = o.moving ? 1 + Math.floor(o.run * 2.2 / Math.PI * 2) % 4 : 0, t = o.t || 0, blink = !o.joy && t % 3.7 < .13, side = o.dir === 'side', f = { ...o, dir: o.dir || 'front', step, blink };
  pix(g, keep(['f', f.dir, step, !!o.joy, !!o.carry, blink, o.hat, o.outfit].join(), () => foxArt(f)), 0, 0, side && o.face < 0);
}

// ---------- the friends ----------
const LEAF = ['#8fd96a', '#b9f08c', '#5aa04a'], SHELL = ['#2f9c93', '#5fd0c0', '#1d6a72'], PINK = ['#ff9dbd', '#ffc6d8', '#d9688f'], CORN = ['#ffd93b', '#fff08a', '#dc9c1e'], BEAK = ['#ff8a2b', '#ffb45e', '#c45a14'];
const PAL_ART = {
  turtle(n) { const s = new Art(30, 20), f = n === 1 ? [1, 0] : n === 3 ? [0, 1] : [0, 0]; [5, 16].forEach((x, i) => s.part(s.rr(x + f[i], 14 - f[i], x + 4 + f[i], 18 - f[i], 1), ...LEAF, INK)); s.part(s.ell(19, 5, 28, 14), ...LEAF, INK); s.part(s.and(s.ell(1, 1, 22, 28), (x, y) => y < 15), ...SHELL, INK, 2); for (const [x, y] of [[7, 8], [12, 5], [16, 9]]) s.part(s.rect(x, y, x + 2, y + 1), '#7fe3cf'); s.part(s.rect(24, 7, 24, 9), INK); s.dot(INK, [26, 11], [25, 12]); return s.done(15, 19); },
  piglet(n) { const s = new Art(30, 22), f = n === 1 ? [1, 0] : n === 3 ? [0, 1] : [0, 0]; [6, 17].forEach((x, i) => s.part(s.rr(x + f[i], 15 - f[i], x + 4 + f[i], 20 - f[i], 1), ...PINK, INK)); s.part(s.poly([15, 6], [16, 1], [21, 5]), ...PINK, INK); s.part(s.ell(2, 4, 25, 18), ...PINK, INK, 2); s.part(s.ell(21, 7, 28, 14), '#ffd3e0', '#ffffff', '#e98fb0', INK); s.dot(INK, [24, 10], [26, 10], [24, 11], [26, 11], [18, 8], [18, 9], [18, 10]); s.dot('#ff6f96', [15, 12], [16, 12]); s.dot(INK, [1, 7], [0, 6], [1, 5]); return s.done(15, 21); },
  chick(n) { const s = new Art(24, 24), f = n === 1 ? [1, 0] : n === 3 ? [0, 1] : [0, 0]; [9, 14].forEach((x, i) => s.draw('#e07b1a', [[x, 18], [x, 22 - f[i]], [x + 2, 22 - f[i]]])); s.part(s.ell(3, 4, 18, 19), ...CORN, INK, 2); s.part(s.ell(5, 10, 11, 15), '#ffc01f', null, '#c9851a'); s.part(s.poly([17, 9], [22, 11], [17, 13]), ...BEAK, INK); s.part(s.rect(14, 8, 14, 10), INK); s.dot(INK, [10, 2], [11, 3], [12, 1], [12, 2]); return s.done(11, 23); },
};
const paintPal = (g, k, run) => { const n = run ? Math.floor(run * 1.4) % 4 : 0; pix(g, keep('pal' + k + n, () => PAL_ART[k](n)), 0, 0); };
const palShade = (g, k, x, y) => shade(g, x, y, k === 'chick' ? 14 : 22, 3);

// ---------- animals of the island ----------
const FURB = ['#a8683c', '#c98d58', '#74421f'];
function paintCapy(g, c) {
  const n = c.wait > 0 || calm ? 0 : 1 + Math.floor(clock * 5) % 4, nap = c.wait > 0;
  shade(g, c.x, c.y, 34, 4);
  pix(g, keep('capy' + n + nap, () => {
    const s = new Art(44, 35, 1, 2), a = n === 1 ? 2 : n === 3 ? -2 : 0; for (const [x, d] of [[12, -a], [32, a]]) s.part(s.rr(x + d, 24, x + 4 + d, 29, 1), '#74421f', '#8f5830', '#4d2a14', INK); for (const [x, d] of [[9, a], [28, -a]]) s.part(s.rr(x + d, 24, x + 5 + d, 31, 1), ...FURB, INK);
    s.part(s.ell(6, 10, 39, 28), ...FURB, INK, 2); s.part(s.ell(17, 6, 22, 11), ...FURB, INK); s.part(s.rr(2, 9, 21, 22, 5), ...FURB, INK, 2); s.part(s.rr(2, 13, 7, 18, 2), '#74421f'); if (nap) s.draw(INK, [[11, 14], [14, 14]]); else s.dot(INK, [12, 13], [12, 14], [13, 13], [13, 14]); s.dot(INK, [6, 20], [7, 20], [8, 19]); s.dot('#e08a6a', [14, 17], [15, 17]);
    s.part(s.ell(8, 1, 15, 8), '#ff9a2b', '#ffc46b', '#cf6414', INK); s.part(s.rect(12, 0, 14, 1), '#4fb52c'); return s.done(21, 32);
  }), c.x, c.y, c.dir > 0);
}
function paintBee(g, b) { // grumpy bee: the one to steer around
  const n = calm ? 0 : Math.floor(clock * 16) % 2; shade(g, b.x, b.y, 14, 2, '#1c4a1466');
  pix(g, keep('bee' + n, () => {
    const s = new Art(36, 32, 2, 1), W = ['#e8f8ff', '#ffffff', '#a8d0ec']; if (n) { s.part(s.ell(6, 1, 13, 14), ...W, INK); s.part(s.ell(15, 0, 22, 13), ...W, INK); } else { s.part(s.ell(2, 7, 13, 13), ...W, INK); s.part(s.ell(14, 5, 25, 12), ...W, INK); }
    s.part(s.poly([5, 17], [0, 19], [5, 21]), INK); const m = s.part(s.ell(4, 10, 28, 27), '#ffd21f', '#fff08a', '#dc9c1e', INK, 2); s.part(s.and(m, (x) => x > 7 && x < 11 || x > 14 && x < 18), INK);
    s.part(s.rect(21, 15, 24, 19), '#ffffff'); s.part(s.rect(23, 16, 24, 19), INK); s.draw(INK, [[20, 12], [26, 15]], 2); s.draw(INK, [[21, 24], [23, 22], [25, 23]]); s.draw(INK, [[20, 9], [22, 5], [26, 4]]); return s.done(16, 30);
  }), b.x, b.y - 20 + (calm ? 0 : Math.sin(clock * 9) * 3), b.face < 0);
}
const HIDE = ['#86a9e0', '#b4cdf5', '#5a78b8'];
function elephantArt(mood, step) { // mood: '' looks, 'happy' lifts its trunk, 'tickle' draws breath, 'boom' sneezes
  const s = new Art(98, 80, 0, 2), sh = step ? 1 : 0; for (const x of [24, 52]) s.part(s.rr(x, 50, x + 13, 74, 3), '#5a78b8', '#7394d0', '#42588f', INK);
  s.draw(INK, [[4, 38], [2 - sh, 48]], 3); s.part(s.ell(5, 16, 64, 66), ...HIDE, INK, 3); for (const x of [10, 42]) { s.part(s.rr(x, 50, x + 14, 75, 3), ...HIDE, INK, 2); for (let i = 0; i < 3; i++) s.part(s.rect(x + 3 + i * 4, 73, x + 4 + i * 4, 75), '#fff0d8'); }
  const tr = { '': [[70, 32], [78, 36], [82, 44], [83, 54], [81, 62]], happy: [[70, 33], [79, 36], [86, 32], [88, 23], [86, 14]], tickle: [[70, 33], [79, 37], [86, 37], [90, 32]], boom: [[70, 34], [78, 38], [84, 40], [92, 40]] }[mood], m = s.or(...tr.slice(1).flatMap(([c, d], i) => Array.from({ length: 7 }, (_, j) => { const [a, b] = tr[i], t = j / 6; return s.ell(a + (c - a) * t - 5, b + (d - b) * t - 5, a + (c - a) * t + 4, b + (d - b) * t + 4); })));
  s.part(m, ...HIDE, INK, 2); s.part(s.ell(42, 8, 78, 44), ...HIDE, INK, 3); s.part(s.and(m, (x, y) => x > 65 && x < 78 && y > 27 && y < 41), HIDE[0]); s.part(s.ell(36 - sh, 6, 58, 40), ...HIDE, INK, 2); s.part(s.ell(40 - sh, 11, 54, 35), '#c9dcfb', '#e4eeff', '#9db9ea');
  if (mood === 'happy' || mood === 'boom') s.draw(INK, [[63, 23], [65, 20], [67, 20], [69, 23]]); else if (mood === 'tickle') s.draw(INK, [[63, 21], [69, 21]]); else { s.part(s.rect(66, 19, 67, 23), INK); s.dot('#ffffff', [66, 19]); }
  s.dot('#f08f9c', [62, 28], [63, 28], [64, 28], [62, 29], [63, 29], [64, 29]); s.draw(INK, mood === 'tickle' ? [[66, 37], [68, 35], [71, 37]] : [[66, 36], [69, 38], [72, 37]]); return s.done(36, 78);
}
function paintElephant(g, x, y, c) { // she faces left until flipped, as the maps expect
  const happy = c.solved, step = !calm && Math.floor(clock * (happy ? 5 : 1.5)) % 2, mood = c.mood || (happy ? 'happy' : ''), f = !c.flip, hop = happy && !calm ? Math.abs(Math.sin(clock * 7)) * 14 : 0;
  if (!c.wade) shade(g, x + (f ? 20 : -20) * -1, y, 74, 6);
  pix(g, keep('el' + mood + step, () => elephantArt(mood, step)), x, y - hop, f);
  if (!happy && c.q && !c.wade) { const X = x - 132, Y = y - 208; pix(g, keep('think', () => { const s = new Art(40, 40, 0, 0), W = ['#ffffff', null, '#cfd8ee']; s.part(s.ell(33, 30, 36, 33), ...W, INK); s.part(s.ell(27, 26, 32, 30), ...W, INK); s.part(s.or(s.ell(2, 6, 18, 24), s.ell(10, 2, 28, 25), s.ell(20, 6, 37, 24)), ...W, INK, 2); return s.done(19, 13); }), X, Y); paintApple(g, X, Y + 18); }
}
const appleArt = () => { const s = new Art(17, 19, 0, 1); s.part(s.or(s.ell(1, 4, 9, 15), s.ell(6, 4, 14, 15), s.rect(4, 8, 11, 16)), '#e8392c', '#ff8a78', '#a01e1e', INK, 2); s.draw(INK, [[8, 4], [8, 1]]); s.part(s.poly([9, 2], [13, 0], [14, 2], [11, 4]), '#6ccb35', '#a8f070', '#3a8f2a', INK); s.dot('#ffffff', [4, 7], [3, 8], [3, 9]); return s.done(8, 17); };
const paintApple = (g, x, y) => pix(g, keep('apple', appleArt), x, y);
// The beaver cuts one log into two. Its table shows both pieces before the bite.
function paintBeaver(g, b) {
  const yay = b.yay > 0, hop = yay && !calm ? Math.abs(Math.sin(clock * 11)) * 10 : 0; shade(g, b.x, b.y, 34, 4);
  pix(g, keep('bv' + yay, () => {
    const s = new Art(52, 50, 4, 4), T = ['#e0b184', '#f7d2ac', '#b98655'], D = ['#6b4023', '#8a5a34', '#43260f'];
    s.part(s.ell(28, 28, 44, 40), ...D, INK); for (const q of [[[31, 32], [37, 38]], [[36, 30], [42, 36]], [[37, 31], [31, 37]], [[42, 33], [37, 38]]]) s.draw('#8a5a34', q);
    for (const x of [8, 20]) s.part(s.ell(x, 38, x + 9, 43), ...D, INK); s.part(s.ell(6, 20, 31, 42), ...FURB, INK, 2); s.part(s.ell(11, 25, 26, 41), ...T);
    for (const [x, k] of [[4, 1], [29, -1]]) s.part(yay ? s.rr(x, 12, x + 4, 24, 2) : s.rr(x + k * 2, 25, x + 4 + k * 2, 33, 2), '#8a5430', '#b07a4a', '#5a3318', INK);
    for (const x of [4, 26]) s.part(s.ell(x, 4, x + 7, 11), '#8a5430', '#b07a4a', '#5a3318', INK); s.part(s.ell(5, 5, 32, 27), ...FURB, INK, 2); s.part(s.ell(11, 16, 26, 26), ...T);
    s.part(s.rect(15, 23, 18, 28), '#ffffff', null, '#cfd8e8', INK); s.part(s.rect(20, 23, 22, 28), '#ffffff', null, '#cfd8e8', INK); s.part(s.rect(16, 17, 21, 19), INK);
    s.part(s.and(s.ell(5, -3, 32, 22), (x, y) => y < 9), ...GOLD, INK); s.part(s.rect(16, -3, 21, 8), '#ffd95c', '#fff3b0', '#d08d12'); s.part(s.rr(2, 9, 35, 12, 1), '#ffd95c', '#fff3b0', '#d08d12', INK);
    for (const x of [11, 25]) if (yay) s.draw(INK, [[x - 1, 17], [x, 15], [x + 1, 15], [x + 2, 17]]); else { s.part(s.rect(x, 14, x + 1, 17), INK); s.dot('#ffffff', [x, 14]); } return s.done(18, 44);
  }), b.x, b.y - hop);
}
function paintTable(g, b) {
  const x = b.x, y = b.y + 34; shade(g, x, y + 6, 40, 3);
  pix(g, keep('saw', () => { const s = new Art(46, 20); for (const x of [8, 34]) { s.part(s.line([[x - 5, 17], [x + 4, 3]], 3), ...POLE, INK); s.part(s.line([[x + 5, 17], [x - 4, 3]], 3), ...POLE, INK); } return s.done(22, 18); }), x, y + 6);
  const k = P.cut; if (!k || k.t.beaver !== b) return pix(g, keep('board', () => { const s = new Art(46, 9); s.part(s.rr(1, 1, 43, 6, 1), '#e0a45e', '#f7cd8f', '#a86c30', INK); return s.done(22, 8); }), x, y - 26);
  const u = Math.max(k.t.q.U, 24), v = k.l.v, X = x - v * u / 2, n = calm ? 0 : Math.sin(clock * 6) * 4, c = X + k.at * u;
  paintLog(g, X - 5, y - 36, k.at * u, k.at, 0, REDLOG); paintLog(g, X + 5 + k.at * u, y - 36, (v - k.at) * u, v - k.at, 0, BLUELOG);
  pix(g, keep('cutline', () => { const s = new Art(4, 32); for (let i = 0; i < 32; i += 7) s.part(s.rect(1, i, 2, i + 3), '#ffffff'); return s.done(2, 28); }), c, y - 8);
  pix(g, plate(22, 17, ['#ffffff', null, '#cfd8ee'], 5), c, y + 18 + n * .4); pawPrint(g, c, y + 18 + n * .4, '#ff8a2b');
  if (k.at > 1) arrow(g, c - 56 + n, y + 18, Math.PI, .8); if (k.at < v - 1) arrow(g, c + 56 - n, y + 18, 0, .8);
}

// ---------- plants and things that stand on the ground ----------
function palmArt(lean, h) {
  const s = new Art(72, h + 26), cx = 36 + (lean / 2 | 0), cy = 22, T = POLE;
  for (let i = h; i >= 0; i--) { const t = i / h, x = Math.round(cx - lean * t * t), w = 3 + (t > .5) + (t > .94) * 2, y = cy + i; for (let k = -w; k <= w; k++) s.dot(T[k < -w + 2 ? 1 : k > w - 2 || i % 7 === 0 ? 2 : 0], [x + k, y]); }
  s.edge(); const G = [['#2f8f3a', '#57bd45', '#1d6636'], ['#3faa3e', '#7fdc55', '#27793a']];
  const frond = (a, r, d, c) => {
    const ms = [], q = (t) => [cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * t * .8 + d * t * t]; for (let i = 0; i < 40; i++) { const t = i / 39, [x, y] = q(t), w = 4.2 * Math.sin(Math.PI * Math.min(1, .25 + t * .8)) + .4; ms.push(s.ell(x - w, y - w * .75, x + w, y + w * .75)); if (i % 7 === 0 && t > .2) ms.push(s.poly([x - 2, y], [x + 2, y], [x + Math.cos(a) * 2, y + 6])); }
    s.part(s.or(...ms), ...c, INK, 2); s.draw(c[2], Array.from({ length: 9 }, (_, i) => q(.15 + i * .0875)));
  };
  for (const [a, r, d] of [[2.75, 26, 14], [.4, 26, 14], [3.35, 30, 14], [-.2, 30, 14], [3.95, 25, 9], [-.8, 25, 9]]) frond(a, r, d, a === 2.75 || a === .4 ? G[0] : G[1]); frond(-1.57, 17, 2, G[1]);
  for (const [x, y] of [[-4, 3], [3, 4]]) s.part(s.ell(cx + x - 2, cy + y - 2, cx + x + 3, cy + y + 3), '#6d3d1c', '#a5662f', '#43230f', INK); return s.done(cx - lean, h + 25);
}
function shrubArt(c, big) {
  const s = new Art(big ? 52 : 40, big ? 30 : 23), z = big ? 1.2 : .9, q = (v) => Math.round(v * z), m = s.and(s.or(s.ell(q(2), q(10), q(18), q(25)), s.ell(q(26), q(10), q(41), q(25)), s.ell(q(9), q(2), q(34), q(25)), s.rect(q(8), q(18), q(36), q(24))), (x, y) => y < q(24)); s.part(m, ...PINE, INK, 3);
  for (const [x, y] of [[8, 13], [17, 7], [26, 11], [34, 15], [14, 17], [23, 19]]) { s.part(s.rect(q(x), q(y), q(x) + 1, q(y) + 1), c); s.dot('#ffffff', [q(x), q(y)]); } for (const [x, y] of [[11, 11], [20, 13], [30, 9], [30, 18], [19, 5]]) s.dot(PINE[1], [q(x), q(y)], [q(x) + 1, q(y)], [q(x) + 2, q(y) + 1]); return s.done(q(21), q(24) + 1);
}
const PLANTS = {
  palm: (p) => { if (p.s < .7) return [22, 4, keep('palms', () => palmArt(5, 31))]; const v = Math.round((p.s - .7) * 6) & 3; return [30, 5, keep('palm' + v, () => palmArt([6, -5, 5, -6][v], [44, 48, 52, 56][v]))]; },
  shrub: (p) => [p.s > .82 ? 44 : 34, 3, keep('shrub' + (p.s > .82) + p.c, () => shrubArt(p.c, p.s > .82))],
  flower: (p) => [9, 2, keep('fl' + p.c, () => { const s = new Art(14, 19), c = p.c; s.draw('#2f8f3a', [[6, 9], [6, 16]]); s.dot('#57bd45', [7, 14], [8, 13], [9, 13]); for (const [x, y] of [[3, 1], [7, 1], [1, 5], [9, 5], [5, 7]]) s.part(s.rect(x, y, x + 3, y + 3), c); s.part(s.rect(5, 4, 7, 6), c === '#ffd23e' ? '#e8702a' : '#ffe26a'); s.edge(); s.dot('#ffffff', [3, 1], [7, 1]); return s.done(6, 17); })],
  rock: () => [28, 3, keep('rock', () => { const s = new Art(32, 21); s.part(s.poly([2, 17], [3, 9], [9, 3], [17, 2], [25, 6], [29, 13], [28, 18], [4, 18]), '#a9a4bb', '#dcd8e8', '#746e8c', INK, 2); s.part(s.poly([7, 10], [11, 5], [17, 4], [13, 8]), '#dcd8e8'); s.draw('#746e8c', [[19, 9], [22, 11], [21, 14]]); return s.done(15, 19); })],
};
const stamp = (g, p) => { const [w, h, c] = PLANTS[p.k](p); shade(g, p.x, p.y, w, h); pix(g, c, p.x, p.y); };
const PLANT = { palm: stamp, shrub: stamp, flower: stamp, rock: stamp };
const BERRY = (s, x, y, r = 6) => { s.part(s.ell(x, y, x + r, y + r), '#3a7fe6', '#7fb4ff', '#24519f', INK); s.dot('#ffffff', [x + 2, y + 1], [x + 1, y + 2]); };
const berryArt = () => { const s = new Art(18, 17); s.draw('#2f8f3a', [[5, 8], [9, 14], [12, 7]]); s.part(s.poly([8, 14], [2, 11], [5, 14]), '#3faa3e'); BERRY(s, 1, 3); BERRY(s, 9, 1); return s.edge().done(9, 16); };
const paintBerries = (g, b) => { shade(g, b.x, b.y, 12, 2); pix(g, keep('berry', berryArt), b.x, b.y); };
const HEART = (s, x, y, c = SCARF) => { s.part(s.or(s.ell(x, y, x + 8, y + 8), s.ell(x + 7, y, x + 15, y + 8), s.poly([x, y + 6], [x + 15, y + 6], [x + 8, y + 14], [x + 7, y + 14])), ...c, INK, 2); s.dot('#ffffff', [x + 3, y + 2], [x + 2, y + 3], [x + 2, y + 4]); };
function paintHeartFlower(g, h) {
  shade(g, h.x, h.y, 14, 2); pix(g, keep('hstem', () => { const s = new Art(18, 16); s.draw('#2f8f3a', [[7, 0], [7, 14]], 2); s.part(s.poly([8, 12], [13, 6], [16, 7], [13, 11]), '#57bd45', '#8fe06a', '#2f8f3a'); return s.edge().done(8, 15); }), h.x, h.y);
  pix(g, keep('heart', () => { const s = new Art(20, 19); HEART(s, 1, 1); return s.done(9, 9); }), h.x, h.y - 48 + (calm ? 0 : Math.round(Math.sin(clock * 4 + h.x)) * 2.500));
}
const lampArt = (on) => { const s = new Art(22, 46), y = 8; s.part(s.rect(9, 20 + y, 11, 35 + y), ...POLE, INK); s.part(s.rr(4, 8 + y - 2, 16, 21 + y, 2), ...(on ? ['#ffe26a', '#fff6c0', '#e0a52e'] : ['#b9c4cc', '#e2e9ee', '#7f8c99']), INK); s.part(s.poly([1, 7 + y], [10, y - 4], [19, 7 + y]), '#e8593a', '#ff8f6a', '#a8331f', INK); if (on) { s.part(s.ell(7, 11 + y, 13, 19 + y), '#ff8a2b', null, '#e0502a'); s.part(s.rect(9, 15 + y, 11, 18 + y), '#fff6c0'); } return s.done(10, 44); };
function paintLamp(g, l) { shade(g, l.x, l.y, 14, 2); if (l.lit) shade(g, l.x, l.y - 70, 34 + (calm ? 0 : Math.round(Math.sin(clock * 6)) * 2), 17, '#ffe26a48'); pix(g, keep('lamp' + !!l.lit, () => lampArt(l.lit)), l.x, l.y); }
function paintSign(g, x, y) { shade(g, x, y, 22, 3); pix(g, keep('sign', () => { const s = new Art(38, 42); s.part(s.rect(17, 20, 20, 39), ...POLE, INK); s.part(s.rr(2, 2, 35, 22, 2), '#e0a45e', '#f7cd8f', '#a86c30', INK); s.part(s.poly([8, 9], [19, 9], [19, 5], [29, 12], [19, 19], [19, 15], [8, 15]), '#fff3d6', '#ffffff', null, INK); return s.done(18, 40); }), x, y); }
function paintCamp(g, x, y, small) {
  const z = small ? .74 : 1.24; shade(g, x, y - 4, Math.round(82 * z), 6);
  pix(g, keep('tent' + z, () => { const q = (...p) => p.map(([a, b]) => [Math.round(a * z), Math.round(b * z)]), s = new Art(Math.ceil(82 * z), Math.ceil(62 * z)); s.part(s.poly(...q([2, 59], [40, 8], [78, 59])), '#f0603f', '#ff9472', '#b23a26', INK, 2); for (const [a, b] of [[14, 27], [52, 65]]) s.part(s.poly(...q([a, 59], [40, 9], [b, 59])), '#fff0d8', null, '#e2c39c'); s.part(s.poly(...q([29, 59], [40, 26], [51, 59])), '#5a2a2a', null, '#43191f', INK); s.draw(INK, q([40, 9], [40, 0])); s.part(s.poly(...q([41, 1], [52, 4], [41, 7])), ...GOLD, INK); return s.done(Math.round(41 * z), Math.round(60 * z)); }), x, y);
}
function paintFire(g, x, y) {
  const n = calm ? 0 : Math.floor(clock * 7) % 3; shade(g, x, y - 4, 58 + n * 2, 13, '#ffe26a48');
  pix(g, keep('fire' + n, () => { const s = new Art(34, 37, 3, 5), j = [0, 1, -1][n], k = [0, -2, 1][n]; for (const p of [[[2, 24], [24, 28], [25, 25], [3, 21]], [[3, 28], [25, 22], [24, 19], [2, 25]]]) s.part(s.poly(...p), ...POLE, INK); s.part(s.poly([6, 22], [4, 14 - j], [9, 9], [12 + j, k], [17, 9], [20, 6 + j], [23, 15], [20, 22]), ...BEAK.slice(0, 2), '#dc4b1f', INK); s.part(s.poly([10, 22], [9, 16], [13 + j, 9 + k], [18, 17], [17, 22]), '#ffe26a', '#fffbd0'); return s.done(14, 28); }), x, y + 4);
}
