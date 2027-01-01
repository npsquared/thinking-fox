// ---------- names: every child gets a made-up name like "Sunny Bunny 7", picked by picture, read aloud, never typed ----------
// Hand-checked word lists. A name is a word, an animal and a number to 20, so no real name is ever needed.
// Each word has a sticker picture and each animal is the child's badge, so a child who can't read yet knows their name by its pictures.
// source/school/lines.py reads these two lists to record every pair, so keep them in this shape.
const NAME_WORDS = { sunny: ['Sunny', 'sun'], starry: ['Starry', 'star'], rainbow: ['Rainbow', 'rainbow'], maple: ['Maple', 'leaf'], cupcake: ['Cupcake', 'cupcake'], zoomy: ['Zoomy', 'rocket'], sleepy: ['Sleepy', 'moon'], cuddly: ['Cuddly', 'heart'], floaty: ['Floaty', 'balloon'], clever: ['Clever', 'pencil'] };
const NAME_ANIMALS = { fox: 'Fox', turtle: 'Turtle', piglet: 'Piglet', chick: 'Chick', bear: 'Bear', bunny: 'Bunny' };
const NAME_SKIP = ['cupcake piglet']; // a pair that could be used to tease
const nameWords = (u) => `${NAME_WORDS[u.a][0]} ${NAME_ANIMALS[u.b]}`;
const nameOf = (k) => k.user ? `${nameWords(k.user)} ${k.user.n}` : 'New player';
const nameSaid = (k) => `${nameWords(k.user)}|${k.user.n}`; // the pair is one recording, the number is its own
const nameOk = (u) => u && NAME_WORDS[u.a] && NAME_ANIMALS[u.b] && u.n >= 1 && u.n <= 20 && !NAME_SKIP.includes(u.a + ' ' + u.b);
for (const k of save.kids) if (k.user && !nameOk(k.user)) k.user = null;
function freshNames(n, who) { // n names that no other child on this device has, with different words and animals
  const taken = new Set(save.kids.filter((c) => c !== who && c.user).map((c) => c.user.a + ' ' + c.user.b)), out = [];
  const pool = shuffle(Object.keys(NAME_WORDS).flatMap((a) => Object.keys(NAME_ANIMALS).map((b) => ({ a, b })))).filter((u) => !taken.has(u.a + ' ' + u.b) && !NAME_SKIP.includes(u.a + ' ' + u.b));
  if (!who.user) pool.sort((p, q) => (q.b === who.badge) - (p.b === who.badge)); // a child who had a badge before is offered that animal first
  for (const u of pool) if (out.length < n && !out.some((o) => o.a === u.a || o.b === u.b)) out.push({ ...u, n: rnd(1, 20) });
  for (const u of pool) if (out.length < n && !out.some((o) => o.a === u.a && o.b === u.b)) out.push({ ...u, n: rnd(1, 20) });
  return out;
}
// the picture of a name: its sticker, then the animal's face
function nameArt(g, u, badge) {
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  if (!u) { pix(g, badgeCanvas(badge || 'fox'), 30, 17); return; }
  const st = NAME_WORDS[u.a][1]; pix(g, keep('st' + st, () => stickerArt(st)), 15, 17); pix(g, badgeCanvas(u.b), 44, 17);
}
const nameCanvas = (c, u, badge) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; nameArt(g, u, badge); };
const nameLabel = (u) => u ? `<span>${esc(nameWords(u))}</span><b>${u.n}</b>` : '<span>New player</span>';

// ---------- the name picker: three names with pictures, tap one to hear it, then "That's me!" ----------
let naming = null; // { who, offer, pick, then, back }
function pickName(then, back) {
  const who = kid(); hush(); hideCard(); letGo(); sheetsOff(); show('hud', false); mode = 'names';
  naming = { who, offer: freshNames(3, who), pick: -1, then, back };
  $('namestitle').textContent = 'Pick your name!'; show('namesback', !!back); show('namebuttons'); drawNames();
  $('names').dataset.words = 'Pick a name you like!|Tap a picture to hear it.'; show('names'); say($('names').dataset.words);
}
function drawNames() {
  const box = $('namelist');
  box.innerHTML = naming.offer.map((u, i) => `<button data-i="${i}" class="${i === naming.pick ? 'on' : ''}" aria-pressed="${i === naming.pick}" aria-label="${esc(nameWords(u))} ${u.n}"><canvas width="60" height="34"></canvas>${nameLabel(u)}</button>`).join('');
  for (const b of box.children) { const u = naming.offer[+b.dataset.i]; nameCanvas(b.firstChild, u);
    b.addEventListener('click', () => { wake(); b.blur(); naming.pick = +b.dataset.i; sfx.tick(); drawNames(); say(`${nameWords(u)}|${u.n}`); }); }
  $('thatsme').classList.toggle('off', naming.pick < 0);
}
function newNames() { naming.offer = freshNames(3, naming.who); naming.pick = -1; drawNames(); sfx.tick(); say('Here are new names!'); }
function nameChosen() {
  if (naming.pick < 0) { sfx.bonk(); say('Tap a name first!'); return; }
  const k = naming.who, u = naming.offer[naming.pick]; k.user = u; k.badge = u.b; store(); sfx.flag(); show('names', false);
  const then = naming.then; naming = null; then(); say(`What a great name!|${nameWords(u)}|${u.n}`);
}
function namesBack() {
  if (naming) { const then = naming.back; naming = null; show('names', false); return then(); }
  show('names', false); goTitle();
}

// ---------- who's playing? one card per child on this device, and a card for a new player ----------
function whoPlays(back) {
  hush(); hideCard(); letGo(); sheetsOff(); show('hud', false); mode = 'names'; naming = null;
  $('namestitle').textContent = "Who's playing?"; show('namesback', !!back); show('namebuttons', false);
  const box = $('namelist'), more = save.kids.length < 4;
  box.innerHTML = save.kids.map((k) => `<button data-k="${k.id}" class="${k.id === save.kid ? 'on' : ''}" aria-label="${esc(nameOf(k))}"><canvas width="60" height="34"></canvas>${nameLabel(k.user)}</button>`).join('')
    + (more ? `<button data-k="new" class="add" aria-label="New player"><b>+</b><span>New player</span></button>` : '');
  for (const b of box.children) {
    const k = save.kids.find((c) => c.id === +b.dataset.k); if (k) nameCanvas(b.firstChild, k.user, k.badge);
    b.addEventListener('click', () => { wake(); b.blur(); sfx.tick();
      if (!k) { const c = newKid(save.next++); save.kids.push(c); const was = save.kid; save.kid = c.id; store(); say('New player!');
        return pickName(goTitle, () => { save.kids = save.kids.filter((q) => q !== c); save.kid = was; store(); whoPlays(back); }); }
      save.kid = k.id; store(); if (!k.user) return pickName(goTitle, () => whoPlays(back));
      goTitle(); say('Hi there!|' + nameSaid(k)); });
  }
  $('names').dataset.words = "Who's playing?|Tap your picture."; show('names'); say($('names').dataset.words);
}
// the card on the title: the child playing now; tap it to change who is playing, or the pencil for a new name
function meCard() {
  const k = kid(); $('mename').innerHTML = nameLabel(k.user); nameCanvas($('mepic'), k.user, k.badge); show('rename', !!k.user);
  $('mecard').setAttribute('aria-label', (k.user ? nameOf(k) : 'New player') + '. Tap to change who is playing.');
}
// on opening the game: siblings pick who they are; a child with no name yet picks one first
function firstScreen() {
  goTitle();
  if (save.kids.length > 1) whoPlays(false); else if (!kid().user) pickName(goTitle, false);
}
