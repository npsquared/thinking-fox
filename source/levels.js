// ---------- questions: small numbers first, bigger ones as the child succeeds ----------
const RIVER = 280, IW = 760, IH = 640;
const SKILL = [{ lo: 4, hi: 5 }, { lo: 5, hi: 7 }, { lo: 7, hi: 10 }, { lo: 8, hi: 13, min: 2 }, { lo: 11, hi: 18, min: 3 }, { lo: 14, hi: 20, min: 4, tens: true }];
const TOP = SKILL.length - 1;
let level = 0, lastQ = '';
// Later levels start a little higher, so the first question there is never a baby step.
const skillNow = () => clamp(Math.floor(save.skill + LEVELS[level].up), 0, TOP);
const total = (a) => a.reduce((n, v) => n + v, 0);
function split(r) {
  const min = r.min || 1; let a, b, n = 0;
  do {
    const sum = rnd(r.lo, r.hi);
    a = rnd(min, sum - min); b = sum - a;
  } while (++n < 60 && (a + '+' + b === lastQ || !r.tens && (a > 9 || b > 9)));
  lastQ = a + '+' + b;
  return [a, b];
}
// Can these logs fill every one of these gaps exactly, using each log once?
function canFill(logs, gaps) {
  if (!gaps.length) return true;
  for (let m = 0; m < 1 << logs.length; m++) {
    let s = 0; for (let i = 0; i < logs.length; i++) if (m >> i & 1) s += logs[i];
    if (s === gaps[0] && canFill(logs.filter((_, i) => !(m >> i & 1)), gaps.slice(1))) return true;
  }
  return false;
}
// Roll numbers until the puzzle has the shape we want.
function roll(make, ok, plan) { for (let i = 0; i < 4000; i++) { const q = make(); if (q && ok(q)) return q; } return plan; }

function makeQ(t, lv = skillNow()) {
  const out = (q) => ({ pre: q.need.map(() => 0), U: RIVER / Math.max(...q.need, ...q.logs), sum: q.need[0], ...q, logs: shuffle([...q.logs]) });
  const big = [[5, 7], [6, 9], [8, 11], [10, 14]][Math.min(lv, 3)], N = () => rnd(...big), T = t.type;
  if (T === 'fetch') {
    const r = SKILL[Math.min(lv, 2)];
    if (t.kind === 'three') { const sum = Math.max(4, rnd(r.lo, r.hi)), a = rnd(1, sum - 2), b = rnd(1, sum - a - 1); return { parts: shuffle([a, b, sum - a - b]), sum, ans: sum }; }
    if (t.kind === 'gap') { const [a, b] = split(SKILL[Math.min(lv, 3)]); return { parts: [a, b], sum: a + b, ans: b, gap: true }; }
    const p = split(r); return { parts: p, sum: total(p), ans: total(p) };
  }
  if (T === 'sum' || T === 'gap') {
    let parts = split(SKILL[lv]);
    if (t.parts === 3) { const sum = Math.max(6, total(parts)), a = rnd(1, Math.min(9, sum - 2)), b = rnd(1, Math.min(9, sum - a - 1)); parts = [a, b, sum - a - b]; }
    const sum = total(parts), ans = T === 'gap' ? parts[1] : sum;
    const near = shuffle([-1, 1, -2, 2, -3]).map((d) => ans + d).filter((v) => v > 0 && v * RIVER / sum <= 352).slice(0, 2);
    for (let v = ans + 1; near.length < 2; v++) if (!near.includes(v)) near.push(v);
    return out({ parts, need: [sum], pre: [T === 'gap' ? parts[0] : 0], ans, logs: [ans, ...near], U: RIVER / sum });
  }
  if (T === 'make') { // four logs that hold at least one way to fill the river
    if (t.three) return out(roll(() => { const n = Math.max(rnd(8, 11), N()), a = rnd(1, n - 3), b = rnd(1, n - a - 1); return { need: [n], logs: [a, b, n - a - b, rnd(1, n - 1)] }; },
      (q) => new Set(q.logs).size === 4 && !q.logs.some((x, i) => q.logs.some((y, j) => j > i && x + y === q.need[0])), { need: [9], logs: [4, 3, 2, 8] }));
    return out(roll(() => { const n = rnd(Math.max(5, big[0]), Math.min(12, big[1])), a = rnd(1, n - 1); return { need: [n], logs: [a, n - a, rnd(1, n - 1), rnd(1, n - 1)] }; },
      (q) => new Set(q.logs).size === 4, { need: [7], logs: [3, 4, 1, 5] }));
  }
  if (T === 'share') return out(roll(() => {
    const need = [N(), N()], a = rnd(1, need[0] - 1), b = rnd(1, need[1] - 1), logs = [a, need[0] - a, b, need[1] - b];
    if (t.k) logs.push(rnd(1, big[1] - 2)); // a spare log, so some pairs that fit one river spoil the other
    return { need, logs };
  }, (q) => q.need[0] !== q.need[1] && new Set(q.logs).size >= q.logs.length - 1 && !q.logs.some((v) => q.need.includes(v)) && (!t.k || trap(q)), t.k ? { need: [7, 8], logs: [3, 4, 2, 6, 5] } : { need: [5, 7], logs: [2, 3, 1, 6] }));
  if (T === 'cut') return out(roll(() => {
    const n = N(); if (t.k === 0) return { need: [n], logs: [n + rnd(1, 3)] };
    if (t.k === 1) return { need: [n], logs: [rnd(2, n - 1), rnd(2, n - 1)] };
    const m = N(), x = rnd(2, n + m - 2); return { need: [n, m], logs: [x, n + m - x] };
  }, (q) => t.k === 0 || !canFill(q.logs, q.need) && !q.logs.some((v) => q.need.includes(v)) && q.logs[0] !== q.logs[1] && (t.k === 1 ? total(q.logs) > q.need[0] : q.need[0] !== q.need[1] && Math.max(...q.logs) <= big[1] + 3),
    [{ need: [4], logs: [6] }, { need: [7], logs: [5, 4] }, { need: [4, 7], logs: [5, 6] }][t.k]));
  // route: two ways round, and the logs are only enough for one of them
  const q = roll(() => {
    const lim = big[1], v = () => rnd(1, lim - 2);
    if (t.k === 0) { const logs = [v() + 1, v() + 1]; return { logs, good: shuffle([...logs]), bad: [pick(logs), rnd(2, lim)] }; }
    if (t.k === 1) { const logs = [v(), v(), v()]; return { logs, good: shuffle([logs[0] + logs[1], logs[2]]), bad: [pick([logs[0], logs[1] + logs[2], logs[0] + logs[2]]), rnd(2, lim)] }; }
    const logs = [rnd(3, lim), rnd(3, lim)], s = total(logs), p = rnd(2, s - 2), r = rnd(2, s - 1); return { logs, good: [p, s - p - rnd(0, 1)], bad: [r, s - r + rnd(1, 3)] };
  }, (g) => Math.min(...g.good, ...g.bad) > 0 && Math.max(...g.good, ...g.bad) <= lim2(big) && new Set(g.logs).size === g.logs.length && g.good[0] !== g.bad[0] && (t.k < 2
    ? canFill(g.logs, g.good) && canFill(g.logs, [g.bad[0]]) && !canFill(g.logs, g.bad) && Math.abs(total(g.bad) - total(g.logs)) < 4
    : !canFill(g.logs, g.good) && total(g.good) <= total(g.logs) && total(g.bad) > total(g.logs)),
  [{ logs: [3, 5], good: [3, 5], bad: [5, 4] }, { logs: [2, 3, 6], good: [5, 6], bad: [6, 4] }, { logs: [6, 4], good: [3, 7], bad: [5, 7] }][t.k]);
  return out({ logs: q.logs, need: Math.random() < .5 ? [...q.good, ...q.bad] : [...q.bad, ...q.good] });
}
const lim2 = (big) => big[1] + 1;
function trap(q) { // some logs fill one river but leave the other one impossible
  for (const [a, b] of [[0, 1], [1, 0]]) for (let m = 1; m < 1 << q.logs.length; m++) {
    const on = q.logs.filter((_, i) => m >> i & 1), off = q.logs.filter((_, i) => !(m >> i & 1));
    if (total(on) === q.need[a] && !canFill(off, [q.need[b]])) return true;
  }
  return false;
}

// ---------- maps: jungle islands on a grid, with a river between neighbours ----------
let ISLES = {}, M = null;
const at = (k, x, y) => ({ x: ISLES[k].x + x, y: ISLES[k].y + y });
const patch = (k, x, y, n = 4) => Array.from({ length: n }, (_, i) => at(k, x + (i % 3) * 42 - (i > 2 ? -21 : 0), y + Math.floor(i / 3) * 34));
const APPLE_SPOTS = [[230, 110], [330, 90], [450, 130], [560, 90], [560, 200], [250, 230], [370, 220], [470, 260], [270, 470], [380, 520], [520, 480], [600, 560], [170, 560]];

const LEVELS = [
  { id: 'learn', seed: 0, up: 0, name: 'Learn the logs', about: 'Add two numbers', story: "Ellie's sneeze broke the bridges! Fix them with logs.", look: { grass: '#7ccf43', tuft: '#4f9f2a', edge: '#5fb52f', water: '#36b7e8', wave: '#8fe0f8' },
    isles: { A: [0, 1], B: [1, 1], C: [2, 1], D: [2, 0], E: [1, 0], F: [0, 0] }, camp: 'F',
    map: () => ({ // the first map is laid out by hand
      start: at('A', 150, 440), sign: at('A', 285, 385), tent: at('F', 230, 330), fire: at('F', 400, 390),
      cross: [
        { from: 'A', to: 'B', dock: at('A', IW, 440), dx: 1, dy: 0 }, { from: 'B', to: 'C', dock: at('B', IW, 540), dx: 1, dy: 0 }, { from: 'B', to: 'E', dock: at('B', 230, 0), dx: 0, dy: -1 },
        { from: 'C', to: 'D', dock: at('C', 520, 0), dx: 0, dy: -1 }, { from: 'E', to: 'F', dock: at('E', 0, 430), dx: -1, dy: 0 },
      ],
      tasks: [
        { type: 'sum', cross: [0], pile: { A: at('A', 555, 160) } }, { type: 'gap', cross: [1], pile: { B: at('B', 555, 290) } }, { type: 'sum', cross: [2], pile: { B: at('B', 235, 130) } },
        { type: 'make', cross: [3], pile: { C: at('C', 510, 120) } }, { type: 'fetch', from: ['E'], kind: 'sum', ...at('E', 88, 440), dx: -1 }, { type: 'make', cross: [4], pile: { E: at('E', 215, 105) }, after: true, helper: true },
      ],
      trails: [
        ['A', [[150, 440], [420, 455], [780, 440]]], ['B', [[-20, 440], [200, 430], [420, 480], [780, 540]]], ['B', [[230, 430], [225, 200], [230, -20]]],
        ['C', [[-20, 540], [220, 520], [480, 430], [520, 200], [520, -20]]], ['C', [[420, 460], [560, 530], [640, 540]]],
        ['D', [[520, 660], [500, 420], [330, 300], [170, 180]]], ['E', [[230, 660], [240, 480], [110, 430], [-20, 430]]], ['E', [[240, 500], [480, 420], [640, 170]]], ['F', [[780, 430], [560, 430], [380, 400]]],
      ],
      pals: [at('C', 655, 545), at('D', 150, 165), at('E', 655, 165)],
      apples: [[430, 400], [520, 330], [610, 290], [700, 350], [570, 430], [660, 460], [460, 500], [350, 565], [560, 570], [700, 575], [370, 470]].map((a) => at('E', ...a)),
      hearts: [['A', 90, 200], ['B', 500, 130], ['B', 90, 560], ['C', 120, 240], ['C', 260, 590], ['D', 650, 180], ['D', 170, 520], ['E', 420, 590]].map((h) => at(...h)),
      berries: [
        ...patch('A', 280, 320), ...patch('A', 330, 545, 5), ...patch('A', 80, 545, 3), ...patch('B', 620, 170, 5), ...patch('B', 330, 560), ...patch('B', 90, 330, 3), ...patch('B', 640, 90, 2),
        ...patch('C', 110, 400, 5), ...patch('C', 160, 120, 5), ...patch('C', 440, 570, 3), ...patch('D', 620, 420, 5), ...patch('D', 300, 130, 5), ...patch('D', 270, 480, 5), ...patch('E', 560, 110, 3), ...patch('E', 90, 560, 3), ...patch('F', 480, 540, 5), ...patch('F', 560, 300, 3),
      ],
      lamps: [['A', 90, 400], ['B', 120, 480], ['C', 100, 580], ['D', 600, 560], ['E', 320, 590], ['F', 660, 360]].map((l) => at(...l)),
      bees: [{ ...at('C', 320, 420), rx: 60, ry: 130 }, { ...at('D', 400, 340), rx: 130, ry: 40 }, { ...at('B', 490, 130), rx: 90, ry: 20 }],
      capys: [{ ...at('A', 440, 540), r: 70 }, { ...at('B', 420, 520), r: 60 }, { ...at('D', 560, 290), r: 80 }, { ...at('F', 520, 470), r: 60 }],
    }) },
  { id: 'fill', seed: 4, up: .5, name: 'Fill the gap', about: 'Find the missing number', story: "Achoo! Half of each bridge blew away. Find the missing part.", look: { grass: '#8fd14a', tuft: '#5a9e27', edge: '#6cb336', water: '#35b9d9', wave: '#97e4f2' },
    isles: { A: [0, 0], B: [1, 0], C: [1, 1], D: [2, 1], E: [3, 1] }, camp: 'E',
    links: ['AB', 'BC', 'CD', 'DE'],
    tasks: [{ type: 'gap', cross: [0] }, { type: 'make', cross: [1] }, { type: 'fetch', from: ['C'], kind: 'gap' }, { type: 'gap', cross: [2], after: true, helper: true }, { type: 'gap', cross: [3] }],
    pals: [['B', 640, 520], ['C', 130, 120], ['D', 600, 520]], bees: [['B', 190, 470, 40, 80], ['D', 200, 190, 30, 90]], capys: [['A', 250, 540], ['C', 300, 550], ['E', 300, 520]] },
  { id: 'share', seed: 1, up: .5, name: 'Share the logs', about: 'One pile, two rivers', story: "Achoo! Our friends flew two ways. Share the logs!", look: { grass: '#69cf74', tuft: '#35994a', edge: '#48b257', water: '#2bbccb', wave: '#93eaec' },
    isles: { A: [0, 1], B: [0, 0], C: [0, 2], D: [1, 2], E: [2, 2], F: [1, 1], Z: [2, 1] }, camp: 'Z',
    links: ['AB', 'AC', 'CD', 'DE', 'DF', 'FZ'],
    tasks: [{ type: 'share', k: 0, cross: [0, 1] }, { type: 'sum', parts: 3, cross: [2] }, { type: 'share', k: 1, cross: [3, 4] }, { type: 'fetch', from: ['F'], kind: 'three' }, { type: 'make', cross: [5], after: true, helper: true }],
    pals: [['B', 600, 330], ['E', 560, 330], ['F', 130, 120]], bees: [['B', 380, 180, 130, 30], ['C', 230, 180, 30, 90], ['E', 330, 330, 30, 130]], capys: [['A', 250, 540], ['D', 560, 540], ['Z', 300, 520]] },
  { id: 'three', seed: 5, up: 1, name: 'Three together', about: 'Add three numbers', story: "Achoo! These rivers are wide. Put three numbers together!", look: { grass: '#a3d04a', tuft: '#6b9a26', edge: '#7fb235', water: '#4aa7ea', wave: '#acd9fa' },
    isles: { A: [0, 1], B: [1, 1], C: [1, 0], D: [2, 0], E: [2, 1] }, camp: 'E',
    links: ['AB', 'BC', 'CD', 'DE'],
    tasks: [{ type: 'sum', parts: 3, cross: [0] }, { type: 'make', three: true, cross: [1] }, { type: 'fetch', from: ['C'], kind: 'three' }, { type: 'sum', parts: 3, cross: [2], after: true, helper: true }, { type: 'make', three: true, cross: [3] }],
    pals: [['B', 640, 520], ['C', 130, 120], ['D', 640, 520]], bees: [['B', 190, 470, 40, 80], ['D', 190, 480, 30, 80]], capys: [['A', 250, 540], ['C', 300, 550], ['E', 300, 520]] },
  { id: 'beaver', seed: 2, up: 1, name: 'Ask the beaver', about: 'Break a number in two', story: "Bucky the beaver wants to help! Bucky bites logs in two.", look: { grass: '#b4d143', tuft: '#7d9a22', edge: '#93b32c', water: '#3fa9e6', wave: '#a5def8' },
    isles: { A: [0, 0], B: [0, 1], C: [1, 1], D: [2, 1], E: [2, 0], F: [3, 1] }, camp: 'F',
    links: ['AB', 'BC', 'CD', 'DE', 'DF'],
    tasks: [{ type: 'cut', k: 0, cross: [0], beaver: 'A' }, { type: 'gap', cross: [1] }, { type: 'fetch', from: ['C'], kind: 'gap' }, { type: 'cut', k: 1, cross: [2], beaver: 'C', after: true, helper: true }, { type: 'cut', k: 2, cross: [3, 4], beaver: 'D' }],
    pals: [['B', 640, 520], ['C', 130, 120], ['E', 250, 200]], bees: [['B', 180, 440, 30, 90], ['D', 590, 510, 80, 30], ['E', 430, 360, 130, 30]], capys: [['A', 560, 530], ['D', 560, 90], ['F', 300, 520]] },
  { id: 'way', seed: 3, up: 1.5, name: 'Find the way', about: 'Plan your path', story: "So many islands, and only a few logs. Which way should we go?", look: { grass: '#5cbf83', tuft: '#2f8a58', edge: '#3fa267', water: '#6f8df0', wave: '#b3c4ff' },
    isles: { A: [0, 3], B: [0, 2], C: [1, 3], D: [1, 2], E: [1, 1], F: [2, 2], G: [2, 1], H: [2, 0], I: [3, 1], J: [3, 0], K: [4, 0] }, camp: 'K',
    links: ['AB', 'BD', 'AC', 'CD', 'DE', 'EG', 'DF', 'FG', 'GH', 'HJ', 'GI', 'IJ', 'JK'],
    tasks: [{ type: 'route', k: 0, cross: [0, 1, 2, 3], goal: 'D' }, { type: 'route', k: 1, cross: [4, 5, 6, 7], goal: 'G' }, { type: 'route', k: 2, cross: [8, 9, 10, 11], goal: 'J', beaver: 'G' }, { type: 'make', three: true, cross: [12] }],
    pals: [['D', 150, 130], ['G', 150, 130], ['J', 150, 130]], bees: [['B', 560, 470, 90, 30], ['C', 200, 180, 30, 90], ['E', 560, 500, 90, 30], ['F', 200, 180, 30, 90], ['I', 590, 180, 40, 90]], capys: [['A', 560, 540], ['D', 580, 540], ['G', 590, 540], ['K', 300, 520]] },
  { id: 'trip', seed: 6, up: 1.5, name: 'The big trip', about: 'Use it all!', story: "Oh no, one last super sneeze! Use everything you know.", look: { grass: '#74c95c', tuft: '#3d9136', edge: '#52ab3e', water: '#4b9df2', wave: '#a9d2ff' },
    isles: { A: [0, 1], B: [0, 0], C: [0, 2], D: [1, 2], E: [1, 1], F: [2, 2], G: [2, 1], H: [3, 1] }, camp: 'H',
    links: ['AB', 'AC', 'CD', 'DE', 'EG', 'DF', 'FG', 'GH'],
    tasks: [{ type: 'share', k: 1, cross: [0, 1] }, { type: 'cut', k: 1, cross: [2], beaver: 'C' }, { type: 'route', k: 1, cross: [3, 4, 5, 6], goal: 'G' }, { type: 'fetch', from: ['G'], kind: 'three' }, { type: 'make', three: true, cross: [7], after: true, helper: true }],
    pals: [['B', 600, 330], ['D', 130, 120], ['G', 130, 120]], bees: [['B', 380, 180, 130, 30], ['E', 560, 500, 90, 30], ['F', 200, 180, 30, 90]], capys: [['A', 250, 540], ['D', 580, 540], ['H', 300, 520]] },
];

// Later maps share one island plan: docks in the middle of each side and the log pile between them.
function planMap(d) {
  const side = { E: [IW, 330], W: [0, 330], N: [400, 0], S: [400, IH] }, dir = (dx, dy) => dx > 0 ? 'E' : dx < 0 ? 'W' : dy < 0 ? 'N' : 'S';
  const cross = d.links.map(([a, b]) => { const dx = d.isles[b][0] - d.isles[a][0], dy = d.isles[b][1] - d.isles[a][1]; return { from: a, to: b, dock: at(a, ...side[dir(dx, dy)]), dx, dy, out: dir(dx, dy), in: dir(-dx, -dy) }; });
  const trails = [], lamps = [], bend = (s) => { const [x, y] = side[s]; return [[x + (x === 0 ? -20 : x === IW ? 20 : 0), y + (y === 0 ? -20 : y === IH ? 20 : 0)], [(x + 400) / 2 + (x === 400 ? 14 : 0), (y + 340) / 2 + (x === 400 ? 0 : 14)], [400, 340]]; };
  const lampAt = { W: [120, 262], S: [490, 565], N: [500, 92], E: [640, 262] };
  for (const k in d.isles) {
    const into = cross.filter((c) => c.to === k), outOf = cross.filter((c) => c.from === k);
    for (const s of new Set([...into.map((c) => c.in), ...outOf.map((c) => c.out)])) trails.push([k, bend(s)]);
    lamps.push(at(k, ...(into[0] ? lampAt[into[0].in] : lampAt.W)));
    if (!into.length) trails.push([k, [[170, 330], [280, 345], [400, 340]]]);
  }
  const feed = d.tasks.find((t) => t.type === 'fetch'), gate = d.tasks.find((t) => t.helper);
  const tasks = d.tasks.map((t) => {
    if (t === feed) { const c = cross[gate.cross[0]]; return { ...t, x: c.dock.x - 88 * c.dx, y: c.dock.y + 10, dx: c.dx }; }
    const pile = {}; for (const i of t.cross) pile[cross[i].from] = at(cross[i].from, 400, 165);
    return { ...t, pile, beaver: t.beaver && { ...at(t.beaver, 185, 470), isle: t.beaver } };
  });
  for (const [k, x, y] of d.pals) trails.push([k, [[400, 340], [(x + 400) / 2 + 20, (y + 340) / 2 + 16], [x, y]]]);
  const spots = [[90, 90], [560, 440], [120, 540], [560, 90], [270, 560], [580, 545], [80, 400]], far = d.links.map((l) => l[1]);
  const start = at('A', 170, 330), camp = d.camp;
  return {
    start, sign: null, tent: at(camp, 540, 280), fire: at(camp, 370, 360), cross, tasks, trails, lamps,
    pals: d.pals.map((p) => at(...p)), apples: feed ? APPLE_SPOTS.map((a) => at(feed.from[0], ...a)) : [],
    hearts: far.filter((k, i) => k !== camp && far.indexOf(k) === i).map((k) => at(k, 640, 190)), berries: null, spots,
    bees: d.bees.map(([k, x, y, rx, ry]) => ({ ...at(k, x, y), rx, ry })), capys: d.capys.map(([k, x, y]) => ({ ...at(k, x, y), r: 60 })),
  };
}
function nearLine(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t); }
const onTrail = (trails, p, r) => trails.some(([k, t]) => t.some((q, j) => j && nearLine(p, at(k, ...t[j - 1]), at(k, ...q)) < r));

const maps = [];
function loadLevel(n) {
  level = n; const d = LEVELS[n];
  ISLES = {}; for (const k in d.isles) ISLES[k] = { x: d.isles[k][0] * (IW + RIVER), y: d.isles[k][1] * (IH + RIVER), w: IW, h: IH, col: d.isles[k][0], row: d.isles[k][1] };
  if (!maps[n]) {
    M = maps[n] = d.map ? d.map() : planMap(d); M.look = d.look; M.camp = d.camp;
    for (const t of M.tasks) if (t.cross) t.from = [...new Set(t.cross.map((i) => M.cross[i].from))];
    plantMap(d.seed); shapeIsles();
  }
  M = maps[n];
}
// Plants fill the island edges. Tall palms stay off the south shore, where they would hide the fox.
function plantMap(n) {
  const r = seeded(90210 + n * 777), out = [], keep = [], no = (p, d) => keep.push([p.x, p.y, d]);
  for (const c of M.cross) { no(c.dock, 125); no({ x: c.dock.x + c.dx * RIVER, y: c.dock.y + c.dy * RIVER }, 125); }
  for (const p of [...M.pals, ...M.hearts, ...M.lamps, ...M.apples]) no(p, 62);
  for (const t of M.tasks) { if (t.beaver) no(t.beaver, 125); if (t.type === 'fetch') no(t, 130); }
  no(M.tent, 190); no(M.fire, 80); no({ x: M.start.x, y: M.start.y + 30 }, 150);
  const piles = M.tasks.flatMap((t) => Object.values(t.pile || {})), deep = n ? 290 : 235;
  const free = (x, y) => keep.every(([a, b, d]) => Math.hypot(x - a, y - b) > d) && piles.every((p) => Math.abs(x - p.x) > 225 || y < p.y - 50 || y > p.y + deep);
  if (!M.berries) {
    M.berries = [];
    for (const k in ISLES) { let got = 0; for (const s of shuffleBy(r, M.spots)) if (got < 2 && [0, 42, 84].every((d) => { const p = at(k, s[0] + d, s[1]); return free(p.x, p.y) && !onTrail(M.trails, p, 52); })) { M.berries.push(...patch(k, s[0], s[1], 3 + (got === 0) * 2)); got++; } }
  }
  for (const p of M.berries) no(p, 48);
  const cols = ['#ff6fae', '#ffd23e', '#ff7a4d', '#ffffff'];
  const add = (x, y, k, s) => { if (free(x, y)) { out.push({ x, y, k, s, c: cols[Math.floor(r() * 4)], solid: k === 'palm' ? 20 : k === 'shrub' ? 34 * s : k === 'rock' ? 28 * s : 0 }); keep.push([x, y, k === 'palm' ? 60 : 52]); } };
  for (const i of Object.values(ISLES)) {
    for (let x = 45; x < i.w - 30; x += 62 + r() * 30) { add(i.x + x, i.y + 44 + r() * 14, r() < .55 ? 'palm' : 'shrub', .72 + r() * .3); add(i.x + x, i.y + i.h - 16 - r() * 8, r() < .5 ? 'shrub' : 'flower', .6 + r() * .25); }
    for (let y = 100; y < i.h - 60; y += 62 + r() * 30) for (const x of [38, i.w - 38]) add(i.x + x, i.y + y, r() < .4 ? 'palm' : r() < .6 ? 'shrub' : 'rock', .72 + r() * .25);
    for (let q = 0; q < 16; q++) add(i.x + 90 + r() * (i.w - 180), i.y + 90 + r() * (i.h - 160), r() < .75 ? 'flower' : 'rock', .55 + r() * .3);
  }
  const shades = (p) => p.k === 'palm' && M.tasks.some((t) => t.beaver && Math.abs(p.x - t.beaver.x) < 210 && p.y > t.beaver.y - 30 && p.y < t.beaver.y + 230); // keep the beaver's table clear
  M.plants = out.filter((p) => !onTrail(M.trails, p, p.solid ? 62 : 34) && !shades(p)); // nothing grows on a trail
}
const shuffleBy = (r, a) => a.map((v) => [r(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

const PAL_KINDS = ['turtle', 'piglet', 'chick'];
function buildLevel() {
  const ch = M.cross.map((c) => ({ ...c, laid: [], anim: null, full: false, need: 0, pre: 0 }));
  const tasks = M.tasks.map((t) => ({ ...t, q: null, logs: null, solved: false, tries: 0, basket: 0, open: 0, pileAt: null, ch: (t.cross || []).map((i) => ch[i]), fc: null }));
  for (const t of tasks) for (const c of t.ch) c.t = t;
  return {
    ch, tasks, feed: tasks.find((t) => t.type === 'fetch'), apples: M.apples.map((a) => ({ ...a, got: false })), berries: M.berries.map((b) => ({ ...b, got: false })), hearts: M.hearts.map((h) => ({ ...h, got: false })),
    lamps: M.lamps.map((l, i) => ({ ...l, lit: i === 0 })), pals: M.pals.map((p, i) => ({ ...p, k: PAL_KINDS[i], found: false, face: 1, run: 0 })),
    bees: M.bees.map((b, i) => ({ ...b, cx: b.x, cy: b.y, t: i * 2 })), capys: M.capys.map((c, i) => ({ ...c, cx: c.x, dir: i % 2 ? 1 : -1, wait: 0 })), earned: 0, first: 0, time: 0,
  };
}
