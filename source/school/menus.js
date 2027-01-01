// ---------- the title, the lesson lists, the end of a lesson and the hallway's cubby, sticker book and trophies ----------
const show = (id, on = true) => { $(id).hidden = !on; };
const sheetsOff = () => { for (const id of ['title', 'lessons', 'paused', 'done', 'box', 'check', 'parents', 'story']) show(id, false); };
const doorSpot = (r) => ({ x: 230 + DOORS.indexOf(r) * 250, y: ROOMS.hall.wall + 80 });
const starRow = (n, of = 3) => Array.from({ length: of }, (_, i) => `<svg class="${i < n ? '' : 'empty'}"><use href="#i-star"/></svg>`).join('');
const COIN = (s, x, y) => { s.part(s.ell(x, y, x + 14, y + 14), ...GOLD, INK, 2); s.part(s.rr(x + 5, y + 4, x + 9, y + 10, 1), '#fff3b0'); };
{ // two more icons for the page: a coin and a padlock
  const make = (w, h, f) => { const s = new Art(w, h); f(s); return s; };
  const add = (k, art) => { const el = $('i-' + k); el.setAttribute('viewBox', `0 0 ${art.w} ${art.h}`); el.setAttribute('shape-rendering', 'crispEdges'); el.innerHTML = squares(art); };
  add('coin', make(17, 17, (s) => COIN(s, 1, 1)));
  add('lock', make(15, 17, (s) => { s.part(s.and(s.ell(3, 1, 11, 11), (x, y) => (x - 7) ** 2 + (y - 6) ** 2 > 6), '#8b98a8', null, null, INK); s.part(s.rr(1, 7, 13, 16, 2), ...GOLD, INK); s.part(s.rect(6, 10, 8, 13), INK); }));
}
function trophyArt(k) { // a gold cup with the room's colour on its ribbon
  const s = new Art(30, 32), c = ROOM_SIGNS[k] ? ROOM_SIGNS[k][1] : GOLD;
  s.part(s.and(s.ell(1, 3, 10, 14), (x, y) => (x - 5.5) ** 2 + (y - 8.5) ** 2 > 7), ...GOLD, INK); s.part(s.and(s.ell(19, 3, 28, 14), (x, y) => (x - 23.5) ** 2 + (y - 8.5) ** 2 > 7), ...GOLD, INK);
  s.part(s.and(s.ell(5, -8, 24, 20), (x, y) => y > 1), ...GOLD, INK, 2); s.part(s.rect(12, 19, 17, 24), ...GOLD, INK); s.part(s.rr(6, 24, 23, 30, 1), ...c, INK);
  s.part(s.rect(9, 5, 10, 11), '#fff3b0'); return s.done(15, 30);
}
const paintOn = (el, art, n = 34) => { const g = fit(el, n, n, crisp(el.clientWidth / n || rem() * 2 / n)); g.clearRect(0, 0, n, n); pix(g, art, n / 2, n / 2); };

// ---------- the title ----------
function goTitle() {
  hush(); hideCard(); L = null; mode = 'title'; sheetsOff(); show('hud', false); enterRoom('hall', { x: 600, y: 520 }); show('title'); whoRow();
}
function whoRow() { // more than one child on this device: tap your badge
  const box = $('who'); box.hidden = save.kids.length < 2; if (box.hidden) return;
  box.innerHTML = save.kids.map((k) => `<button data-k="${k.id}" class="${k.id === save.kid ? 'on' : ''}" aria-pressed="${k.id === save.kid}"><canvas width="32" height="32"></canvas>${esc(k.name || 'Player ' + k.id)}</button>`).join('');
  for (const b of box.children) { const g = b.firstChild.getContext('2d'); g.imageSmoothingEnabled = false; pix(g, badgeCanvas(save.kids.find((k) => k.id === +b.dataset.k).badge), 16, 16); b.firstChild.style.width = b.firstChild.style.height = '40px';
    b.addEventListener('click', () => { wake(); save.kid = +b.dataset.k; store(); sfx.tick(); whoRow(); say('Hi there!'); }); }
}
function play() {
  if (outOfTime()) return tidyUp();
  const k = kid(); if (!k.seen.prologue) { k.seen.prologue = true; store(); openTale(PROLOGUE, () => goHall()); } else goHall();
}
const storySoFar = () => [...PROLOGUE, ...OPEN_NOW.filter((r) => CHAPTER[r]).flatMap((r) => [...(kid().seen[r] ? CHAPTER[r].start : []), ...(kid().seen[r + 'End'] ? CHAPTER[r].end : [])])];

// ---------- the doors and the lesson lists ----------
function openDoor(r) {
  if (!OPEN_NOW.includes(r)) { sfx.bonk(); floater(doorSpot(r).x, ROOMS.hall.wall - 220, 'Soon!'); say(`${ROOM_NAMES[r]} opens soon!`.replace(/^the/, 'The')); return; }
  if (!opens(r)) { sfx.bonk(); say(`Finish ${ROOM_NAMES[OPEN_NOW[OPEN_NOW.indexOf(r) - 1]]} first!`); return; }
  if (outOfTime()) return tidyUp();
  const k = kid(); sfx.flag();
  if (!k.seen[r] && CHAPTER[r]) { k.seen[r] = true; store(); openTale(CHAPTER[r].start, () => showLessons(r)); } else showLessons(r);
}
let listRoom = '';
function showLessons(r) {
  listRoom = r; hush(); hideCard(); L = null; mode = 'menu'; sheetsOff(); if (inRoom !== 'hall') enterRoom('hall', doorSpot(r)); showHud();
  const k = kid(), now = nextLesson(r); $('roomname').textContent = ROOM_NAMES[r].replace(/^the /, '');
  $('list').innerHTML = LESSONS[r].map((l, i) => {
    const got = k.done[l.id] || 0, free = k.open || got || i <= now || now < 0;
    return `<button data-i="${i}" class="${!free ? 'shut' : i === now ? 'now' : ''}" aria-label="${esc(l.name)}${got ? ', ' + got + ' stars' : free ? '' : ', locked'}"><b>${i + 1}</b>${esc(l.name)}<span class="st">${free ? starRow(got) : icon('lock')}</span></button>`;
  }).join('');
  for (const b of $('list').children) b.addEventListener('click', () => { wake(); const i = +b.dataset.i; if (b.classList.contains('shut')) { sfx.bonk(); say('Finish the one before first!'); return; } startLesson(r, i); });
  $('lessons').dataset.words = `${ROOM_NAMES[r]}.|Pick a lesson!`.replace(/^the/, 'The'); show('lessons'); say($('lessons').dataset.words);
}

// ---------- the end of a lesson ----------
let doneWhole = false;
function showDone(n, whole) {
  doneWhole = whole; const r = L.room, l = L.l, more = L.i + 1 < LESSONS[r].length;
  $('cheer').textContent = n === 3 ? 'Super star!' : n === 2 ? 'Great work!' : 'You did it!';
  $('stars').innerHTML = starRow(n); [...$('stars').children].forEach((s, i) => { if (i < n) { s.classList.add('won'); s.style.animationDelay = (.2 + i * .35) + 's'; } });
  $('stars').setAttribute('aria-label', n + ' gold stars'); $('won').textContent = '+' + L.earned;
  const st = L.bag && L.bag.found; show('gotsticker', !!st); if (st) { $('gotsticker').lastChild.textContent = 'Sticker!'; paintOn($('gotsticker').firstChild, keep('st' + stickerOf(L.bag.id), () => stickerArt(stickerOf(L.bag.id)))); }
  show('trophy', whole); if (whole) { $('trophy').lastChild.textContent = TROPHY[r] + ' trophy!'; paintOn($('trophy').firstChild, keep('cup' + r, () => trophyArt(r))); }
  $('next').textContent = whole && !kid().seen[r + 'End'] ? 'Next' : more ? 'Next lesson' : 'Hallway'; show('donehall', more || whole && !kid().seen[r + 'End']);
  const words = (n === 3 ? 'Super star!' : n === 2 ? 'Great work!' : 'You did it!') + '|' + ['One gold star!', 'Two gold stars!', 'Three gold stars!'][n - 1] + (whole ? `|You won the ${TROPHY[r]} trophy!` : '');
  $('done').dataset.words = words; show('hud'); $('hearts').hidden = true; $('pause').hidden = true;
  setTimeout(() => { if (mode !== 'done') return; show('done'); say(words); if (n === 3) for (let i = 0; i < 3; i++) setTimeout(() => sfx.coin(), 300 + i * 350); }, 900);
}
function doneNext() {
  const r = L.room, i = L.i, k = kid();
  if (doneWhole && CHAPTER[r] && !k.seen[r + 'End']) { k.seen[r + 'End'] = true; store(); return openTale(CHAPTER[r].end, () => goHall(doorSpot(r))); }
  if (i + 1 < LESSONS[r].length) { if (outOfTime()) return tidyUp(); return startLesson(r, i + 1); }
  goHall(doorSpot(r));
}
function pause(on) {
  if (on && mode === 'play') { mode = 'paused'; letGo(); hush(); store(); show('paused'); }
  else if (!on && mode === 'paused') { mode = 'play'; show('paused', false); }
}

// ---------- the hallway: cubby (dress up), sticker book, trophy shelf ----------
const WARDROBE = [
  { id: 'party', kind: 'hat', name: 'Party hat', cost: 20 }, { id: 'scarf', kind: 'outfit', name: 'Scarf', cost: 25 }, { id: 'wool', kind: 'hat', name: 'Woolly hat', cost: 30 },
  { id: 'builder', kind: 'hat', name: 'Builder hat', cost: 40 }, { id: 'cap', kind: 'hat', name: 'Sun hat', cost: 50 }, { id: 'flower', kind: 'hat', name: 'Flowers', cost: 60 },
  { id: 'cape', kind: 'outfit', name: 'Cape', cost: 80 }, { id: 'wizard', kind: 'hat', name: 'Wizard hat', cost: 100 }, { id: 'vest', kind: 'outfit', name: 'Star shirt', cost: 120 },
  { id: 'unicorn', kind: 'hat', name: 'Unicorn hat', cost: 150 }, { id: 'crown', kind: 'hat', name: 'Crown', cost: 200 },
];
function openBox(name, words, html, after) {
  mode = 'box'; letGo(); hush(); $('boxname').textContent = name; $('boxbody').innerHTML = html; $('box').dataset.words = words; show('box'); after && after(); say(words);
}
function shutBox() { show('box', false); mode = 'hall'; showHud(); }
function openCubby() {
  const k = kid(), dressed = (w) => k[w.kind] === w.id;
  const draw = () => {
    $('boxbody').innerHTML = `<p>Coins: ${k.coins}</p><div class="grid">${WARDROBE.map((w, i) => { const own = k.owned.includes(w.id); return `<button data-i="${i}" class="${dressed(w) ? 'worn' : own ? '' : k.coins >= w.cost ? '' : 'off'}" aria-label="${esc(w.name)}${own ? '' : ', ' + w.cost + ' coins'}"><canvas width="56" height="72"></canvas>${esc(w.name)}${own ? '' : `<span>${icon('coin')} ${w.cost}</span>`}</button>`; }).join('')}</div>`;
    for (const b of $('boxbody').querySelectorAll('button')) {
      const w = WARDROBE[+b.dataset.i], c = b.firstChild, g = c.getContext('2d'); g.imageSmoothingEnabled = false; c.style.width = '56px'; c.style.height = '72px';
      g.translate(28, 68); paintFox(g, { dir: 'front', face: 1, run: 0, t: 0, hat: w.kind === 'hat' ? w.id : '', outfit: w.kind === 'outfit' ? w.id : '' });
      b.addEventListener('click', () => { wake(); const own = k.owned.includes(w.id);
        if (!own) { if (k.coins < w.cost) { sfx.bonk(); say(`You need ${w.cost} coins.|Finish lessons to get more!`); return; } k.coins -= w.cost; k.owned.push(w.id); sfx.coin(); say('It is yours!'); }
        else sfx.tick(); k[w.kind] = dressed(w) && own ? '' : w.id; store(); draw(); showHud(); });
    }
  };
  openBox('My cubby', 'Your cubby!|Pick something to wear.', '', draw);
}
function openStickers() {
  const k = kid(), all = Object.values(LESSONS).flat();
  openBox('Sticker book', k.stickers.length ? `You have ${k.stickers.length} ${k.stickers.length === 1 ? 'sticker' : 'stickers'}!` : 'Find stickers in wiggly bags!', `<p>${k.stickers.length} of ${all.length}</p><div class="grid">${all.map((l) => `<div class="${k.stickers.includes(l.id) ? '' : 'off'}"><canvas width="28" height="28"></canvas>${k.stickers.includes(l.id) ? '' : '?'}</div>`).join('')}</div>`, () => {
    [...$('boxbody').querySelectorAll('.grid > div')].forEach((d, i) => { const c = d.firstChild, g = c.getContext('2d'); c.style.width = c.style.height = '56px'; g.imageSmoothingEnabled = false; if (k.stickers.includes(all[i].id)) pix(g, keep('st' + stickerOf(all[i].id), () => stickerArt(stickerOf(all[i].id))), 14, 14); });
  });
}
function openTrophies() {
  const k = kid(), got = trophies(), m = kidMarbles();
  openBox('Trophy shelf', (got.length ? `You have ${got.length} ${got.length === 1 ? 'trophy' : 'trophies'}!` : 'Finish a room to win a trophy!') + `|The Counting Jar has ${m} ${m === 1 ? 'marble' : 'marbles'}.`,
    `<div class="grid">${OPEN_NOW.map((r) => `<div class="${got.includes(r) ? '' : 'off'}"><canvas width="34" height="34"></canvas>${esc(TROPHY[r])}</div>`).join('')}<div class="${k.star ? '' : 'off'}"><canvas width="34" height="34"></canvas>Star of the Week</div></div><p>Counting Jar: ${m} of 100 marbles</p><p>Gold stars: ${Object.values(k.done).reduce((a, b) => a + b, 0)}</p>`, () => {
      [...$('boxbody').querySelectorAll('.grid > div')].forEach((d, i) => { const c = d.firstChild, g = c.getContext('2d'); c.style.width = c.style.height = '60px'; g.imageSmoothingEnabled = false; const r = OPEN_NOW[i]; pix(g, r ? keep('cup' + r, () => trophyArt(r)) : keep('twinkle' + false, () => starArt(false)), 17, r ? 17 : 30); if (r ? !got.includes(r) : !k.star) shadow(g); });
    });
}
function shadow(g) { const { width: w, height: h } = g.canvas; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b0a08c'; g.fillRect(0, 0, w, h); g.restore(); }
// when the grown-ups' play-time limit is up, the bell rings
function tidyUp() {
  hush(); hideCard(); L = null; mode = 'tidy'; sheetsOff(); show('hud', false); tone(1568, 0, .5, .14, 'sine'); tone(1568, .45, .9, .14, 'sine');
  openBox('Tidy-up time!', 'Ding, ding! Tidy-up time.|See you next time!', '<p>Play time is over for today. A grown-up can change this in the grown-ups corner.</p>'); mode = 'tidy';
}
