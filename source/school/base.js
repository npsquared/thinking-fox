// ---------- Maple Hollow School: screen, clock and the children who play on this device ----------
let W = 0, H = 0, S = 1, dpr = 1, clock = 0, mode = 'title';
let touchy = matchMedia('(pointer: coarse)').matches;
function resize() { dpr = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; S = Math.min(H / 640, W / 660); }
// One art pixel covers a whole number of screen pixels, so every pixel is a perfect square.
const crisp = (v) => Math.max(1, Math.round(v * dpr - .15)) / dpr;
function fit(el, w, h, p) { // a canvas of w by h art pixels, each p wide on the page
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } const a = w * p + 'px', b = h * p + 'px'; if (el.style.width !== a || el.style.height !== b) { el.style.width = a; el.style.height = b; }
  const g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; return g;
}
const rem = () => parseFloat(getComputedStyle(document.body).fontSize);
const poke = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Each child on this device has a profile, with a made-up name (user, see names.js); name is only a grown-ups' note. Everything stays in this browser, under the old key, so nobody loses what they had.
const BADGES = ['fox', 'turtle', 'piglet', 'chick', 'bear', 'bunny'];
const GRADES = ['K', '1', '2'];
function newKid(id, from = {}) {
  return { id, name: '', user: null, badge: BADGES[(id - 1) % BADGES.length], grade: 'K', coins: from.coins || 0, owned: [...(from.owned || [])], hat: from.hat || '', outfit: from.outfit || '', done: {}, stickers: [], skill: {}, seen: {}, stats: {}, today: { d: '', s: 0 }, open: false };
}
if (!Array.isArray(save.kids) || !save.kids.length) { save.kids = [newKid(1, save)]; save.kid = 1; } // the jungle player's berries and hats come along
save.limit ??= 0; save.sound ??= { music: true, voice: true, sfx: true }; save.sound.room ??= true; save.next ??= save.kids.reduce((n, k) => Math.max(n, k.id), 0) + 1;
const kid = () => save.kids.find((k) => k.id === save.kid) || save.kids[0];
for (const k of save.kids) for (const [f, v] of Object.entries(newKid(k.id))) k[f] ??= v; // profiles saved by an older version get the new fields
store();

GAP = [.12, .02]; // the school's recordings keep their own soft breath at the end
// The storyteller is Bella. Only the game's owner switches it, with a secret address such as ?storyteller=sarah, remembered on this device.
// The other storytellers are separate files next to the game, fetched only when chosen; if one cannot load, Bella keeps telling.
const TELLERS = ['bella', 'mix', 'sarah'];
{ const ask = new URLSearchParams(location.search).get('storyteller');
  if (TELLERS.includes(ask)) { save.teller = ask; store(); history.replaceState(null, '', location.pathname + location.hash); }
  if (TELLERS.includes(save.teller) && save.teller !== 'bella')
    fetch(`voices/${save.teller}.json`).then((r) => r.ok ? r.json() : null).then((v) => { if (v) { Object.assign(CLIPS, v); ready.clear(); } }).catch(() => { /* Bella keeps telling */ });
}
// The grown-ups can turn the music, the voice and the sound effects off one by one.
{ const say0 = say, tone0 = tone, music0 = music;
  say = (text) => { if (!save.sound.voice) { hush(); return Promise.resolve(); } return say0(text); };
  tone = (...a) => { if (save.sound.sfx) tone0(...a); };
  music = () => { if (save.sound.music) music0(); else tuneAt = 0; };
}
const today = () => new Date().toLocaleDateString('en-CA');
function playedToday() { const k = kid(); if (k.today.d !== today()) k.today = { d: today(), s: 0 }; return k.today.s; }
const outOfTime = () => save.limit > 0 && playedToday() >= save.limit * 60;
