// ---------- classroom sounds: what a lesson sounds like instead of music ----------
// The music plays in the hallway, the menus, the story and between lessons. In a lesson the band fades away and the room
// itself is heard, softly: classmates murmuring across the room, a giggle now and then, a hand bell down the hall as class
// begins, and each room's own small sounds (blocks in Block Corner, pencils in the Classroom, spoons at Snack Time).
// It stays far quieter than the music, is muffled so no word can be made out, and dips right down while the storyteller talks.
// Everything is made in code, a little at a time while the child is in the hallway, then played at random so it never loops.
const ran = (a, b) => a + Math.random() * (b - a);
const AMB_LEVEL = .16; // the whole room's loudness in a lesson; measured: 10 to 15 dB under the hallway music (Snack Time the liveliest, the Classroom the calmest)
const AMB_ROOMS = { // talk: seconds between classmates' phrases (each 1 to 3 s long, so two or three overlap); then [sound, about how often in seconds]
  corner: { talk: 1.3, voice: .5, events: [['blocks', 5], ['giggle', 24], ['tumble', 75], ['birds', 35], ['steps', 60]] },
  class: { talk: 2.2, voice: .45, events: [['pencil', 6], ['page', 15], ['giggle', 45], ['steps', 45], ['birds', 40]] },
  lunch: { talk: .9, voice: .45, events: [['clink', 2.6], ['cup', 7], ['laugh', 18], ['giggle', 30], ['steps', 55]] },
};
let amb = null;
// A small filter, the kind a sound desk has (RBJ cookbook): band or low pass, centred on f.
function coefs(type, f, q, rate) {
  const w = TAU * Math.min(f, rate * .45) / rate, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  const b = type === 'band' ? [al, 0, -al] : [(1 - c) / 2, 1 - c, (1 - c) / 2];
  return [b[0] / a0, b[1] / a0, b[2] / a0, -2 * c / a0, (1 - al) / a0];
}
function filt(d, type, f, q, rate) { const [b0, b1, b2, a1, a2] = coefs(type, f, q, rate); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } return d; }
const peak1 = (d, to = 1) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < d.length; i++) d[i] *= to / m; return d; };
// Children's vowels: the three strongest resonances of the mouth, in Hz (ee, eh, ah, aw, oo, uh, a as in cat).
const VOWELS = [[370, 3200, 3730], [690, 2610, 3570], [1030, 1370, 3170], [680, 1060, 3180], [430, 1170, 3260], [850, 1590, 3360], [1010, 2320, 3320]];
// One child saying something in no language at all: a buzzing voice shaped into vowels, syllable by syllable, with a little tune.
// kind 'talk' is chatter, 'laugh' is ha-ha-ha, 'giggle' is hee-hee.
function voiceLine(rate, kind) {
  const laugh = kind !== 'talk', syl = [];
  let t = .04; const f0 = kind === 'giggle' ? ran(430, 520) : kind === 'laugh' ? ran(340, 420) : ran(250, 330);
  const n = laugh ? rnd(3, 6) : rnd(4, 13), ask = Math.random() < .3;
  for (let i = 0; i < n; i++) {
    const len = laugh ? ran(.1, .15) * (kind === 'giggle' ? .8 : 1) : ran(.13, .24), v = laugh ? VOWELS[kind === 'giggle' ? 0 : pick([2, 5, 6])] : pick(VOWELS);
    const rise = laugh ? 1.12 - i / n * .25 : (1.08 - i / n * .2) * (ask && i === n - 1 ? 1.25 : 1) * ran(.94, 1.08);
    syl.push({ t, len, v, f: f0 * rise, h: laugh ? .7 : Math.random() < .45 ? ran(.2, .6) : 0, stop: !laugh && Math.random() < .35 });
    t += len + (laugh ? ran(.03, .06) : Math.random() < .3 ? ran(.06, .16) : ran(0, .03));
  }
  const N = Math.ceil((t + .15) * rate), src = new Float32Array(N), env = new Float32Array(N), pitch = new Float32Array(N), air = new Float32Array(N);
  const F = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  let cur = syl[0].v.slice(), f = syl[0].f;
  for (const s of syl) { // each syllable: a breathy or clicky start, then the vowel, gliding from the last one
    const a = Math.floor(s.t * rate), b = Math.min(N, Math.floor((s.t + s.len) * rate)), h = Math.floor(.05 * rate);
    for (let i = a; i < b; i++) {
      const u = (i - a) / rate, left = (b - i) / rate, k = 1 - Math.exp(-1 / (.03 * rate));
      for (let j = 0; j < 3; j++) { cur[j] += (s.v[j] - cur[j]) * k; F[j][i] = cur[j]; }
      f += (s.f - f) * k * .6; pitch[i] = f;
      env[i] = Math.min(1, u / .025, left / .04) * (s.h && i - a < h ? (i - a) / h : 1);
      air[i] = s.h && i - a < h * 1.4 ? s.h * (1 - (i - a) / (h * 1.4)) : s.stop && i - a < rate * .012 ? .9 : .04;
      if (laugh) air[i] = Math.max(air[i], .22);
    }
  }
  // the voice: a buzz at the pitch, with a slow wobble, plus breath; then three resonances that follow the vowels
  let ph = 0, lp = 0;
  for (let i = 0; i < N; i++) { ph += pitch[i] * (1 + .012 * Math.sin(i / rate * TAU * 5.5)) / rate; ph -= Math.floor(ph); const buzz = 1 - 2 * ph; lp += (buzz - lp) * .35; src[i] = lp * env[i] + (Math.random() * 2 - 1) * air[i] * .5 * Math.min(1, env[i] * 4 + (air[i] > .5 ? 1 : 0)); }
  const out = new Float32Array(N), G = [1, .5, .22], state = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; let c = [];
  for (let i = 0; i < N; i++) {
    if (i % 32 === 0) c = F.map((Fj, j) => coefs('band', Fj[i] || VOWELS[2][j], Math.max(4, (Fj[i] || 1000) / [90, 120, 180][j]), rate));
    let y = 0;
    for (let j = 0; j < 3; j++) { const [b0, b1, b2, a1, a2] = c[j], s = state[j], x = src[i], v = b0 * x + b1 * s[0] + b2 * s[1] - a1 * s[2] - a2 * s[3]; s[1] = s[0]; s[0] = x; s[3] = s[2]; s[2] = v; y += v * G[j]; }
    out[i] = y;
  }
  return peak1(out);
}
// A hand bell rung at the far end of the hall: a few swings, two rings each, with a bell's odd overtones.
function handBell(rate) {
  const N = Math.ceil(3.6 * rate), d = new Float32Array(N), parts = [[1, 1, 1.6], [2.02, .18, 3.5], [3.01, .4, 2.6], [4.17, .12, 6], [5.43, .08, 8]], f = 1046.5;
  const one = new Float32Array(N); for (let i = 0; i < N; i++) { const t = i / rate; let s = 0; for (const [r, g, k] of parts) s += Math.sin(TAU * f * r * t) * g * Math.exp(-t * k); one[i] = s * Math.min(1, t * 2000); }
  for (let h = 0; h < 10; h++) { const a = Math.floor((h * .19 + (h % 2) * .02) * rate), v = (h % 2 ? .75 : 1) * (h > 7 ? .6 : 1); for (let i = a; i < N; i++) d[i] += one[i - a] * v; }
  for (let i = N - rate * .3; i < N; i++) d[i] *= (N - i) / (rate * .3);
  return peak1(d);
}
// Short knocks and taps, each a few ringing partials that die away fast: [Hz, loudness, how fast it fades] plus a tiny click.
function knock(rate, len, parts, click = .3) {
  const N = Math.ceil(len * rate), d = new Float32Array(N);
  for (let i = 0; i < N; i++) { const t = i / rate; let s = 0; for (const [f, g, k] of parts) s += Math.sin(TAU * f * t) * g * Math.exp(-t * k); d[i] = s * Math.min(1, t * 3000) + (t < .004 ? (Math.random() * 2 - 1) * click * (1 - t / .004) : 0); }
  return peak1(d);
}
// Noise shaped by a band filter and an envelope: pencils, paper, shoes.
function swish(rate, len, f, q, shape) {
  const N = Math.ceil(len * rate), d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1);
  filt(d, 'band', f, q, rate); for (let i = 0; i < N; i++) d[i] *= shape(i / rate, len);
  return peak1(d);
}
const ambPencil = (rate) => { const strokes = []; let t = 0; while (t < ran(.7, 1.3)) { const l = ran(.07, .16); strokes.push([t, l]); t += l + ran(.01, .06); } return swish(rate, t + .05, ran(3200, 4200), 1.2, (u) => { const s = strokes.find(([a, l]) => u >= a && u < a + l); if (!s) return 0; const k = (u - s[0]) / s[1]; return Math.sin(Math.PI * k) * (.7 + .3 * Math.sin(u * TAU * 90)); }); };
const ambPage = (rate) => swish(rate, .4, ran(1800, 2600), .7, (u, l) => Math.sin(Math.PI * u / l) ** 2 * (.6 + .4 * Math.abs(Math.sin(u * TAU * 23))));
const ambStep = (rate) => { const d = knock(rate, .14, [[85, 1, 35], [160, .4, 50]], .05), n = swish(rate, .14, 400, .8, (u) => Math.exp(-u * 40)); for (let i = 0; i < d.length; i++) d[i] = d[i] * .8 + n[i] * .35; return peak1(d); };
const ambChirp = (rate) => { const N = Math.ceil(.09 * rate), d = new Float32Array(N), a = ran(2800, 3600), b = a * ran(1.2, 1.5); let ph = 0; for (let i = 0; i < N; i++) { const u = i / N; ph += (a + (b - a) * u) / rate; d[i] = Math.sin(TAU * ph) * Math.sin(Math.PI * u) ** 2; } return d; };
// The room itself: a low, soft hush of air, looped without a seam.
function roomTone(rate) {
  const L = Math.floor(6 * rate), X = Math.floor(.5 * rate), d = new Float32Array(L + X); let p = 0;
  for (let i = 0; i < d.length; i++) { p += ((Math.random() * 2 - 1) - p) * .02; d[i] = p; }
  filt(d, 'low', 380, .7, rate); const out = new Float32Array(L);
  for (let i = 0; i < L; i++) out[i] = i < X ? d[i] * (i / X) + d[L + i] * (1 - i / X) : d[i];
  return peak1(out);
}
function ambKit(ctx) { // a list of small jobs, one done per frame, so making the sounds never makes the game stutter
  const rate = ctx.sampleRate, buf = (d) => { const b = ctx.createBuffer(1, d.length, rate); b.getChannelData(0).set(d); return b; }, k = { talk: [], laugh: [], giggle: [], pencil: [], page: [], chirp: [], clink: [], block: [] };
  const jobs = [() => { k.bed = buf(roomTone(rate)); }, () => { k.bell = buf(handBell(rate)); }, () => { k.step = buf(ambStep(rate)); }];
  for (let i = 0; i < 12; i++) jobs.push(() => k.talk.push(buf(voiceLine(rate, 'talk'))));
  for (let i = 0; i < 3; i++) jobs.push(() => k.laugh.push(buf(voiceLine(rate, 'laugh'))), () => k.giggle.push(buf(voiceLine(rate, 'giggle'))));
  for (let i = 0; i < 3; i++) jobs.push(() => k.pencil.push(buf(ambPencil(rate))), () => k.block.push(buf(knock(rate, .25, [[ran(900, 1400), 1, 30], [ran(2100, 2600), .4, 60], [ran(3300, 3900), .15, 90]], .4))));
  for (let i = 0; i < 2; i++) jobs.push(() => k.page.push(buf(ambPage(rate))), () => k.chirp.push(buf(ambChirp(rate))));
  for (let i = 0; i < 3; i++) jobs.push(() => k.clink.push(buf(knock(rate, .45, [[ran(2300, 2900), .8, 9], [ran(4000, 4600), .4, 15], [ran(5800, 6400), .15, 25]], .1))));
  jobs.push(() => { k.cup = buf(knock(rate, .2, [[ran(260, 320), 1, 30], [ran(640, 760), .5, 45]], .3)); });
  return { k, jobs };
}
function ambUp() { // far voices are muffled, as if across the room; both go through a small room's echo
  const bus = ac.createGain(), far = ac.createBiquadFilter(), far2 = ac.createBiquadFilter(), near = ac.createBiquadFilter(), into = room(ac, bus);
  bus.gain.value = 0; bus.connect(master); near.type = 'lowpass'; near.frequency.value = 5000; near.Q.value = .5;
  for (const f of [far, far2]) { f.type = 'lowpass'; f.frequency.value = 1200; f.Q.value = .6; }
  far.connect(far2).connect(into); near.connect(into);
  amb = { ...ambKit(ac), bus, far, near, next: {}, room: null, lesson: null, at: 0 };
}
function ambDrop(b, at, vol, { rate = 1, pan = 0, far = true, move = 0 } = {}) {
  if (!b) return; const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = b; o.playbackRate.value = rate; g.gain.value = vol;
  let last = o.connect(g);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(pan, at); if (move) p.pan.linearRampToValueAtTime(clamp(pan + move, -1, 1), at + b.duration / rate); last = last.connect(p); }
  last.connect(far ? amb.far : amb.near); o.start(at);
}
// What each sound is when it happens at time t: sometimes one clip, sometimes a little cluster.
const AMB_PLAY = {
  blocks: (t) => { for (let i = 0, n = rnd(1, 3); i < n; i++) ambDrop(pick(amb.k.block), t + i * ran(.2, .5), ran(.12, .2), { rate: ran(.9, 1.1), pan: ran(-.6, .6), far: false }); },
  tumble: (t) => { const pan = ran(-.5, .5); for (let i = 0; i < 7; i++) ambDrop(pick(amb.k.block), t + i * .07 + ran(0, .03), .2 * (1 - i / 9), { rate: ran(.85, 1.15), pan, far: false }); AMB_PLAY.giggle(t + .8); },
  giggle: (t) => ambDrop(pick(amb.k.giggle), t, ran(.2, .32), { rate: ran(.92, 1.1), pan: ran(-.8, .8) }),
  laugh: (t) => { ambDrop(pick(amb.k.laugh), t, ran(.22, .34), { rate: ran(.9, 1.08), pan: ran(-.8, .8) }); if (Math.random() < .5) ambDrop(pick(amb.k.giggle), t + ran(.2, .5), .2, { rate: ran(.95, 1.1), pan: ran(-.8, .8) }); },
  birds: (t) => { const pan = pick([-.8, .8]), r = ran(.9, 1.15); for (let i = 0, n = rnd(2, 5); i < n; i++) ambDrop(pick(amb.k.chirp), t + i * ran(.11, .2), .045, { rate: r, pan, far: false }); },
  steps: (t) => { const pan = pick([-.7, .7]); for (let i = 0; i < 9; i++) ambDrop(amb.k.step, t + i * ran(.46, .52), .32 * Math.sin(Math.PI * (i + .5) / 9), { rate: ran(.95, 1.05), pan: pan * (1 - i / 4.5) }); },
  pencil: (t) => ambDrop(pick(amb.k.pencil), t, ran(.035, .06), { rate: ran(.9, 1.1), pan: ran(-.5, .5), far: false }),
  page: (t) => ambDrop(pick(amb.k.page), t, ran(.04, .07), { rate: ran(.85, 1.15), pan: ran(-.5, .5), far: false }),
  clink: (t) => { for (let i = 0, n = rnd(1, 2); i < n; i++) ambDrop(pick(amb.k.clink), t + i * ran(.12, .3), ran(.03, .055), { rate: ran(.85, 1.15), pan: ran(-.7, .7), far: false }); },
  cup: (t) => ambDrop(amb.k.cup, t, ran(.12, .2), { rate: ran(.9, 1.1), pan: ran(-.6, .6), far: false }),
};
// Called every frame with the room of the lesson, or null outside one.
function roomSounds(r) {
  if (!ac || ac.state !== 'running') { if (amb) amb.at = 0; return; }
  if (!amb) ambUp();
  if (amb.jobs.length) amb.jobs.shift()();
  const now = ac.currentTime, sc = AMB_ROOMS[r], on = !!(sc && save.sound.room && !save.mute);
  amb.bus.gain.setTargetAtTime(on ? AMB_LEVEL * (mode === 'play' ? 1 : .5) * (talking ? .3 : 1) : 0, now, on ? (talking ? .12 : .6) : .35);
  if (on && amb.k.bed && !amb.bed) { const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = amb.k.bed; o.loop = true; g.gain.value = .07; o.connect(g).connect(amb.near); o.start(); amb.bed = o; }
  if (!on) { amb.room = amb.lesson = null; amb.next = {}; amb.at = 0; return; }
  if (amb.lesson !== L) { // a new lesson: the bell down the hall, and the room settles in
    if (!amb.lesson || amb.room !== r) ambDrop(amb.k.bell, now + 1.2, .3, { pan: -.5, far: true }); else ambDrop(amb.k.bell, now + 1.2, .18, { pan: -.5, far: true });
    amb.lesson = L; amb.room = r; amb.next = { talk: now + ran(.3, 1.2) }; for (const [name, every] of sc.events) amb.next[name] = now + ran(.3, 1.2) * every;
  }
  if (!amb.at || amb.at < now) amb.at = now;
  const until = now + .3;
  while (amb.next.talk < until) { ambDrop(pick(amb.k.talk), amb.next.talk, sc.voice * ran(.35, 1), { rate: ran(.86, 1.16), pan: ran(-.85, .85) }); amb.next.talk += sc.talk * ran(.4, 1.6); }
  for (const [name, every] of sc.events) while (amb.next[name] < until) { AMB_PLAY[name](amb.next[name]); amb.next[name] += every * ran(.5, 1.5); }
}
// Taken off the game (owner, 2027-01-02): the made-in-code chatter sounded scary, not like a real classroom. Until real
// recordings replace it, a lesson plays the soft band (piano, bass and the tune) at half loudness instead of the whole band.
const AMB_READY = false;
{ const music1 = music; calmPlay = true;
  music = () => {
    if (!AMB_READY) return music1();
    const lesson = L && (mode === 'play' || mode === 'paused' || mode === 'over') ? L.room : null;
    if (lesson) { if (band) band.gain.setTargetAtTime(0, ac.currentTime, .5); tuneAt = 0; }
    else music1();
    roomSounds(lesson);
  };
}
