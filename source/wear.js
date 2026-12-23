// ---------- hats and outfits ----------
const WEAR = [
  { id: 'cap', kind: 'hat', name: 'Explorer hat', cost: 20 }, { id: 'scarf', kind: 'outfit', name: 'Scarf', cost: 30 },
  { id: 'party', kind: 'hat', name: 'Party hat', cost: 40 }, { id: 'flower', kind: 'hat', name: 'Flowers', cost: 60 },
  { id: 'cape', kind: 'outfit', name: 'Cape', cost: 80 }, { id: 'pirate', kind: 'hat', name: 'Pirate hat', cost: 100 },
  { id: 'vest', kind: 'outfit', name: 'Star shirt', cost: 120 }, { id: 'crown', kind: 'hat', name: 'Crown', cost: 200 },
];
let shopFrom = 'title';
function openShop(from) {
  shopFrom = from; $(from).hidden = true; $('wardrobe').hidden = false; drawShop();
}
function drawShop() {
  $('purse2').textContent = save.coins;
  $('shop').innerHTML = WEAR.map((w) => {
    const own = save.owned.includes(w.id), worn = save[w.kind] === w.id;
    return `<button data-id="${w.id}" class="${worn ? 'worn' : !own && save.coins < w.cost ? 'poor' : ''}" aria-label="${w.name}, ${worn ? 'wearing' : own ? 'yours' : w.cost + ' coins'}"><canvas></canvas><span class="tag">${worn ? 'On' : own ? 'Wear' : icon('berry') + w.cost}</span></button>`;
  }).join('');
  for (const b of $('shop').children) {
    const w = WEAR.find((v) => v.id === b.dataset.id), el = b.querySelector('canvas'), g = fit(el, 52, 60, crisp((H < 520 ? 62 : 100) / 60));
    g.translate(23, 59);
    paintFox(g, { dir: 'side', face: 1, run: 0, t: 1, hat: '', outfit: '', [w.kind]: w.id });
  }
}
$('shop').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const w = WEAR.find((v) => v.id === b.dataset.id);
  wake();
  if (!save.owned.includes(w.id)) {
    if (save.coins < w.cost) { sfx.bonk(); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = 'nope .3s'; return; }
    save.coins -= w.cost; save.owned.push(w.id); save[w.kind] = w.id; sfx.yes();
  } else { save[w.kind] = save[w.kind] === w.id ? '' : w.id; sfx.apple(); }
  store(); drawShop(); $('shop').querySelector(`[data-id="${w.id}"]`).focus({ preventScroll: true });
});
