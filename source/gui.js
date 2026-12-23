// ---------- buttons, cards and icons, made from the same pixels ----------
// Pictures for the page are turned into small vector squares, so they stay sharp at any size.
function squares(art, vars = {}) {
  const by = new Map(), { w, h, a } = art;
  for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const v = a[y * w + x]; let n = 1; while (x + n < w && a[y * w + x + n] === v) n++; if (v) by.set(v, (by.get(v) || '') + `M${x} ${y}h${n}v1h-${n}z`); x += n; }
  const hex = (v) => '#' + [v & 255, v >> 8 & 255, v >> 16 & 255].map((q) => q.toString(16).padStart(2, '0')).join(''); // only solid colours are used here
  return [...by].map(([v, d]) => { const c = hex(v); return `<path d="${d}" ${vars[c] ? `style="fill:var(${vars[c]},${c})"` : `fill="${c}"`}/>`; }).join('');
}
const uri = (art) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${art.w}" height="${art.h}" viewBox="0 0 ${art.w} ${art.h}" shape-rendering="crispEdges">${squares(art)}</svg>`)}")`;
const SHADES = { paper: CREAM, sun: GOLD, leaf: ['#c6f29a', '#eaffd0', '#7fb84e'], sky: ['#c9efff', '#ffffff', '#86bfdc'], stone: ['#e6dcc6', '#f7f0e0', '#b3a588'] };
{
  const root = document.documentElement.style;
  for (const k in SHADES) {
    const c = SHADES[k];
    { const s = new Art(16, 18); s.part(s.rr(1, 1, 14, 16, 4), INK, null, null, INK); s.part(s.rr(1, 1, 14, 14, 4), ...c, INK); root.setProperty('--b-' + k, uri(s)); } // a card
    { const s = new Art(16, 19); s.part(s.rr(1, 1, 14, 17, 5), c[2], null, blend(c[2], INK, .25), INK); s.part(s.rr(1, 1, 14, 13, 5), c[0], c[1], null, INK); root.setProperty('--k-' + k, uri(s)); } // a thick button
    { const s = new Art(16, 16); s.part(s.rr(1, 1, 14, 14, 4), c[0], c[1], c[2], INK); root.setProperty('--f-' + k, uri(s)); } // a flat frame
    for (const [n, r] of [['r', 22], ['o', 46]]) { const s = new Art(r + 2, r + 5); s.part(s.ell(1, 4, r, r + 3), c[2], null, null, INK); s.part(s.rect(1, r / 2, r, r / 2 + 3), c[2]); s.dot(INK, [0, r / 2], [0, r / 2 + 1], [0, r / 2 + 2], [0, r / 2 + 3], [r + 1, r / 2], [r + 1, r / 2 + 1], [r + 1, r / 2 + 2], [r + 1, r / 2 + 3]); s.part(s.ell(1, 1, r, r), c[0], c[1], null, INK, 1); root.setProperty(`--${n}-` + k, uri(s)); }
  }
  const make = (w, h, f) => { const s = new Art(w, h); f(s); return s; }, big = (s, p, w = 2) => s.draw(INK, p, w);
  const starArt = make(15, 14, (s) => { const star = '.......o.......|......oYo......|......oYo......|.....oYYYo.....|.....oYYYo.....|oooooYYYYYooooo|oYYYYYYYYYYYYYo|.oYYYYYYYYYYYo.|..oYYYYYYYYYo..|...oYYYYYYYo...|...oYYYYYYYo...|..oYYYYoYYYYo..|..oYYoo.ooYYo..|..ooo.....ooo..'.split('|'); s.part(s.mask((x, y) => star[y][x] === 'Y'), '#ffc928', '#fff3b0', '#e0a01e', INK); });
  const note = (s) => { s.part(s.rect(6, 2, 7, 12), INK); s.part(s.rect(7, 2, 14, 4), INK); s.part(s.rect(13, 2, 14, 11), INK); s.part(s.ell(2, 11, 7, 15), INK); s.part(s.ell(9, 10, 14, 14), INK); };
  const ICONS = {
    heart: [make(18, 17, (s) => HEART(s, 1, 1)), { '#ef3f3f': '--hf', '#ff8a7a': '--hf', '#a8231f': '--hd' }], apple: [appleArt().art],
    berry: [berryArt().art], star: [starArt, { '#ffc928': '--sf', '#fff3b0': '--sh', '#e0a01e': '--sd' }], paw: [make(17, 16, (s) => PAW(s, 8, 9, INK))],
    basket: [make(20, 19, (s) => { s.part(s.and(s.ell(3, 1, 16, 16), (x, y) => y < 9 && ((x - 9.5) / 4.6) ** 2 + ((y - 8.5) / 5) ** 2 > 1), ...POLE, INK); s.part(s.poly([1, 8], [18, 8], [16, 17], [3, 17]), '#e0a45e', '#f7cd8f', '#a86c30', INK); for (let i = 3; i < 17; i += 4) s.draw('#a86c30', [[i, 10], [i + (i < 9 ? 1 : -1), 16]]); s.draw('#a86c30', [[2, 12], [17, 12]]); })],
    speak: [make(17, 16, (s) => { s.part(s.poly([1, 6], [4, 6], [8, 2], [8, 13], [4, 10], [1, 10]), INK); s.draw(INK, [[11, 5], [12, 7], [12, 9], [11, 11]]); s.draw(INK, [[13, 2], [15, 5], [15, 11], [13, 14]]); })],
    back: [make(14, 15, (s) => big(s, [[9, 2], [3, 7], [9, 12]], 3))], skip: [make(17, 15, (s) => { big(s, [[3, 2], [8, 7], [3, 12]], 3); big(s, [[9, 2], [14, 7], [9, 12]], 3); })], pause: [make(15, 15, (s) => { s.part(s.rect(3, 2, 5, 12), INK); s.part(s.rect(9, 2, 11, 12), INK); })],
    note: [make(17, 17, note)], mute: [make(17, 17, (s) => { note(s); s.draw('#ef3f3f', [[1, 1], [15, 15]], 2); })],
  };
  for (const k in ICONS) { const [art, vars] = ICONS[k], el = $('i-' + k); el.setAttribute('viewBox', `0 0 ${art.w} ${art.h}`); el.setAttribute('shape-rendering', 'crispEdges'); el.innerHTML = squares(art, vars); }
}
function drawLogo() { // one line on wide screens, two on tall ones
  const tone = ['#ff8424', INK], shine = ['#ffc67a', '#d8501a'], tall = H > W, rows = tall ? [words('Thinking', ...tone, 2, ...shine), words('Fox', ...tone, 4, ...shine)] : [words('Thinking Fox', ...tone, 3, ...shine)];
  const w = Math.max(...rows.map((c) => c.width)), h = rows.reduce((n, c) => n + c.height, tall ? -3 : 0), g = fit($('logo'), w, h, crisp(Math.min(W * .9 / w, H * (tall ? .34 : .24) / h, 5.4))); g.clearRect(0, 0, w, h);
  let y = 0; for (const c of rows) { pix(g, c, (w - c.width >> 1) + c.ax, y + c.ay); y += c.height - 3; }
}
