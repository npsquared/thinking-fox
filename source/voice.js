// ---------- the storyteller's voice ----------
// Every line is recorded ahead of time. A long line is made of short ones, split by |.
const CLIPS = JSON.parse($('voices').textContent || '{}'), ready = new Map(), talker = window.speechSynthesis;
let talking = false, turn = 0, speaking = [], GAP = [.22, .02]; // the pause after a sentence, and after a piece of one
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const clip = (k) => { if (!ready.has(k)) ready.set(k, new Promise((yes, no) => ac.decodeAudioData(bytes(CLIPS[k]), yes, no))); return ready.get(k); };
function hush() {
  turn++; talking = false; for (const o of speaking) try { o.stop(); } catch { /* already over */ } speaking = [];
  if (talker) talker.cancel();
}
async function say(text) {
  hush(); if (!text || save.mute) return; wake();
  const me = turn, whole = text.replace(/\|/g, ' '); let lines;
  if (text.includes('@')) { // a story page where characters speak: "@toulouse Welcome!" is Miss Toulouse in her own voice; the storyteller's parts in between are one recording
    lines = []; for (const part of text.split('|')) { const n = lines.length - 1; if (!part.startsWith('@') && n >= 0 && !lines[n].startsWith('@')) lines[n] += ' ' + part; else lines.push(part); }
  } else lines = CLIPS[whole] && text.includes('|') ? [whole] : text.split('|'); // a whole recording reads more naturally than its parts
  if (!ac || lines.some((k) => !CLIPS[k])) return sayPlain(lines.map((k) => k.replace(/^@\w+ /, '')).join(' '));
  talking = true;
  try {
    const bufs = await Promise.all(lines.map(clip)); if (me !== turn) return;
    let t = ac.currentTime + .05;
    speaking = bufs.map((b, i) => { const o = ac.createBufferSource(); o.buffer = b; o.connect(master); o.start(t); t += b.duration + (/[.!?]$/.test(lines[i]) ? GAP[0] : GAP[1]); return o; });
    speaking[speaking.length - 1].onended = () => { if (me === turn) talking = false; };
  } catch { if (me === turn) { talking = false; sayPlain(lines.map((k) => k.replace(/^@\w+ /, '')).join(' ')); } }
}
// Only if a recording cannot play: the device's own voice, a woman's if there is one.
function sayPlain(text) {
  if (!talker) return;
  const u = new SpeechSynthesisUtterance(text), en = talker.getVoices().filter((v) => /^en/i.test(v.lang));
  u.voice = [/aria|jenny|ava|emma|sonia|libby/i, /samantha|google us english|google uk english female|karen|moira/i, /female|zira|hazel|susan/i].map((r) => en.find((v) => r.test(v.name))).find(Boolean) || null;
  u.lang = 'en-US'; u.rate = .95; u.pitch = 1.15; talker.speak(u);
}
