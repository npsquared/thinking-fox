// ---------- music: a gentle little garden band ----------
// Felt piano, glockenspiel, a soft clarinet, plucked bass and brushes, made in code once,
// then played note by note from the score below. Warm and easy-going, with a little swing and bounce.
const STEP = 60 / 104 / 2; // one eighth note
const KEYS_OF = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (n) => 12 * (+n[n.length - 1] + 1) + KEYS_OF[n[0]] + (n[1] === 'b' ? -1 : n[1] === '#' ? 1 : 0);
// Each chord: the piano's four notes, low to high, and the bass note.
const CHORDS = {
  'F^': [[57, 60, 64, 65], 41], d7: [[57, 60, 62, 65], 38], g7: [[58, 62, 65, 67], 43], C7: [[58, 60, 64, 67], 36],
  a7: [[57, 60, 64, 67], 45], 'Bb^': [[57, 58, 62, 65], 46], C: [[55, 60, 64, 67], 36], Csus: [[55, 60, 65, 67], 36],
};
// Eight steps to a bar. A dash lets the last note ring; '/' splits a bar between two chords.
const PARTS = {
  A: { lead: 'glock', chords: 'F^ d7 g7 C7 F^ a7 Bb^/C F^', tune: 'A4 - C5 - F5 - E5 -|D5 - - C5 A4 - - -|Bb4 - D5 - G5 - F5 -|E5 - - - - - G4 -|A4 - C5 - F5 - A5 -|G5 - E5 - C5 - - -|D5 - F5 - E5 - C5 -|F5 - - - - - - -' },
  B: { lead: 'reed', chords: 'Bb^ C a7 d7 g7 C F^/d7 g7/C7', tune: 'D5 - - - F5 - - -|E5 - - - C5 - - -|C5 - - - E5 - G5 -|F5 - - - - - A4 -|Bb4 - - - D5 - - -|C5 - E5 - G5 - - -|A5 - G5 - F5 - - -|G5 - - - E5 - - -' },
  C: { lead: 'glock', breath: true, chords: 'd7 Bb^ F^ C d7 Bb^ g7 C7', tune: '- - A5 - - - F5 -|- - D5 - - - F5 -|- - C5 - - - A4 -|G4 - - - - - - -|- - A5 - - - D6 -|- - C6 - - - A5 -|Bb5 - A5 - G5 - F5 -|E5 - - - G5 - - -' },
};
for (const p of Object.values(PARTS)) { p.chords = p.chords.split(' ').map((c) => c.split('/')); p.tune = p.tune.split('|').map((b) => b.split(' ')); }
// [part, how full]: 0 = just the tune, 1 = a second voice joins in
const FORM = [['A', 0], ['A', 1], ['B', 0], ['A', 1], ['C', 0], ['B', 1], ['A', 1]];
const ROLL = [null, 0, 1, 2, 3, null, 2, 1]; // which piano note on each step: a slow rocking broken chord

// What every player does on one step: [instrument, note, how late in steps, loudness, side, held steps]
function score(step, soft) {
  const [name, rich] = FORM[Math.floor(step / 64) % FORM.length], part = PARTS[name], bar = Math.floor(step / 8) % 8, s = step % 8, out = [];
  const two = part.chords[bar], [notes, root] = CHORDS[two[two.length > 1 && s >= 4 ? 1 : 0]], late = s % 2 ? .12 : 0; // a little swing
  const n = part.tune[bar][s];
  if (n !== '-') {
    const m = pitch(n); let len = 1; while (s + len < 8 && part.tune[bar][s + len] === '-') len++;
    if (part.lead === 'reed') out.push(['reed', m, late, .3, .12, len]); else out.push(['glock', m + 12, late, s % 4 ? .3 : .36, .12]); // a glockenspiel rings an octave up
    if (rich && !soft) {
      if (part.lead === 'reed') { if (s % 4 === 0) out.push(['glock', m + 12, late, .1, -.3]); } else out.push(['reed', m, late, .13, -.2, len]);
    }
  }
  const k = ROLL[s];
  if (k !== null && (!soft || s % 2 === 0 || s === 3)) out.push(['piano', notes[k], late, s === 1 ? .26 : .2, -.15]);
  if (s === 0 || (two.length > 1 && s === 4)) out.push(['bass', root, 0, .45, 0]);
  else if (s === 5 && two.length === 1) out.push(['bass', root + (bar % 2 ? 12 : 7), late, .32, 0]);
  if (bar === 7 && s === 6 && !part.breath) { const to = CHORDS[PARTS[FORM[(Math.floor(step / 64) + 1) % FORM.length][0]].chords[0][0]][1]; out.push(['bass', to - 2, late, .28, 0], ['bass', to - 1, 1.1, .28, 0]); } // a little walk into the next part
  if (bar === 0 && s === 0 && step) out.push(['glock', 89, 0, .1, .4]); // a twinkle as each part starts
  if (soft || part.breath) return out;
  if (s === 0 || s === 4) out.push(['kick', 0, 0, s ? .12 : .2, 0]); // a soft heartbeat on the beat
  if (s === 2 || s === 6) out.push(['brush', 0, 0, .2, .2]);
  if (s === 3 || s === 7) out.push(['brush', 0, late, .07, .25]);
  if (s === 2 || s === 6) [...notes].reverse().forEach((m, i) => out.push(['uke', m + 12, i * .03, .085, .3]));
  return out;
}
// name: [length in seconds, the note it is tuned to, one sample at time t]
const hiss = () => Math.random() * 2 - 1, SIN = (f, t) => Math.sin(TAU * f * t), CFOUR = 261.63;
const PIANO = [[1, 1, 1.6], [2.001, .42, 2.6], [3.003, .2, 3.8], [4.006, .1, 5.5], [5.01, .05, 7.5], [1.0016, .3, 1.3]];
const reedWave = (p) => Math.sin(p) + Math.sin(3 * p) * .32 + Math.sin(5 * p) * .13 + Math.sin(7 * p) * .05;
const BAND = {
  piano: [3, 60, (t) => PIANO.reduce((a, [h, v, d]) => a + SIN(CFOUR * h, t) * v * Math.exp(-t * d), 0) * Math.min(1, t * 160) * Math.min(1, (3 - t) * 3) * .5],
  glock: [2, 84, (t) => (SIN(1046.5, t) * Math.exp(-t * 2.2) + SIN(2888, t) * .22 * Math.exp(-t * 9) + SIN(5650, t) * .06 * Math.exp(-t * 24)) * Math.min(1, t * 1200) * Math.min(1, (2 - t) * 4) * .7],
  reed: [2, 72, (t) => reedWave(TAU * 523.25 * t + .8 * Math.sin(TAU * 5 * t) * Math.min(1, t * 1.5)) * Math.min(1, t * 9) * .55 + hiss() * .012],
  bass: [1.2, 36, (t) => (SIN(65.41, t) + SIN(130.8, t) * .4 * Math.exp(-t * 5) + SIN(196.2, t) * .15 * Math.exp(-t * 9)) * Math.exp(-t * 3) * Math.min(1, t * 250) * Math.min(1, (1.2 - t) * 10) * .8],
  kick: [.35, 0, (t) => Math.sin(TAU * (44 * t + 3 * (1 - Math.exp(-t * 22)))) * Math.exp(-t * 10) * Math.min(1, t * 400)],
  brush: [.3, 0, (t) => hiss() * (t < .035 ? t / .035 : Math.exp(-(t - .035) * 13)) * .6],
};
function tuneUp(ctx) {
  const kit = {}, rate = ctx.sampleRate;
  const fill = (len, f) => { const b = ctx.createBuffer(1, Math.ceil(len * rate), rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / rate, d, i); return b; };
  for (const k in BAND) { const [len, note, f] = BAND[k]; kit[k] = { b: fill(len, f), note }; }
  { const d = kit.brush.b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p += (d[i] - p) * .45; d[i] = p; } } // a softer swish
  const period = rate / CFOUR, n = Math.floor(period), seed = Array.from({ length: n + 1 }, hiss); // a plucked string
  kit.uke = { note: 60 + 12 * Math.log2(rate / (n + .5) / CFOUR), b: fill(.6, (t, d, i) => i <= n ? seed[i] * .8 : (d[i - n] + d[i - n - 1]) * .494) };
  return kit;
}
// A small warm room: the band plays through a gentle tone control, with a soft echo added.
function room(ctx, out) {
  const rate = ctx.sampleRate, len = Math.floor(rate * 1.8), ir = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let p = 0; for (let i = 0; i < len; i++) { p += (hiss() - p) * .35; d[i] = p * Math.exp(-i / rate * 3.4); } }
  const low = ctx.createBiquadFilter(), warm = ctx.createBiquadFilter(), echo = ctx.createConvolver(), wet = ctx.createGain();
  low.type = 'highpass'; low.frequency.value = 70; warm.type = 'lowpass'; warm.frequency.value = 5200; warm.Q.value = .5; echo.buffer = ir; wet.gain.value = .3;
  low.connect(warm); warm.connect(out); warm.connect(echo).connect(wet).connect(out);
  return low;
}
function strike(ctx, kit, out, [k, m, late, vol, side, len], at, step) {
  const v = kit[k], o = ctx.createBufferSource(), g = ctx.createGain(), t = at + late * step; o.buffer = v.b;
  if (v.note) o.playbackRate.value = 2 ** ((m - v.note) / 12); else if (m) o.playbackRate.value = 2 ** (m / 12);
  g.gain.value = vol;
  if (len) { const end = t + Math.min(len * step * .95, 1.9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .06); g.gain.setValueAtTime(vol, end - .14); g.gain.linearRampToValueAtTime(0, end); len = end + .02; }
  let last = o.connect(g);
  if (side && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = side; last = last.connect(p); }
  last.connect(out); o.start(t); if (len) o.stop(len);
}
let kit = null, band = null, tuneAt = 0, tuneStep = 0, calmPlay = false; // calmPlay: the school plays only the soft band, quieter, during a lesson
function music() {
  if (!ac || ac.state !== 'running' || save.mute || mode === 'paused' || mode === 'over') { tuneAt = 0; return; }
  if (!kit) { kit = tuneUp(ac); band = ac.createGain(); band.connect(room(ac, master)); }
  const soft = mode !== 'play' || calmPlay; // just piano, bass and the tune on the trail and in the story; the whole band in a level
  band.gain.setTargetAtTime((soft ? .44 : .5) * (calmPlay && mode === 'play' ? .5 : 1) * (talking ? .35 : 1), ac.currentTime, calmPlay ? .6 : .15);
  if (tuneAt < ac.currentTime) tuneAt = ac.currentTime + .06;
  while (tuneAt < ac.currentTime + .25) { for (const n of score(tuneStep, soft)) strike(ac, kit, band, n, tuneAt, STEP); tuneStep++; tuneAt += STEP; }
}
