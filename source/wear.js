// ---------- hats and outfits ----------
// Hats with a level are hidden there, in a bush on the named island. The rest can be bought with berries.
const WEAR = [
  { id: 'leaf', kind: 'hat', name: 'Leaf hat', level: 'learn', isle: 'C' }, { id: 'wool', kind: 'hat', name: 'Woolly hat', level: 'fill', isle: 'B' },
  { id: 'frog', kind: 'hat', name: 'Frog hat', level: 'share', isle: 'D' }, { id: 'spin', kind: 'hat', name: 'Propeller hat', level: 'three', isle: 'D' },
  { id: 'builder', kind: 'hat', name: 'Builder hat', level: 'beaver', isle: 'C' }, { id: 'wizard', kind: 'hat', name: 'Wizard hat', level: 'way', isle: 'G' },
  { id: 'unicorn', kind: 'hat', name: 'Unicorn hat', level: 'trip', isle: 'D' },
  { id: 'belt', kind: 'outfit', name: 'Tool belt', gift: 'beaver' }, // a present from Bucky for finishing his level
  { id: 'cap', kind: 'hat', name: 'Explorer hat', cost: 20 }, { id: 'scarf', kind: 'outfit', name: 'Scarf', cost: 30 },
  { id: 'party', kind: 'hat', name: 'Party hat', cost: 40 }, { id: 'flower', kind: 'hat', name: 'Flowers', cost: 60 },
  { id: 'cape', kind: 'outfit', name: 'Cape', cost: 80 }, { id: 'pirate', kind: 'hat', name: 'Pirate hat', cost: 100 },
  { id: 'vest', kind: 'outfit', name: 'Star shirt', cost: 120 }, { id: 'crown', kind: 'hat', name: 'Crown', cost: 200 },
];
const LOST = WEAR.filter((w) => w.level), GIFT = WEAR.find((w) => w.gift), hatOf = (n) => LOST.find((w) => w.level === LEVELS[n].id), owns = (w) => save.owned.includes(w.id);
// A hat hides in the bush that is furthest from the paths, as long as the fox can walk up to it.
const bushes = [];
function hideHat() {
  const w = hatOf(level); if (owns(w)) return null;
  bushes[level] ||= M.plants.filter((p) => p.k === 'shrub' && isleOf(p.x, p.y - 20) === w.isle).map((p) => {
    const i = ISLES[w.isle], dx = i.x + IW / 2 - p.x, dy = i.y + IH / 2 - p.y, d = Math.hypot(dx, dy), by = (r) => ({ x: p.x + dx / d * r, y: p.y - 6 + dy / d * r });
    const walk = [p.solid + 18, p.solid + 50, p.solid + 85].map(by), clear = walk.every((q) => M.plants.every((o) => o === p || !o.solid || Math.hypot(o.x - q.x, o.y - 6 - q.y) > o.solid + 16)) && !M.plants.some((o) => o.k === 'palm' && o.y > p.y && o.y < p.y + 200 && Math.abs(o.x - p.x) < 80);
    return { p, gap: clear ? Math.min(...M.trails.filter(([k]) => k === w.isle).flatMap(([k, t]) => t.slice(1).map((q, j) => nearLine(p, at(k, ...t[j]), at(k, ...q))))) : 0 };
  }).sort((a, b) => b.gap - a.gap)[0].p;
  const p = bushes[level]; return { w, bush: p, x: p.x, y: p.y, fly: 0, found: false, seen: false };
}
function seekHat(dt) {
  const h = L.hat; if (!h) return;
  const d = Math.hypot(h.x - P.x, h.y - 6 - P.y);
  if (h.found) { if (h.show > 0 && (h.show -= dt) <= 0) $('prize').hidden = true; if (h.fly < 1 && (h.fly = Math.min(1, h.fly + dt * 1.3)) === 1) { save.hat = h.w.id; store(); sfx.yes(); P.joy = 1.4; puff(P.x, P.y - 90, 26, PARTY, 260); } return; }
  if (d < h.bush.solid + 30) {
    h.found = true; save.owned.push(h.w.id); store(); sfx.heart(); puff(h.x, h.y - 40, 18, ['#3a9a3c', '#6cc94c', '#236b34'], 240); P.joy = 1;
    drawPals(); $('prizename').textContent = h.w.name + '!'; hatIcon($('prizehat'), h.w, crisp(rem() * 3 / 32)); $('prize').hidden = false; h.show = 2.6; poke($('hatspot'), 'pop'); say(`You found the ${h.w.name.toLowerCase()}!`);
  } else if (!h.seen && d < 270 && !talking) { h.seen = true; say('Something is wiggling in that bush!'); }
}
// The hat peeks out over the leaves, and the bush gives a wiggle now and then.
function paintHatBush(g, h) {
  const { bush: p } = h, big = p.s > .82, t = clock % 1.6, w = calm || h.found || t > .5 ? 0 : [1, -1][Math.floor(t * 12) % 2] / PX;
  if (!h.found) paintHat(g, h.w.id, p.x + w, p.y - (big ? 20 : 14) / PX - (w ? 2 : 0));
  g.save(); g.translate(w, 0); stamp(g, p); g.restore();
  if (!h.found && !calm) for (let i = 0; i < 3; i++) { const q = (clock * .7 + i / 3) % 1, x = p.x + [-46, 44, 6][i], y = p.y - [70, 92, 124][i]; if (q < .45) pix(g, keep('twinkle' + (q > .12 && q < .33), () => { const s = new Art(9, 9, 4, 4), r = q > .12 && q < .33 ? 3 : 1; s.draw('#fff6c0', [[-r, 0], [r, 0]]); s.draw('#fff6c0', [[0, -r], [0, r]]); s.dot('#ffffff', [0, 0]); return s.done(0, 0); }), x, y); }
}
function paintHatFlight(g, h) { // from the bush up into the air, and down onto the fox's head
  const t = h.fly, y0 = h.y - 60, y1 = P.y - 68; paintHat(g, h.w.id, h.x + (P.x - h.x) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 110);
}
// A small picture of a hat. One that is still hiding shows only its shape.
function hatIcon(el, w, p) {
  const g = fit(el, 34, 32, p); g.clearRect(0, 0, 34, 32); g.translate(17, 31); paintHat(g, w.id, 0, 0); if (!owns(w)) shadow(g);
}
function shadow(g) { const { width: w, height: h } = g.canvas; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b0a08c'; g.fillRect(0, 0, w, h); g.restore(); }

let shopFrom = 'title';
function openShop(from) {
  shopFrom = from; $(from).hidden = true; $('wardrobe').hidden = false; drawShop();
}
function drawShop() {
  $('purse2').textContent = save.coins;
  const tile = (w) => {
    const own = owns(w), worn = save[w.kind] === w.id, n = LEVELS.findIndex((d) => d.id === (w.level || w.gift)) + 1;
    return `<button data-id="${w.id}" class="${worn ? 'worn' : own ? '' : n ? 'lost' : save.coins < w.cost ? 'poor' : ''}" aria-label="${n && !own ? w.gift ? `A present for finishing stop ${n}` : `A hat to find on stop ${n}` : w.name + ', ' + (worn ? 'wearing' : own ? 'yours' : w.cost + ' berries')}"><canvas></canvas><span class="tag">${worn ? 'On' : own ? 'Wear' : n ? `<b>Stop ${n}</b>` : icon('berry') + w.cost}</span></button>`;
  };
  $('shop').innerHTML = `<h3>Find them <span>${[...LOST, GIFT].filter(owns).length}/${LOST.length + 1}</span></h3><div>${[...LOST, GIFT].map(tile).join('')}</div><h3>Get them with berries</h3><div>${WEAR.filter((w) => w.cost).map(tile).join('')}</div>`;
  for (const b of $('shop').querySelectorAll('button')) {
    const w = WEAR.find((v) => v.id === b.dataset.id), el = b.querySelector('canvas'), g = fit(el, 52, 60, Math.min(crisp((H < 520 ? 62 : 100) / 60), Math.max(1, Math.floor((b.clientWidth - 6) / 52 * dpr)) / dpr));
    g.translate(23, 59);
    paintFox(g, { dir: 'side', face: 1, run: 0, t: 1, hat: '', outfit: '', [w.kind]: w.id }); if (!w.cost && !owns(w)) shadow(g);
  }
}
$('shop').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const w = WEAR.find((v) => v.id === b.dataset.id);
  wake();
  if (!owns(w)) {
    if (!w.cost || save.coins < w.cost) { sfx.bonk(); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = 'nope .3s'; if (w.gift) say(`First finish stop ${LEVELS.findIndex((d) => d.id === w.gift) + 1}.|Bucky has a present for you!`); if (w.level) say(`Find it on stop ${LEVELS.findIndex((d) => d.id === w.level) + 1}.|Look for the wiggly bush!`); return; }
    save.coins -= w.cost; save.owned.push(w.id); save[w.kind] = w.id; sfx.yes();
  } else { save[w.kind] = save[w.kind] === w.id ? '' : w.id; sfx.apple(); }
  store(); drawShop(); $('shop').querySelector(`[data-id="${w.id}"]`).focus({ preventScroll: true });
});
