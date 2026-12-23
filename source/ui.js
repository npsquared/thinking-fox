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

function letGo() { keys.left = keys.right = keys.up = keys.down = false; stick.x = stick.y = 0; thumb = null; drawStick(); }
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

// Touch: a thumb stick wherever the left thumb lands, and one big paw button on the right.
let touchy = matchMedia('(pointer: coarse)').matches, thumb = null;
function drawStick() { $('nub').style.transform = `translate(${stick.x * 32}px, ${stick.y * 32}px)`; $('padL').classList.toggle('on', !!thumb); if (!thumb) $('padL').style.transform = ''; }
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' || mode !== 'play' || e.target.closest('button')) return;
  if (!touchy) { touchy = true; $('pads').hidden = false; }
  e.preventDefault(); wake();
  if (e.clientX > W * .6) { paw(); $('padR').classList.add('on'); setTimeout(() => $('padR').classList.remove('on'), 140); return; }
  if (thumb) return;
  $('padL').style.transform = '';
  const r = $('padL').getBoundingClientRect(), cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;
  thumb = { id: e.pointerId, x: cx0, y: cy0 };
  if (Math.hypot(e.clientX - cx0, e.clientY - cy0) > r.width * .75) { thumb.x = e.clientX; thumb.y = e.clientY; $('padL').style.transform = `translate(${e.clientX - cx0}px, ${e.clientY - cy0}px)`; }
  steer(e);
}, { passive: false });
function steer(e) {
  if (!thumb || e.pointerId !== thumb.id) return;
  let x = (e.clientX - thumb.x) / 42, y = (e.clientY - thumb.y) / 42; const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; } if (d < .22) x = y = 0;
  stick.x = x; stick.y = y; drawStick();
}
addEventListener('pointermove', steer);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (thumb && e.pointerId === thumb.id) { thumb = null; stick.x = stick.y = 0; drawStick(); } if (e.pointerType !== 'mouse') wake(); });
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
