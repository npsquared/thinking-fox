// ---------- classroom sounds: what a lesson sounds like instead of music ----------
// The music plays in the hallway, the menus, the story and between lessons. In a lesson the band fades away and a real
// classroom is heard, softly: children at play in Block Corner, a class at work in the Classroom, a lunchroom at Snack Time,
// and a hand bell as class begins. They are real recordings, free to use (CC0, from Freesound; see sounds/CREDITS.md),
// made calm in sounds/make.py: no sudden bangs, well under the music, and quieter still while the storyteller talks.
// (Sounds made in code were tried first and taken off on 2027-01-02: the owner found them scary and not realistic.)
const ROOM_TAPES = /*ROOMSOUNDS*/{};
const ROOM_LEVEL = { corner: .22, class: .26, lunch: .2 }; // measured in a lesson: 11 to 13 dB under the hallway music
const AMB_READY = true;
let amb = null;
function ambUp() {
  const bus = ac.createGain(); bus.gain.value = 0; bus.connect(master);
  amb = { bus, tape: {}, room: null, lesson: null, play: null };
  for (const k in ROOM_TAPES) ac.decodeAudioData(bytes(ROOM_TAPES[k]), (b) => { amb.tape[k] = b; }, () => { /* that room stays quiet */ });
}
function tapeOff() {
  if (!amb.play) return; const { o, g } = amb.play, t = ac.currentTime; amb.play = null;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .4); try { o.stop(t + 2.5); } catch { /* already stopped */ }
}
// Called every frame with the room of the lesson, or null outside one.
function roomSounds(r) {
  if (!ac || ac.state !== 'running') return;
  if (!amb) ambUp();
  const now = ac.currentTime, on = !!(r && ROOM_TAPES[r] && save.sound.room && !save.mute);
  amb.bus.gain.setTargetAtTime(on ? (mode === 'play' ? 1 : .5) * (talking ? .35 : 1) : 0, now, talking ? .12 : .5);
  if (!on) { if (amb.room) tapeOff(); amb.room = amb.lesson = null; return; }
  if (amb.room !== r && amb.tape[r]) { // into a room: its recording fades in, from a different place each time
    tapeOff(); const b = amb.tape[r], o = ac.createBufferSource(), g = ac.createGain();
    o.buffer = b; o.loop = true; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(ROOM_LEVEL[r], now + 2.5);
    o.connect(g).connect(amb.bus); o.start(now, Math.random() * b.duration); amb.play = { o, g }; amb.room = r;
  }
  if (amb.lesson !== L && amb.tape.bell) { // each new lesson: the hand bell rings down the hall
    amb.lesson = L; const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = amb.tape.bell; g.gain.value = .22;
    o.connect(g).connect(amb.bus); o.start(now + .8);
  }
}
// The band steps aside in a lesson and comes back at the top of a part when the lesson is over.
{ const music1 = music; let away = false;
  music = () => {
    const lesson = AMB_READY && L && (mode === 'play' || mode === 'paused' || mode === 'over') ? L.room : null;
    if (lesson) { if (band) band.gain.setTargetAtTime(0, ac.currentTime, .5); tuneAt = 0; away = true; }
    else { if (away) { away = false; tuneStep = Math.ceil(tuneStep / 64) * 64; } music1(); }
    roomSounds(lesson);
  };
}
