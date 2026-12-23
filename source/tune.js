// ---------- music: a small jungle band ----------
// The instruments are made in code once, then played note by note from the score below.
const STEP = 60 / 130 / 2; // one eighth note
const KEYS_OF = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (n) => 12 * (+n[1] + 1) + KEYS_OF[n[0]];
const CHORDS = { C: [60, 64, 67, 72], F: [60, 65, 69, 72], G: [59, 62, 67, 71], a: [60, 64, 69, 72], d: [62, 65, 69, 74] }, ROOT = { C: 36, F: 41, G: 43, a: 45, d: 38 };
// Eight steps to a bar. A dash lets the last note ring.
const PARTS = {
  A: { chords: 'C C F G C a FG C', tune: 'E5 - E5 G5 - E5 C5 -|D5 - E5 D5 - C5 A4 -|A4 - C5 F5 - E5 C5 -|D5 - - B4 D5 - G5 -|E5 - E5 G5 - E5 C5 -|E5 - D5 C5 - A4 C5 -|F5 - E5 D5 B4 - D5 -|C5 - - G4 C5 - - -' },
  B: { chords: 'F C G C F C d G', tune: 'A5 - A5 G5 F5 - A5 -|G5 - E5 - C5 - - -|F5 - F5 E5 D5 - F5 -|E5 - C5 - G4 - - -|A5 - A5 G5 F5 - A5 -|G5 - E5 - C5 - E5 -|F5 E5 D5 - A4 - D5 -|G5 - F5 - D5 - B4 -' },
  C: { chords: 'a F C G a F G G', whistle: true, tune: 'C5 - - - E5 - - -|A4 - - C5 - - A4 -|G4 - C5 - E5 - G5 -|D5 - - - - - - -|C5 - - - E5 - A5 -|A5 - G5 - F5 - C5 -|D5 - E5 - F5 - D5 -|G5 - G5 G5 - - - -' },
};
for (const p of Object.values(PARTS)) { p.chords = p.chords.split(' '); p.tune = p.tune.split('|').map((b) => b.split(' ')); }
const FORM = [['A', 0], ['A', 1], ['B', 0], ['A', 1], ['C', 0], ['B', 1], ['A', 1]];
const thirdBelow = (m) => { const s = [0, 2, 4, 5, 7, 9, 11], i = s.indexOf(m % 12) - 2; return m - m % 12 + (i < 0 ? s[i + 7] - 12 : s[i]); };

// What every player does on one step: [instrument, note, how late in steps, loudness, side]
function score(step, soft) {
  const [name, rich] = FORM[Math.floor(step / 64) % FORM.length], part = PARTS[name], bar = Math.floor(step / 8) % 8, s = step % 8, out = [];
  const ch = part.chords[bar], c = ch.length > 1 ? ch[s < 4 ? 0 : 1] : ch, late = s % 2 ? .1 : 0; // a little swing
  const n = part.tune[bar][s];
  if (n !== '-') {
    const m = pitch(n); let len = 1; while (s + len < 8 && part.tune[bar][s + len] === '-') len++;
    if (part.whistle) out.push(['whistle', m + 12, late, .34, .1, len]); else out.push(['marimba', m, late, s % 4 ? .62 : .75, -.12]);
    if (rich && !soft) { out.push(['marimba', thirdBelow(m), late, .34, .3]); if (s % 4 === 0) out.push(['bell', m + 12, late, .15, .4]); }
  }
  const strum = [1, 0, .6, .8, 0, .9, .6, .5][s], strings = CHORDS[c];
  if (strum) (s % 2 ? [...strings].reverse() : strings).forEach((m, i) => out.push(['uke', m, late + i * .045, strum * .3, .28]));
  const root = ROOT[c], low = { 0: root, 3: root + 7, 6: root + 12 }[s];
  if (low && !(ch.length > 1 && s === 3)) out.push(['bass', low > 52 ? low - 12 : low, late, s ? .5 : .66, 0]);
  out.push(['shaker', 0, late, s % 2 ? .3 : .16, -.35], ['shaker', 0, .5 + late * .5, .1, -.35]);
  if (soft) return out;
  const breath = name === 'C' && bar < 4;
  if (!breath && (s === 0 || s === 4)) out.push(['kick', 0, 0, .8, 0]); if (!breath && s === 3) out.push(['kick', 0, late, .35, 0]);
  if (s === 2 || s === 6) out.push(['clap', 0, 0, breath ? .3 : .42, .05]);
  if (bar === 7 && s > 3) out.push(['conga', 7 - (s - 4) * 3, 0, .5, .3], ['conga', 5 - (s - 4) * 3, .5, .36, .3]); // a drum roll into the next part
  else if (s === 3 || s === 5 || s === 7) out.push(['conga', s === 3 ? 0 : 5, late, s === 7 ? .4 : .3, .35]);
  return out;
}
// name: [length in seconds, the note it is tuned to, one sample at time t]
const hiss = () => Math.random() * 2 - 1, SIN = (f, t) => Math.sin(TAU * f * t), CFOUR = 261.63;
const BAND = {
  marimba: [1, 72, (t) => (SIN(523.25, t) * Math.exp(-t * 6) + SIN(2093, t) * .28 * Math.exp(-t * 22) + SIN(5200, t) * .1 * Math.exp(-t * 60)) * Math.min(1, t * 700)],
  bell: [1.2, 84, (t) => (SIN(1046.5, t) + SIN(2888, t) * .4 * Math.exp(-t * 6)) * Math.exp(-t * 4) * Math.min(1, t * 900) * .7],
  bass: [.7, 36, (t) => (SIN(65.41, t) + SIN(130.8, t) * .5 * Math.exp(-t * 5) + SIN(196.2, t) * .2 * Math.exp(-t * 9)) * Math.exp(-t * 4) * Math.min(1, t * 200) * Math.min(1, (.7 - t) * 20) * .8],
  kick: [.3, 0, (t) => Math.sin(TAU * (48 * t + 5.2 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 13)],
  clap: [.22, 0, (t) => hiss() * (t < .024 ? 1 - (t % .008) * 110 : Math.exp(-(t - .024) * 26)) * .7],
  shaker: [.07, 0, (t) => hiss() * Math.min(1, t * 90) * Math.exp(-t * 60)],
  conga: [.3, 0, (t) => (Math.sin(TAU * (200 * t + 1.4 * (1 - Math.exp(-t * 40)))) + hiss() * .16 * Math.exp(-t * 120)) * Math.exp(-t * 15) * Math.min(1, t * 900)],
  whistle: [1.8, 72, (t) => Math.sin(TAU * 523.25 * t + 1.6 * Math.sin(TAU * 5.4 * t) * Math.min(1, t * 3)) * .8 + hiss() * .03],
};
function tuneUp(ctx) {
  const kit = {}, rate = ctx.sampleRate;
  const fill = (len, f) => { const b = ctx.createBuffer(1, Math.ceil(len * rate), rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / rate, d, i); return b; };
  for (const k in BAND) { const [len, note, f] = BAND[k]; kit[k] = { b: fill(len, f), note }; }
  for (const k of ['clap', 'shaker']) { const d = kit[k].b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const x = d[i]; d[i] = (x - p) * (k === 'clap' ? .8 : .6); p = x; } } // brighter noise
  const period = rate / CFOUR, n = Math.floor(period), seed = Array.from({ length: n + 1 }, hiss); // a plucked string
  kit.uke = { note: 60 + 12 * Math.log2(rate / (n + .5) / CFOUR), b: fill(.8, (t, d, i) => i <= n ? seed[i] * .8 : (d[i - n] + d[i - n - 1]) * .4965) };
  return kit;
}
function strike(ctx, kit, out, [k, m, late, vol, side, len], at, step) {
  const v = kit[k], o = ctx.createBufferSource(), g = ctx.createGain(), t = at + late * step; o.buffer = v.b;
  if (v.note) o.playbackRate.value = 2 ** ((m - v.note) / 12); else if (m) o.playbackRate.value = 2 ** (m / 12);
  g.gain.value = vol;
  if (len) { const end = t + Math.min(len * step * .95, 1.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, end - .08); g.gain.linearRampToValueAtTime(0, end); len = end + .02; }
  let last = o.connect(g);
  if (side && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = side; last = last.connect(p); }
  last.connect(out); o.start(t); if (len) o.stop(len);
}
let kit = null, band = null, tuneAt = 0, tuneStep = 0;
function music() {
  if (!ac || ac.state !== 'running' || save.mute || mode === 'paused' || mode === 'over') { tuneAt = 0; return; }
  if (!kit) { kit = tuneUp(ac); band = ac.createGain(); band.connect(master); }
  const soft = mode !== 'play'; // gentle on the trail and in the story, the whole band in a level
  band.gain.setTargetAtTime((soft ? .3 : .36) * (talking ? .3 : 1), ac.currentTime, .12);
  if (tuneAt < ac.currentTime) tuneAt = ac.currentTime + .06;
  while (tuneAt < ac.currentTime + .25) { for (const n of score(tuneStep, soft)) strike(ac, kit, band, n, tuneAt, STEP); tuneStep++; tuneAt += STEP; }
}
