// ---------- the pixel kit: every picture in the game is built here from small shapes on a grid ----------
const PX = .4; // art pixels for one world unit
const inks = new Map();
const ink32 = (h) => { let v = inks.get(h); if (v === undefined) { const n = (i) => parseInt(h.slice(i, i + 2), 16); inks.set(h, v = ((h.length > 7 ? n(7) : 255) << 24 | n(5) << 16 | n(3) << 8 | n(1)) >>> 0); } return v; };
const blend = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// A picture made of parts. Each part gets a lit edge at the top left, a shaded edge at the bottom right and a dark outline.
class Art {
  constructor(w, h, ox = 0, oy = 0) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.a = new Uint32Array(w * h); }
  mask(f, x0 = -1e9, y0 = -1e9, x1 = 1e9, y1 = 1e9) {
    const { w, h, ox, oy } = this, m = new Uint8Array(w * h), X1 = Math.min(w - 1, Math.ceil(x1 + ox)), Y1 = Math.min(h - 1, Math.ceil(y1 + oy));
    for (let y = Math.max(0, Math.floor(y0 + oy)); y <= Y1; y++) for (let x = Math.max(0, Math.floor(x0 + ox)); x <= X1; x++) if (f(x - ox, y - oy)) m[y * w + x] = 1;
    return m;
  }
  ell(x0, y0, x1, y1) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0 + 1) / 2, ry = (y1 - y0 + 1) / 2; return this.mask((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= .98, x0, y0, x1, y1); }
  rect(x0, y0, x1, y1) { return this.mask((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, x0, y0, x1, y1); }
  rr(x0, y0, x1, y1, r = 2) { return this.mask((x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return false; const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0); return dx * dx + dy * dy <= r * r + r * .6; }, x0, y0, x1, y1); }
  poly(...p) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const m = this.mask((x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    return this.or(m, this.line([...p, p[0]]));
  }
  line(p, t = 1) {
    const { w, h, ox, oy } = this, m = new Uint8Array(w * h), lo = -Math.floor((t - 1) / 2);
    const dab = (x, y) => { for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const X = Math.round(x) + ox + lo + i, Y = Math.round(y) + oy + lo + j; if (t > 3 && (i === 0 || i === t - 1) && (j === 0 || j === t - 1)) continue; if (X >= 0 && Y >= 0 && X < w && Y < h) m[Y * w + X] = 1; } };
    for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)))); for (let k = 0; k <= n; k++) dab(a + (c - a) * k / n, b + (d - b) * k / n); }
    return m;
  }
  or(...ms) { const m = new Uint8Array(ms[0]); for (const q of ms.slice(1)) for (let i = 0; i < m.length; i++) m[i] |= q[i]; return m; }
  and(m, f) { const { w, ox, oy } = this; return m.map((v, i) => v && f(i % w - ox, Math.floor(i / w) - oy) ? 1 : 0); }
  grow(m) { const { w, h } = this, o = new Uint8Array(m); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (m[i]) continue; if (x && m[i - 1] || x < w - 1 && m[i + 1] || y && m[i - w] || y < h - 1 && m[i + w]) o[i] = 1; } return o; }
  part(m, base, light, dark, edge, deep = 1) {
    const { w, h, a } = this, B = ink32(base), Li = light && ink32(light), D = dark && ink32(dark), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    if (edge) { const g = this.grow(m), E = ink32(edge); for (let i = 0; i < g.length; i++) if (g[i] && !m[i]) a[i] = E; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!m[i]) continue;
      const lo = !at(x, y + deep) || !at(x + 1, y + 1), hi = !at(x, y - 1) || !at(x - 1, y - 1);
      a[i] = lo && D ? D : hi && !lo && Li ? Li : B;
    }
    return m;
  }
  dot(c, ...p) { const v = ink32(c); for (const [x, y] of p) { const X = Math.round(x) + this.ox, Y = Math.round(y) + this.oy; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.a[Y * this.w + X] = v; } return this; }
  draw(c, p, t = 1) { const m = this.line(p, t), v = ink32(c); for (let i = 0; i < m.length; i++) if (m[i]) this.a[i] = v; return this; }
  solid() { return this.a.map((v) => v ? 1 : 0).reduce((m, v, i) => (m[i] = v, m), new Uint8Array(this.a.length)); }
  edge(c = INK) { const m = this.solid(), g = this.grow(m), v = ink32(c); for (let i = 0; i < g.length; i++) if (g[i] && !m[i]) this.a[i] = v; return this; }
  // x, y is the place that touches the ground, the middle of the bottom row unless said otherwise
  done(ax = Math.floor(this.w / 2) - this.ox, ay = this.h - this.oy) {
    const el = document.createElement('canvas'); el.width = this.w; el.height = this.h; const g = el.getContext('2d'), d = g.createImageData(this.w, this.h);
    new Uint32Array(d.data.buffer).set(this.a); g.putImageData(d, 0, 0); el.ax = ax + this.ox; el.ay = ay + this.oy; el.art = this; return el;
  }
}
const kept = new Map();
const keep = (id, make) => { let v = kept.get(id); if (!v) kept.set(id, v = make()); return v; };
// Put a picture on the canvas, always on whole pixels and never stretched. Mirrored and turned canvases still work.
function pix(g, c, x = 0, y = 0, flip = false) {
  const m = g.getTransform(), X = Math.round(m.a * x + m.c * y + m.e), Y = Math.round(m.b * x + m.d * y + m.f), back = m.a * m.d - m.b * m.c < 0, s = back ? -1 : 1, r = Math.abs(m.b) > 1e-4 ? Math.atan2(m.b * s, m.a * s) : 0;
  const f = back !== flip ? -1 : 1; g.imageSmoothingEnabled = false;
  if (r) { const q = Math.cos(r), w = Math.sin(r); g.setTransform(q * f, w * f, -w, q, X, Y); } else g.setTransform(f, 0, 0, 1, X, Y);
  g.drawImage(c, -c.ax, -c.ay); g.setTransform(m);
}

// ---------- letters and numbers ----------
const ABC = '38383830300030006c6c6c00000000006cfe6c6c6cfe6c00107cd07c16fc100062a4c810264a8c0070d8d870dacc7e0030303000000000000c18303030180c006030181818306000006c38fe386c00000018187e1818000000000000003030600000007e0000000000000000003030000204081020408000384cc6c6c66438001838181818187e007cc60e3c78e0fe007e0c183c06c67c001c3c6cccfe0c0c00fcc0fc0606c67c003c60c0fcc6c67c00fec60c183030300078c4e4789e867c007cc6c67e060c7800003030003030000000303000303060000c18306030180c000000fe00fe0000006030180c183060007cfec60c380038007c82baaabe807c00386cc6c6fec6c600fcc6c6fcc6c6fc003c66c0c0c0663c00f8ccc6c6c6ccf800fec0c0fcc0c0fe00fec0c0fcc0c0c0003e60c0cec6663e00c6c6c6fec6c6c6007e18181818187e000606060606c67c00c6ccd8f0f8dcce006060606060607e00c6eefed6d6c6c600c6e6f6decec6c6007cc6c6c6c6c67c00fcc6c6c6fcc0c0007cc6c6c6decc7a00fcc6c6cef8dcce007cc6c07c06c67c007e18181818181800c6c6c6c6c6c67c00c6c6c6ee7c381000d6d6d6d6feee4400c6c66c386cc6c6006666663c18181800fe0e1c3870e0fe003c30303030303c0080402010080402007818181818187800386c00000000000000000000000000fe100800000000000000007c067ec67e00c0c0fcc6c6c67c0000007ec0c0c07e0006067ec6c6c67e0000007cc6fec07c000e187e181818180000007ec6c67e067cc0c0fcc6c6c6c6001800381818187e000c001c0c0c0c0c78c0c0c6ccf8ccc6003818181818187e000000fcb6b6b6b6000000fcc6c6c6c60000007cc6c6c67c000000fcc6c6fcc0c000007ec6c67e060600006e706060600000007cc07c06fc0018187e18181818000000c6c6c6c67e0000006666663c18000000d6d6d6d66c000000c66c386cc6000000c6c6c67e067c0000fe1c3870fe000c18183018180c0018181818181818006030301830306000000070ba1c000000';
const NUM = {
  0: '.####. ##..## ##..## ##..## ##..## ##..## ##..## ##..## .####.', 1: '..##.. .###.. ####.. ..##.. ..##.. ..##.. ..##.. ..##.. ######', 2: '.####. ##..## ....## ....## ...##. ..##.. .##... ##.... ######',
  3: '.####. ##..## ....## ....## ..###. ....## ....## ##..## .####.', 4: '...##. ..###. .####. ##.##. ##.##. ###### ...##. ...##. ...##.', 5: '###### ##.... ##.... #####. ....## ....## ....## ##..## .####.',
  6: '.####. ##..## ##.... ##.... #####. ##..## ##..## ##..## .####.', 7: '###### ....## ....## ...##. ...##. ..##.. ..##.. ..##.. ..##..', 8: '.####. ##..## ##..## ##..## .####. ##..## ##..## ##..## .####.',
  9: '.####. ##..## ##..## ##..## .##### ....## ....## ##..## .####.', '?': '.####. ##..## ....## ....## ...##. ..##.. ..##.. ...... ..##..', '+': '...... ...... ..##.. ..##.. ###### ..##.. ..##.. ...... ......',
  '=': '...... ...... ###### ...... ...... ###### ...... ...... ......', '!': '..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ...... ..##.. ..##..',
};
const lit = (t, x, y) => { const c = t.charCodeAt(0) - 33; return c >= 0 && c < 94 && x < 8 && y < 8 && parseInt(ABC.substr(c * 16 + y * 2, 2), 16) >> 7 - x & 1; };
// k is how many times bigger than one pixel the letters are. Two tones make a shiny title.
function words(text, fill, edge, k = 1, hi, lo) {
  text = String(text); return keep(['t', text, fill, edge, k, hi].join(), () => {
    const nums = /^[\d?+=!]+$/.test(text), cw = nums ? 7 : 8, ch = nums ? 9 : 8, r = edge ? Math.max(1, k) : 0, pad = r + 1, w = (text.length * cw - 1) * k + pad * 2, s = new Art(w, ch * k + pad * 2);
    const on = (x, y) => { const i = Math.floor(x / cw), c = text[i]; if (!c) return 0; return nums ? NUM[c].split(' ')[y][x - i * cw] === '#' : lit(c, x - i * cw, y); };
    const m = s.mask((x, y) => { const X = Math.floor((x - pad) / k), Y = Math.floor((y - pad) / k); return X >= 0 && Y >= 0 && Y < ch && on(X, Y); });
    if (edge) { let g = m; for (let i = 0; i < r; i++) g = i % 2 || k === 1 ? s.mask((x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < s.w && Y < s.h && g[Y * s.w + X]) return 1; } return 0; }) : s.grow(g); s.part(g, edge); }
    s.part(m, fill, hi, lo); if (hi) s.dot(hi); const c = s.done(Math.floor(w / 2), Math.floor(s.h / 2)); return c;
  });
}
// size is in world units, so old positions keep working
function label(g, text, x, y, size, fill, edge = INK, k = Math.max(1, Math.round(size * PX * .66 / 9))) { pix(g, words(text, fill, edge, k), x, y); }

// ---------- small shapes used everywhere ----------
const shade = (g, x, y, w, h = 3, c = '#1c4a1450') => pix(g, keep(`s${w},${h}${c}`, () => { const s = new Art(w + 1, h * 2); s.part(s.ell(0, 0, w, h * 2 - 1), c); return s.done(w >> 1, h); }), x, y);
const WOOD = ['#c9803f', '#eeb06a', '#8a4d22'], POLE = ['#a5662f', '#cf9450', '#6d3d1c'], CREAM = ['#fff3d6', '#ffffff', '#c9975b'], GOLD = ['#ffc928', '#ffec94', '#d08d12'], PINE = ['#3a9a3c', '#6cc94c', '#236b34'];
const plate = (w, h, c = CREAM, r = 4) => keep(`p${w},${h},${c},${r}`, () => { const s = new Art(w + 2, h + 4); s.part(s.rr(1, 1, w, h + 2, r), c[3] || INK, null, null, INK); s.part(s.rr(1, 1, w, h, r), c[0], c[1], c[2], INK); return s.done(w / 2 + 1 | 0, h / 2 + 1 | 0); });
function arrow(g, x, y, a, s = 1) { // sixteen directions
  const n = (Math.round(a / TAU * 16) % 16 + 16) % 16, z = Math.max(6, Math.round(s * 10));
  pix(g, keep(`a${n},${z}`, () => { const q = n * TAU / 16, R = z + 3, t = new Art(R * 2 + 1, R * 2 + 1, R, R), c = Math.cos(q), d = Math.sin(q), f = ([u, v]) => [Math.round((u * c - v * d) * z * 10) / 10, Math.round((u * d + v * c) * z * 10) / 10]; t.part(t.poly(...[[-1, -.32], [0, -.32], [0, -.88], [1, 0], [0, .88], [0, .32], [-1, .32]].map(f)), ...GOLD, INK); return t.done(0, 0); }), x, y);
}
const PAW = (s, x, y, c) => { s.part(s.ell(x - 4, y - 1, x + 4, y + 5), c); for (const [a, b] of [[-6, -3], [-3, -6], [1, -6], [4, -3]]) s.part(s.rect(x + a, y + b, x + a + 2, y + b + 2), c); };
const pawPrint = (g, x, y, c) => pix(g, keep('paw' + c, () => { const s = new Art(14, 14, 7, 7); PAW(s, 0, 0, c); return s.done(0, 0); }), x, y);
