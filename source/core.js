(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const cv = $('game'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#2b1a2e', FONT = '"Baloo 2", "Arial Rounded MT Bold", ui-rounded, system-ui, sans-serif';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

// ---------- saved between visits ----------
const KEY = 'foxmetic';
const save = { coins: 0, owned: [], hat: '', outfit: '', done: {}, chests: [], free: false, told: false, guided: false, heard: [], skill: 0, mute: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* play without saving */ }
// earlier versions kept stars in a list, or for a single level
if (save.stars) { save.done.learn = save.stars; delete save.stars; }
if (save.levels) { ['learn', 'share', 'beaver', 'way'].forEach((id, i) => { if (save.levels[i]) save.done[id] = Math.max(save.done[id] || 0, save.levels[i]); }); delete save.levels; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* play without saving */ } };

// ---------- sound ----------
let ac = null, master = null;
function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = save.mute ? 0 : 1; const soft = ac.createDynamicsCompressor(); soft.threshold.value = -14; soft.ratio.value = 4; master.connect(soft).connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function tone(f, at, len, vol, type = 'triangle', to = f) {
  if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
}
const sfx = {
  coin: () => { tone(988, 0, .07, .09, 'square'); tone(1319, .06, .18, .08, 'square'); },
  apple: () => { tone(520, 0, .09, .2); tone(780, .07, .14, .2); },
  back: () => tone(500, 0, .16, .18, 'triangle', 300),
  heart: () => [523, 659, 784].forEach((f, i) => tone(f, i * .07, .2, .16)),
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .3, .2)),
  no: () => { tone(260, 0, .2, .2, 'triangle', 190); tone(200, .18, .3, .2, 'triangle', 130); },
  chomp: () => { for (let i = 0; i < 4; i++) tone(240 - i * 25, i * .07, .06, .2, 'square', 120); },
  tick: () => tone(620, 0, .05, .1),
  bonk: () => tone(210, 0, .12, .2, 'square', 120),
  splash: () => { tone(700, 0, .3, .15, 'sine', 120); tone(420, .08, .3, .12, 'sine', 90); },
  flag: () => { tone(659, 0, .12, .14); tone(880, .1, .25, .14); },
  sneeze: () => { if (!ac || ac.state !== 'running') return; tone(300, 0, .5, .2, 'sawtooth', 70); const n = ac.sampleRate * .6, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * .35 * (1 - i / n) ** 2; const o = ac.createBufferSource(); o.buffer = b; o.connect(master); o.start(); },
  win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .35, .2)),
};
// repeatable scatter, so the jungle looks the same every time
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

