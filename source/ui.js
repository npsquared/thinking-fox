// ---------- buttons, keys and touch ----------
function goHome() {
  loadLevel(0); L = buildLevel(); active = null; bits = []; hideCard(); mode = 'title'; lastHere = 'A'; placeFox(M.start); P.hurt = 0; cam.snap = true; hush();
  for (const id of ['done', 'paused', 'hud', 'pads', 'prize', 'trail']) $(id).hidden = true;
  $('title').hidden = false;
}
const tellOnce = () => { save.told = true; openTrail(); };
function pause(on) {
  if (on && mode === 'play') { mode = 'paused'; $('paused').hidden = false; letGo(); hush(); store(); }
  else if (!on && mode === 'paused') { mode = 'play'; $('paused').hidden = true; }
}
const tap = (id, fn) => $(id).addEventListener('click', () => { wake(); $(id).blur(); fn(); });
tap('play', () => { if (save.told) openTrail(); else openTale(TALE, tellOnce); }); tap('tell', () => openTale(storySoFar(), tellOnce)); tap('onward', () => turnPage(page + 1)); tap('skip', closeTale); tap('retell', () => say(tale[page].text)); tap('again', () => startLevel()); tap('restart', () => startLevel()); tap('next', openTrail);
tap('home', openTrail); tap('back', goHome); tap('resume', () => pause(false)); tap('pause', () => pause(true));
tap('hats', () => openShop('title')); tap('hats2', () => openShop('done')); tap('hats4', () => openShop('paused')); tap('hats3', () => { shutTip(); openShop('trail'); });
tap('shut', () => { $('wardrobe').hidden = true; $(shopFrom).hidden = false; $('purse3').textContent = save.coins; });
tap('speak', readAloud);
for (const b of document.querySelectorAll('[data-say]')) b.addEventListener('click', () => { b.blur(); say($(b.dataset.say).dataset.words); });
function setMute(v) {
  save.mute = v; store(); if (master) master.gain.value = v ? 0 : 1; if (v) hush();
  $('mute').innerHTML = icon(v ? 'mute' : 'note');
}
tap('mute', () => setMute(!save.mute)); setMute(save.mute);

function letGo() { keys.left = keys.right = keys.up = keys.down = false; stopGuide(); }
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'paw', Enter: 'paw', KeyE: 'paw' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('wardrobe').hidden) { if (e.code === 'Escape') $('shut').click(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(true); else if (mode === 'paused') pause(false); return; }
  if (e.code === 'KeyM') return setMute(!save.mute);
  const k = KEYS[e.code], onButton = document.activeElement !== document.body;
  if (mode !== 'play') { if (!onButton && k === 'paw' && !e.repeat) { if (mode === 'title' && !$('title').hidden) { e.preventDefault(); $('play').click(); } else if (mode === 'story') { e.preventDefault(); turnPage(page + 1); } else if (mode === 'trail' && !$('trail').hidden) { e.preventDefault(); wake(); pressStop(here()); } } return; }
  if (e.code === 'KeyR') return readAloud();
  if (!k || k === 'paw' && onButton) return;
  e.preventDefault(); wake();
  if (k === 'paw') { if (!e.repeat) paw(); } else keys[k] = true;
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k && k !== 'paw') keys[k] = false; });

// Touch: a finger guides Fip, and one big paw button on the right does what the bubble shows.
let touchy = matchMedia('(pointer: coarse)').matches;
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' || mode !== 'play' || e.target.closest('button, #card')) return;
  if (!touchy) { touchy = true; $('pads').hidden = false; }
  e.preventDefault(); wake();
  const r = $('padR').getBoundingClientRect(), pad = 10;
  if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad) { paw(); $('padR').classList.add('on'); setTimeout(() => $('padR').classList.remove('on'), 140); return; }
  fingerDown(e.pointerId, e.clientX, e.clientY); // the newest finger leads, so a resting hand does no harm
}, { passive: false });
addEventListener('pointermove', (e) => { if (finger && e.pointerId === finger.id) fingerMove(e.clientX, e.clientY); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (finger && e.pointerId === finger.id) fingerUp(t === 'pointercancel'); if (e.pointerType !== 'mouse') wake(); });
document.addEventListener('touchmove', (e) => { if (!e.target.closest('.over')) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', (e) => e.preventDefault());
const away = () => { letGo(); hush(); pause(true); if (ac && document.hidden) ac.suspend().catch(() => {}); };
addEventListener('blur', away);
document.addEventListener('visibilitychange', () => document.hidden && away());
addEventListener('resize', () => { resize(); drawLogo(); drawPals(); if (mode === 'trail') layTrail(); });
cam.snap = true;
resize(); drawLogo(); drawHearts(); drawPals();
requestAnimationFrame(loop);
})();
