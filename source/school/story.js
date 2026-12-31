// ---------- the story: the 100th Day Mystery ----------
// Every text line is recorded; | splits a line into the parts the storyteller says.
const PROLOGUE = [
  { at: 'gate', text: "It's the first day at Maple Hollow School!|Fip the fox is a little nervous.|Squeak, squeak, go Fip's snow boots." },
  { at: 'shoes', text: 'Oops! Fip forgot indoor shoes.|Tilly the turtle has a spare pair.|Thank you, Tilly!' },
  { at: 'class', text: 'Meet the class!|Percy the piglet, Dot the chick and Ellie the elephant.|And a new kid: Mags the magpie, with a very shiny pin.' },
  { at: 'teacher', text: 'This is Ms. Marigold, the kind giraffe teacher.|Mistakes help our brains grow, she says.' },
  { at: 'jar', text: 'Look at the Counting Jar!|One marble for every school day.|When it holds 100, we will have a big party!' },
  { at: 'night', text: 'That night, the school is quiet.|But something in the jar softly glows...' },
];
const CHAPTER = {
  corner: {
    start: [
      { at: 'toppled', text: 'Oh no! In the morning, the block towers are all knocked down.|And there is one marble fewer in the jar!' },
      { at: 'help', text: 'Ms. Marigold needs help.|Can you build the towers again?|Count the cubes, then ring the bell!' },
    ],
    end: [
      { at: 'prints', text: 'All the towers stand tall again!|But look: tiny glittery footprints, shaped like stars.' },
      { at: 'blame', text: "Percy shouts: It's Mags! She loves shiny things!|Mags flies off, very upset." },
    ],
  },
  lunch: {
    start: [
      { at: 'lunch', text: 'At Snack Time, Hazel the hedgehog is in a flap.|The snack cups are all wrong!|And only the round snacks keep going missing.' },
      { at: 'help2', text: 'Can you fix the snacks?|Percy and Ellie are happy to eat the extras!' },
    ],
    end: [
      { at: 'alibi', text: 'Wait! Mags was helping Ms. Marigold at the School Store all morning.|So Mags did not take the marbles.' },
      { at: 'sorry', text: 'Percy says sorry, and Mags shares a secret:|a box of shiny things for a party garland!|Now Mags is on the team.' },
      { at: 'trail', text: 'And look! A trail of glitter leads to the gym...|What will we find there?|Coming soon!' },
    ],
  },
};
let tale = null, page = 0, pageAt = 0, afterTale = null;
function openTale(pages, then) {
  mode = 'story'; tale = pages; afterTale = then; hush(); hideCard();
  for (const id of ['title', 'done', 'hud', 'lessons', 'box']) $(id).hidden = true;
  $('story').hidden = false; turnPage(0);
}
function turnPage(n) {
  if (n >= tale.length) return closeTale();
  page = n; pageAt = clock; const p = tale[n];
  $('told').textContent = p.text.replace(/\|/g, ' '); $('onward').textContent = n < tale.length - 1 ? 'Next' : "Let's go!";
  $('dots').innerHTML = tale.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join(''); say(p.text);
}
function closeTale() { hush(); $('story').hidden = true; const then = afterTale; tale = null; afterTale = null; then && then(); }

// The pictures use a stage 620 wide and 400 high with 0, 0 in the middle.
let stage = .3;
function paintTale(dt) {
  clock += dt; const box = $('frame'), w = box.clientWidth, h = box.clientHeight, t = clock - pageAt; if (!w || !tale) return;
  const z = Math.min(w / 620, h / 400), p = crisp(z / .3), cw = Math.ceil(w / p), ch = Math.ceil(h / p), g = fit($('scene'), cw, ch, p); stage = z / p;
  g.setTransform(stage, 0, 0, stage, Math.round(cw / 2), Math.round(ch * .52)); SCENES[tale[page].at](g, t, w / z / 2 + 5, h / z / 2 + 30);
}
const hop = (t, i) => calm ? 0 : -Math.abs(Math.sin(t * 4 + i)) * 9;
const pal = (g, k, x, y, face = 1, lift = 0) => { palShade(g, k, x, y); g.save(); g.translate(x, y + lift); g.scale(face, 1); paintPal(g, k, 0); g.restore(); };
const fip = (g, x, y, o = {}) => { shade(g, x, y, 24, 4); g.save(); g.translate(x, y); paintFox(g, { dir: 'front', face: 1, run: 0, t: clock, hat: kid().hat, outfit: kid().outfit, ...o }); g.restore(); };
const tag = (g, text, x, y) => pix(g, words(text, '#ffffff', INK), x, y);
function wallFloor(g, X, Y, o = {}) { // a classroom wall and floor, with a window
  const dark = o.dark, top = o.top ?? -40;
  g.fillStyle = dark ? '#3a3a6a' : WALL; g.fillRect(-X, -Y, X * 2, Y + top); g.fillStyle = dark ? '#2a4a5a' : WAINS[0]; g.fillRect(-X, top - 40, X * 2, 34); g.fillStyle = '#8a5a2a'; g.fillRect(-X, top - 6, X * 2, 8);
  g.fillStyle = dark ? '#5a4a3a' : o.checker ? '#ffffff' : '#e9b97a'; g.fillRect(-X, top, X * 2, Y * 2);
  if (o.checker) { g.fillStyle = '#c9efff'; for (let y = top; y < Y; y += 50) for (let x = -X - 50; x < X; x += 50) if (((x + 1000) / 50 + (y - top) / 50 | 0) % 2) g.fillRect(x, y, 50, 50); }
  else { g.fillStyle = dark ? '#4a3a2a' : '#c98f4a'; for (let y = top + 24; y < Y; y += 26) g.fillRect(-X, y, X * 2, 3); }
  if (!o.nowin) pix(g, keep('win', windowArt), o.winx ?? 150, top - 60);
  if (dark) { g.fillStyle = '#10103080'; g.fillRect(-X, -Y, X * 2, Y * 2); }
}
const door = (g, k, x, y, open, glow) => { pix(g, keep(['door', k, open, glow].join(), () => doorArt(k, open, glow)), x, y); pix(g, words(ROOM_SIGNS[k][0], INK, null, 1), x, y - 186 * .4 / stage); };
const SCENES = {
  gate(g, t, X, Y) { wallFloor(g, X, Y); door(g, 'class', -170, -10, true, false); fip(g, 10 + (calm ? 0 : Math.sin(t * 6) * 4), 130); tag(g, 'Fip', 10, 152); paintBin(g, 200, 140); },
  shoes(g, t, X, Y) { wallFloor(g, X, Y); fip(g, -60, 140, { joy: true }); pal(g, 'turtle', 90, 140, -1, hop(t, 1), 1.3); tag(g, 'Tilly', 90, 160); },
  class(g, t, X, Y) {
    wallFloor(g, X, Y, { winx: -200 }); paintElephant(g, 250, 120, { flip: false, solved: true }); tag(g, 'Ellie', 250, 142);
    fip(g, -260, 150); pal(g, 'piglet', -130, 150, 1, hop(t, 0)); tag(g, 'Percy', -130, 170); pal(g, 'chick', -20, 154, 1, hop(t, 1)); tag(g, 'Dot', -20, 40);
    paintMagpie(g, 100, 150, -1); tag(g, 'Mags', 100, 170);
  },
  teacher(g, t, X, Y) { wallFloor(g, X, Y); paintGiraffe(g, 40, 150, { wave: Math.floor(t * 2) % 2 === 0 }); tag(g, 'Ms. Marigold', 40, 172); fip(g, -150, 160, { joy: true }); },
  jar(g, t, X, Y) { wallFloor(g, X, Y); paintDesk(g, 60, 150, 140); g.save(); g.translate(60, 40); g.scale(1, 1); paintJar(g, 0, 0, 3); g.restore(); paintGiraffe(g, -120, 150, { wave: true }); fip(g, 200, 160); },
  night(g, t, X, Y) { wallFloor(g, X, Y, { dark: true }); paintDesk(g, 0, 150, 140); paintJar(g, 0, 40, 3, true); const k = calm ? .5 : (Math.sin(t * 3) + 1) / 2; const q = Math.round(k * 4) / 4; shade(g, 0, 10, Math.round(40 + q * 20), Math.round(34 + q * 14), '#ffe26a' + Math.round(40 + q * 60).toString(16)); },
  toppled(g, t, X, Y) { wallFloor(g, X, Y); paintToppled(g, { x: -120, y: 130 }, 3); paintToppled(g, { x: 140, y: 150 }, 5); fip(g, 0, 160); pix(g, words('!', '#ffc928', INK, 2), 0, -60); },
  help(g, t, X, Y) { wallFloor(g, X, Y); paintGiraffe(g, -200, 150); paintBase(g, 40, 150); paintTower(g, 40, 140, Math.min(6, Math.floor(t * 2) + 1)); paintBin(g, -60, 160); paintBell(g, 150, 160, Math.floor(t * 2) % 2); fip(g, 220, 170, { joy: true }); },
  prints(g, t, X, Y) { wallFloor(g, X, Y); paintTower(g, -220, 140, 7); paintTower(g, -170, 140, 9); paintPrints(g, -40, 150, 6); fip(g, 210, 160); },
  blame(g, t, X, Y) { wallFloor(g, X, Y); pal(g, 'piglet', -90, 150, 1, hop(t, 0), 1.3); paintMagpie(g, 140 + (calm ? 0 : Math.min(80, t * 30)), 120 - (calm ? 0 : Math.min(60, t * 20)), 1); fip(g, -230, 160); pix(g, words('!', '#ef5a4a', INK, 2), -90, 40); },
  lunch(g, t, X, Y) { wallFloor(g, X, Y, { checker: true, winx: 200 }); pix(g, keep('counter', counterArt), -40, 90); paintHedgehog(g, -150, 165); tag(g, 'Hazel', -150, 185); paintTray(g, 150, 160, 3, 'grape', 4); pix(g, words('?', '#ffc928', INK, 2), -150, 40); fip(g, 260, 170); },
  help2(g, t, X, Y) { wallFloor(g, X, Y, { checker: true }); pal(g, 'piglet', -160, 140, 1, hop(t, 0), 1.3); paintElephant(g, 130, 140, { flip: false, solved: true }); fip(g, -20, 170, { joy: true }); },
  alibi(g, t, X, Y) { wallFloor(g, X, Y); paintGiraffe(g, -140, 150); paintMagpie(g, -40, 120, 1); fip(g, 160, 160); },
  sorry(g, t, X, Y) { wallFloor(g, X, Y); pal(g, 'piglet', -60, 150, 1, 0, 1.3); paintMagpie(g, 40, 150, -1); for (let i = 0; i < 5; i++) pix(g, keep('print', () => { const s = new Art(9, 9); s.part(s.poly([4, 0], [5, 3], [8, 3], [6, 5], [7, 8], [4, 6], [1, 8], [2, 5], [0, 3], [3, 3]), '#ffe26a', '#ffffff', '#e0a01e'); return s.done(4, 8); }), -20 + i * 18, 60 + (calm ? 0 : Math.sin(t * 3 + i) * 6)); fip(g, 200, 160, { joy: true }); },
  trail(g, t, X, Y) { wallFloor(g, X, Y, { nowin: true }); door(g, 'gym', 180, 60, false, true); paintPrints(g, -160, 150, 7); fip(g, -250, 160); },
};
