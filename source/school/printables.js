// ---------- printables: a worksheet and a certificate for each room, made on this device and printed from the parents' corner ----------
// Nothing leaves the browser: the page is drawn here and handed to the browser's own print window.
const sheet = document.createElement('section'); sheet.id = 'printout'; sheet.hidden = true;
sheet.innerHTML = '<div class="ptools"><button class="big sm" id="printgo">Print</button><button class="big sm" id="printnew">New numbers</button><button class="big sm" id="printback">Back</button><p class="small" id="printtip"></p></div><div class="page" id="printpage"></div>';
document.body.appendChild(sheet);
let printing = '';
const picture = (c, k = 3, alt = '') => `<img src="${c.toDataURL()}" width="${c.width * k}" height="${c.height * k}" alt="${alt}">`;
const topFor = () => ({ K: 10, 1: 15, 2: 20 })[kid().grade] || 10;
const kidName = () => kid().name || 'Player ' + kid().id;
function towerPic(n) { // a tower of cubes, in two columns past 10
  const cols = n > 10 ? 2 : 1, c = document.createElement('canvas'); c.width = cols * 14; c.height = 9 * Math.min(n, 10) + 4; const g = c.getContext('2d');
  for (let i = 0; i < n; i++) { const col = i >= 10 ? 1 : 0, j = i % 10; g.drawImage(keep('pcube' + (i % 4), () => cubeArt(i % 4)), col * 14 + 1, c.height - 12 - j * 9); }
  return c;
}
function framePic(k) { // a ten frame with k counters
  const s = new Art(62, 26); s.part(s.rr(0, 0, 61, 25, 1), '#ffffff', null, null, INK);
  for (let i = 0; i < 10; i++) { const x = 1 + (i % 5) * 12, y = 1 + Math.floor(i / 5) * 12; s.part(s.rect(x, y, x + 11, y + 11), '#ffffff', null, null, '#8b98a8'); if (i < k) s.part(s.ell(x + 2, y + 2, x + 9, y + 9), ...CUBE[1], INK); }
  return s.done(31, 25);
}
const snackPic = (k) => keep('sn' + k, SNACK[k]);
const rodStrip = (n, fillIt = true) => `<span class="prod" style="--w:${n};${fillIt ? `background:${ROD_INK[n][0]}` : ''}">${Array.from({ length: n }, (_, i) => `<i>${i === n - 1 ? n : ''}</i>`).join('')}</span>`;
const numberLine = (to) => `<div class="pline" style="--n:${to + 1}">${Array.from({ length: to + 1 }, (_, i) => `<span>${i}</span>`).join('')}</div>`;
const answerBox = '<span class="pbox"></span>';

const SHEETS = {
  corner: () => {
    const top = topFor(), ns = shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, 6), ks = [rnd(2, 8), rnd(2, 8), rnd(2, 8)];
    return `<h1>Block Corner: count the cubes</h1><p>Count the cubes in each tower. Write the number in the box.</p>
      <div class="pgrid">${ns.map((n) => `<div>${picture(towerPic(n), 4, n + ' cubes')}${answerBox}</div>`).join('')}</div>
      <h2>Fill the frame</h2><p>How many more make 10?</p>
      <div class="pgrid three">${ks.map((k) => `<div>${picture(framePic(k), 3, k + ' counters')}<p class="sum">${k} + ${answerBox} = 10</p></div>`).join('')}</div>`;
  },
  class: () => {
    const top = Math.min(topFor(), 20), sums = Array.from({ length: 4 }, () => { const c = rnd(3, top), a = rnd(Math.max(1, c - 10), Math.min(10, c - 1)); return [a, c - a]; });
    return `<h1>Classroom: join the rods</h1><p>Each rod is as long as its number. Where do the two rods end? Write the answer.</p>
      ${sums.map(([a, b]) => `<div class="prow"><div class="prods" style="--n:${top + 1}">${rodStrip(a)}${rodStrip(b)}</div>${numberLine(top)}<p class="sum">${a} + ${b} = ${answerBox}</p></div>`).join('')}
      <h2>Make your own rods</h2><p>Colour each rod, then cut them out. Can you find two rods that, laid end to end, are as long as the 10 rod?</p>
      <div class="pcut">${Array.from({ length: 10 }, (_, i) => rodStrip(i + 1, false)).join('')}</div>`;
  },
  lunch: () => {
    const top = topFor(), qs = Array.from({ length: 4 }, () => { const m = rnd(4, Math.min(top, 12)), k = rnd(1, Math.min(5, m - 1)); return [m, k, pick(['grape', 'cracker', 'orange'])]; }), m2 = rnd(8, top), k2 = rnd(2, Math.min(6, m2));
    return `<h1>Snack Time: cross out and count</h1><p>Cross out the snacks that were eaten. How many are left?</p>
      ${qs.map(([m, k, s]) => `<div class="prow"><div class="psnacks">${Array.from({ length: m }, () => picture(snackPic(s), 2, s)).join('')}</div><p>There were ${m}. ${k} ${k === 1 ? 'was' : 'were'} eaten.</p><p class="sum">${m} \u2212 ${k} = ${answerBox}</p></div>`).join('')}
      <h2>Hop back</h2><p>Start on ${m2}. Hop back ${k2}. Where do you land? ${answerBox}</p>${numberLine(Math.max(top, m2))}`;
  },
};
function certificate(r) {
  const k = kid(), stars = LESSONS[r].reduce((s, l) => s + (k.done[l.id] || 0), 0), date = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  return `<div class="cert"><p class="school">Maple Hollow School</p><h1>Certificate</h1><p>This is to say that</p><h2>${esc(kidName())}</h2>
    <p>fixed ${esc(ROOM_NAMES[r])} and won the</p><h3>${esc(TROPHY[r])} trophy!</h3>${picture(keep('cup' + r, () => trophyArt(r)), 6, 'trophy')}
    <p>${'\u2605'.repeat(stars)} ${stars} of ${LESSONS[r].length * 3} gold stars</p><div class="sign"><span>Miss Toulouse, teacher</span><span>${date}</span></div></div>`;
}
function openPrint(what) {
  printing = what; const [kind, r] = what.split(':');
  $('printpage').innerHTML = kind === 'cert' ? certificate(r) : SHEETS[r]() + `<p class="pfoot">${esc(kidName())} · Thinking Fox, Maple Hollow School</p>`;
  $('printnew').hidden = kind === 'cert'; $('printtip').textContent = kind === 'cert' ? '' : 'Numbers fit your child\'s grade. "New numbers" makes a fresh sheet.';
  sheet.hidden = false; sheet.scrollTop = 0; document.body.classList.add('printing');
}
const onTap = (id, fn) => $(id).addEventListener('click', fn);
onTap('printgo', () => { try { window.print(); } catch { $('printtip').textContent = 'This browser cannot print from here. Open the game in its own tab to print.'; } });
onTap('printnew', () => openPrint(printing));
onTap('printback', () => { sheet.hidden = true; printing = ''; document.body.classList.remove('printing'); });
// the parents' corner lists them
const printButtons = () => OPEN_NOW.map((r) => {
  const name = ROOM_NAMES[r].replace(/^the /, ''), won = roomDone(r);
  return `<div class="opts"><button class="pb" data-act="print" data-v="sheet:${r}">${name} worksheet</button><button class="pb" data-act="print" data-v="cert:${r}" ${won ? '' : 'disabled'}>${name} certificate${won ? '' : ' (finish the room first)'}</button></div>`;
}).join('');
