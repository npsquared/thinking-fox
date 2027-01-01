// ---------- buttons, keys, touch and the loop ----------
const tap = (id, fn) => $(id).addEventListener('click', () => { wake(); $(id).blur(); fn(); });
tap('play', play); tap('mecard', () => whoPlays(true)); tap('rename', () => pickName(goTitle, goTitle)); tap('reroll', newNames); tap('thatsme', nameChosen); tap('namesback', namesBack); tap('tell', () => openTale(storySoFar(), goTitle));
tap('onward', () => turnPage(page + 1)); tap('skip', closeTale); tap('retell', () => say(tale[page].text));
tap('lessonsback', () => { show('lessons', false); goHall(doorSpot(listRoom)); });
tap('resume', () => pause(false)); tap('pause', () => pause(true)); tap('restart', () => startLesson(L.room, L.i)); tap('tohall', () => { const r = L.room; show('paused', false); goHall(doorSpot(r)); });
tap('next', doneNext); tap('again', () => startLesson(L.room, L.i)); tap('donehall', () => { const r = L.room; if (doneWhole && !kid().seen[r + 'End']) return doneNext(); goHall(doorSpot(r)); });
tap('shut', () => mode === 'tidy' ? goTitle() : shutBox());
tap('speak', readAloud); tap('grownups', openCheck); tap('checkno', backFromCheck); tap('pclose', backFromCheck);
$('pbody').addEventListener('click', parentsAct);
for (const b of document.querySelectorAll('[data-say]')) b.addEventListener('click', () => { wake(); b.blur(); say($(b.dataset.say).dataset.words); });
{ const h = $('holdme'), on = (e) => { e.preventDefault(); wake(); holding = 1; holdT = 0; }, off = () => { if (holding) { holding = 0; holdT = 0; h.style.setProperty('--k', 0); } };
  h.addEventListener('pointerdown', on); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) h.addEventListener(t, off);
  h.addEventListener('keydown', (e) => { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) on(e); }); h.addEventListener('keyup', off); }
function setMute(v) { save.mute = v; store(); if (master) master.gain.value = v ? 0 : 1; if (v) hush(); $('mute').innerHTML = icon(v ? 'mute' : 'note'); }
tap('mute', () => setMute(!save.mute)); setMute(save.mute);

function letGo() { keys.left = keys.right = keys.up = keys.down = false; finger = goal = route = null; }
// Space uses what is nearest to Fip: the thing she stands by, or the number-line tile under her feet.
function paw() {
  const tile = L && (inRoom === 'lunch' && L.p.kind !== 'eat' || inRoom === 'class' && rodsOnTop(L.p) && rodsReady(L.p)) ? tileAt(P.x, P.y) : -1;
  if (tile >= 0) return answer(tile);
  const t = things().filter((q) => q.k !== 'tile' && Math.hypot(q.spot.x - P.x, q.spot.y - P.y) < Math.max(140, Math.min(q.reach, 200))).sort((a, b) => Math.hypot(a.spot.x - P.x, a.spot.y - P.y) - Math.hypot(b.spot.x - P.x, b.spot.y - P.y))[0];
  if (t) use(t); else sfx.bonk();
}
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'paw', Enter: 'paw', KeyE: 'paw' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest && e.target.closest('input')) return;
  if (e.code === 'Escape') { if (mode === 'play') pause(true); else if (mode === 'paused' && $('check').hidden) pause(false); else if (mode === 'box') shutBox(); else if (!$('check').hidden || mode === 'parents') backFromCheck(); else if (mode === 'menu') $('lessonsback').click(); else if (mode === 'names' && !$('namesback').hidden) namesBack(); return; }
  if (e.code === 'KeyP') { if (mode === 'play') pause(true); else if (mode === 'paused') pause(false); return; }
  if (e.code === 'KeyM') return setMute(!save.mute);
  const k = KEYS[e.code], onButton = document.activeElement && document.activeElement !== document.body;
  if (mode !== 'play' && mode !== 'hall') { if (!onButton && k === 'paw' && !e.repeat) { e.preventDefault(); if (mode === 'title') play(); else if (mode === 'story') turnPage(page + 1); } return; }
  if (e.code === 'KeyR') return readAloud();
  if (!k || k === 'paw' && onButton) return;
  e.preventDefault(); wake();
  if (k === 'paw') { if (!e.repeat) paw(); } else keys[k] = true;
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k && k !== 'paw') keys[k] = false; });
// Touch or mouse: a finger guides Fip, a tap walks her there and uses what was tapped.
addEventListener('pointerdown', (e) => {
  if (mode !== 'play' && mode !== 'hall' || e.target !== cv) return;
  if (e.pointerType !== 'mouse') touchy = true; e.preventDefault(); wake();
  fingerDown(e.pointerId, e.clientX, e.clientY);
}, { passive: false });
addEventListener('pointermove', (e) => { if (finger && e.pointerId === finger.id) fingerMove(e.clientX, e.clientY); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (finger && e.pointerId === finger.id) fingerUp(t === 'pointercancel'); });
document.addEventListener('touchmove', (e) => { if (!e.target.closest('.over')) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', (e) => e.preventDefault());
const away = () => { letGo(); hush(); pause(true); store(); if (ac && document.hidden) ac.suspend().catch(() => {}); };
addEventListener('blur', away);
document.addEventListener('visibilitychange', () => document.hidden && away());
addEventListener('resize', () => { resize(); drawLogo(); if (mode === 'hall' || mode === 'play') showHud(); });

let last = 0, acc = 0, saved = 0;
let broke = 0;
function loop(now) { // a drawing slip is logged once and never stops the game
  try { step(now); } catch (e) { if (!broke++) console.error(e); } requestAnimationFrame(loop);
}
function step(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; cam.k = 1 - Math.exp(-dt * 6); holdTick(dt);
  if (mode === 'story') { paintTale(dt); music(); return; }
  if (mode !== 'paused' && mode !== 'parents' && mode !== 'check') { acc += dt; while (acc >= 1 / 120) { acc -= 1 / 120; tick(1 / 120); } }
  if ((saved += dt) > 10) { saved = 0; if (mode === 'play' || mode === 'hall') store(); }
  if (mode !== 'parents') frame(); music();
}
resize(); drawLogo(); drawHearts(); firstScreen();
requestAnimationFrame(loop);
})();
