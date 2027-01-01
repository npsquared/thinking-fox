// ---------- Fip's classmates: the same size and build as Fip, standing up, in school clothes ----------
// Drawn on Fip's grid: about 30 pixels wide and 37 tall, feet at (16, 37). Ellie is a little taller, Dot a little smaller.
const KID = {
  turtle: { skin: LEAF, top: ['#ffd23e', '#fff08a', '#d69a14'], shoe: ['#e0352b', '#ff7a6a', '#a8231f'], name: 'Tilly' },
  piglet: { skin: PINK, top: ['#3a86ea', '#8cc2ff', '#2458a8'], shoe: ['#5a3818', '#8a5a2a', '#3a2410'], name: 'Percy' },
  chick: { skin: CORN, top: ['#ff8ac2', '#ffc2e0', '#d0508a'], shoe: ['#ff8a2b', '#ffb45e', '#c45a14'], name: 'Dot' },
  elephant: { skin: ['#86a9e0', '#b4cdf5', '#5a78b8'], top: ['#a06ad8', '#cfa8f5', '#6a3aa0'], shoe: ['#3faa3e', '#8fe06a', '#27793a'], name: 'Ellie' },
};
function kidArt(k, step, joy, face) {
  const c = KID[k], s = new Art(48, 60, 8, 18), f = step ? [-2, 0] : [0, 0], tall = k === 'elephant' ? -3 : k === 'chick' ? 3 : 0, y = (v) => v + tall * (v < 30 ? 1 : 0);
  const E = (a, b, cc, d) => s.ell(a, y(b), cc, y(d)), R = (a, b, cc, d, r) => s.rr(a, y(b), cc, y(d), r);
  if (k === 'turtle') s.part(s.ell(4, 17, 27, 36), ...SHELL, INK, 2); // the shell peeks out behind
  // shoes, then the body in school clothes, then arms
  s.part(s.rr(9, 32 + f[0], 14, 37 + f[0], 1), ...c.shoe, INK); s.part(s.rr(18, 32 + f[1], 23, 37 + f[1], 1), ...c.shoe, INK);
  const body = s.part(E(8, 20, 23, 34), ...c.top, INK);
  if (k === 'piglet') { s.part(s.and(body, (x, v) => v > y(27)), '#2458a8', null, '#173a78'); for (const x of [11, 20]) s.part(R(x, 21, x, 27, 0), '#2458a8'); s.dot('#ffc928', [11, y(27)], [20, y(27)]); } // overalls
  if (k === 'turtle') for (const x of [15.5]) s.part(s.rect(x - .5, y(22), x + .5, y(33)), c.top[2]); // a cardigan
  if (k === 'chick') s.part(s.and(body, (x, v) => v > y(29)), '#ff5aa8', null, '#c0306e'); // a twirly skirt
  if (k === 'elephant') s.part(s.rect(12, y(25), 19, y(26)), '#ffffff'); // a collar
  if (joy) for (const [a, b] of [[4, 7], [24, 27]]) s.part(R(a, 16, b, 24, 1), ...c.skin, INK);
  else for (const x of [6, 22]) s.part(R(x, 23, x + 3, 30, 1), ...c.skin, INK);
  // the head
  if (k === 'piglet') for (const [x, d] of [[5, 1], [26, -1]]) s.part(s.poly([x, y(9)], [x + d, y(2)], [x + d * 7, y(6)]), ...c.skin, INK);
  if (k === 'elephant') for (const [a, b] of [[-6, 7], [24, 37]]) { s.part(E(a, 5, b, 23), ...c.skin, INK, 2); s.part(E(a + 3, 8, b - 3, 20), '#f0a8c0'); }
  if (k === 'chick') s.draw(INK, [[15, y(4)], [14, y(1)]]).draw(INK, [[17, y(4)], [19, y(1)]]);
  const head = s.part(E(3, 4, 28, 24), ...c.skin, INK, 2);
  const eyes = (yy) => { for (const x of [11, 19]) { if (joy) s.draw(INK, [[x - 1, y(yy + 1)], [x, y(yy - 1)], [x + 1, y(yy - 1)], [x + 2, y(yy + 1)]]); else { s.part(s.rect(x, y(yy - 2), x + 1, y(yy + 1)), INK); s.dot('#ffffff', [x, y(yy - 2)]); } } };
  if (k === 'turtle') { eyes(13); for (const x of [9, 17]) s.draw('#8a5a2a', [[x, y(10)], [x + 5, y(10)], [x + 5, y(15)], [x, y(15)], [x, y(10)]]); s.draw('#8a5a2a', [[14, y(12)], [17, y(12)]]); s.draw(INK, [[13, y(19)], [15, y(20)], [17, y(20)], [19, y(19)]]); s.dot('#ff9a9a', [7, y(17)], [24, y(17)]); }
  if (k === 'piglet') { eyes(12); s.part(E(11, 15, 20, 21), '#ff7aa8', '#ffb0cc', '#d9688f', INK); s.dot(INK, [14, y(18)], [17, y(18)]); s.draw(INK, [[13, y(22)], [16, y(23)], [18, y(22)]]); }
  if (k === 'chick') { eyes(12); s.part(s.poly([13, y(16)], [18, y(16)], [15.5, y(20)]), ...BEAK, INK); s.dot('#ff9a9a', [7, y(16)], [24, y(16)]); s.part(s.poly([22, y(4)], [27, y(1)], [27, y(7)]), '#e0352b', '#ff7a6a', null, INK); s.part(s.poly([22, y(4)], [17, y(1)], [17, y(7)]), '#e0352b', '#ff7a6a', null, INK); }
  if (k === 'elephant') { eyes(12); s.part(s.line([[15.5, y(15)], [15.5, y(23)], [17, y(26)], [19, y(25)]], 4), ...c.skin, INK); s.dot('#ff9a9a', [8, y(17)], [23, y(17)]); if (joy) s.draw(INK, [[11, y(19)], [12, y(20)]]).draw(INK, [[20, y(20)], [21, y(19)]]); }
  return s.done(16, 37);
}
const KINDS = { tilly: 'turtle', percy: 'piglet', dot: 'chick', ellie: 'elephant', turtle: 'turtle', piglet: 'piglet', chick: 'chick', elephant: 'elephant' };
// o: { joy, walk, face }: joy puts both arms up, walk swaps feet, face -1 turns them to the left
function paintKid(g, who, x, y, o = {}) {
  const k = KINDS[who], step = o.walk && !calm ? Math.floor(clock * 5) % 2 : 0, hop = o.joy && !calm ? Math.abs(Math.sin(clock * 8)) * 8 : 0;
  shade(g, x, y, k === 'elephant' ? 28 : 24, 4); pix(g, keep(['kid', k, step, !!o.joy].join(), () => kidArt(k, step, o.joy)), x, y - hop, o.face < 0);
}
