// ---------- the parents' corner: behind a grown-up check, plain and calm ----------
const ONES = 'one two three four five six seven eight nine'.split(' '), TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const inWords = (n) => TENS[Math.floor(n / 10) - 2] + (n % 10 ? '-' + ONES[n % 10 - 1] : '');
let fromMode = 'title', holding = 0, holdT = 0, want = 0;
function openCheck() {
  fromMode = mode; letGo(); hush(); if (mode === 'play') { mode = 'paused'; } else mode = 'check';
  $('checkask').textContent = 'Press and hold the apple.'; show('checknums', false); show('holdme'); $('holdme').style.setProperty('--k', 0); show('check');
}
function holdTick(dt) {
  if (!holding) return; holdT += dt; $('holdme').style.setProperty('--k', Math.min(1, holdT / 2));
  if (holdT >= 2) { holding = 0; askNumber(); }
}
function askNumber() { // a reading check a young child is unlikely to pass
  do want = rnd(21, 98); while (want % 10 === 0 || want % 11 === 0); // the swapped digits are always one of the choices
  const swap = want % 10 * 10 + Math.floor(want / 10), opts = new Set([want, swap]); while (opts.size < 4) opts.add(rnd(21, 98));
  $('checkask').textContent = `Now tap ${inWords(want)}.`; const list = shuffle([...opts]); show('holdme', false); show('checknums');
  $('checknums').innerHTML = list.map((n) => `<button class="big sm" data-n="${n}">${n}</button>`).join('');
  for (const b of $('checknums').children) b.addEventListener('click', () => { if (+b.dataset.n === want) { show('check', false); openParents(); } else { sfx.bonk(); show('check', false); backFromCheck(); } });
}
function backFromCheck() { show('check', false); show('parents', false); if (fromMode === 'play') { mode = 'paused'; show('paused'); } else if (fromMode === 'title' || fromMode === 'tidy') goTitle(); else { mode = fromMode === 'menu' ? 'menu' : 'hall'; if (fromMode === 'menu') show('lessons'); else showHud(); } }

// ---------- what the grown-ups see ----------
const SKILLS = {
  corner: { what: 'Counting to 20: one cube for each number, seeing small amounts at a glance, more and fewer, making 10 on a ten frame, and counting on.',
    ont: { K: 'Kindergarten: Problem Solving and Innovating, numbers and counting', 1: 'Grade 1 math, strand B Number: B1 number sense', 2: 'Grade 2 math, strand B Number: B1 number sense' },
    home: ['Count stairs out loud as you climb, then count back down.', 'Show a handful of 3 to 5 spoons for a second, hide them, and ask how many.', 'Build two LEGO towers and ask which has more, and how many more to make them the same.', 'Use an egg carton with 10 cups: fill some and ask how many more make 10.'] },
  class: { what: 'Adding within 20 with number rods: each rod is as long as its number, so rods joined end to end show a sum on the number line. Also the missing part of a sum, making a number in different ways, and adding three numbers.',
    ont: { K: 'Kindergarten: Problem Solving and Innovating, early adding in daily routines', 1: 'Grade 1 math, strand B Number: B2 operations', 2: 'Grade 2 math, strand B Number: B2 operations' },
    home: ['Cut paper strips 1 to 10 squares long, join two, and find the one strip that is just as long.', 'Ask: "I have 4 spoons. How many more make 7?"', 'Find all the ways to split 6 pieces of pasta into two piles.', 'Roll three dice and add them, starting with the biggest number.'] },
  lunch: { what: 'Taking away within 20: taking the extras off a plate, how many are left, the missing part, hopping back on a number line, and how adding helps taking away.',
    ont: { K: 'Kindergarten: Problem Solving and Innovating, early adding and taking away in daily routines', 1: 'Grade 1 math, strand B Number: B2 operations', 2: 'Grade 2 math, strand B Number: B2 operations' },
    home: ['At snack time, put out 8 crackers, eat 3, and ask how many are left.', 'Hide some grapes under a cup: "There were 7, now I see 4. How many are hiding?"', 'Draw a number line with chalk and hop back from 12.', 'Ask: "If 3 and 4 make 7, what is 7 take away 3?"'] },
};
const KIND_WORDS = { build: 'counting out a tower', peek: 'seeing at a glance', more: 'more and fewer', frame: 'making 10', teen: 'numbers after 10', on: 'counting on', eat: 'taking the extras away', left: 'how many are left', gone: 'the missing part', hop: 'hopping back', facts: 'adding and taking away together', lay: 'matching a rod to a number', plus: 'adding two numbers', three: 'adding three numbers', gap: 'the missing part of a sum', make: 'making a number in different ways' };
const mins = (s) => Math.round(s / 60);
function openParents() {
  mode = 'parents'; show('parents'); drawParents(); $('parents').scrollTop = 0;
}
function drawParents() {
  const k = kid(), b = $('pbody');
  const kids = save.kids.map((c) => `<div class="kidrow ${c.id === k.id ? 'on' : ''}" data-k="${c.id}"><canvas width="60" height="34"></canvas><div><b>${esc(nameOf(c))}</b>${c.name ? ` <span class="small">(${esc(c.name)})</span>` : ''}<div class="small">Grade ${c.grade === 'K' ? 'kindergarten' : c.grade} · ${Object.keys(c.done).length} ${Object.keys(c.done).length === 1 ? 'lesson' : 'lessons'} · ${c.stickers.length} ${c.stickers.length === 1 ? 'sticker' : 'stickers'}</div></div>${c.id === k.id ? '<span class="small">Playing now</span>' : `<button class="pb main" data-act="use">Play as ${esc(nameOf(c))}</button>`}</div>`).join('');
  const rows = (r) => LESSONS[r].map((l) => `<tr><td>${esc(l.name)}</td><td>${'★'.repeat(k.done[l.id] || 0) || '<span class="small">not yet</span>'}</td><td class="small">${esc(l.about)}</td></tr>`).join('');
  const roomPart = (r) => { const s = k.stats[r] || { right: 0, wrong: 0, tricky: {} }, tr = Object.entries(s.tricky).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([q]) => KIND_WORDS[q]).filter(Boolean), sk = SKILLS[r];
    return `<section><h3>${ROOM_NAMES[r].replace(/^the /, '')}</h3><p>${sk.what}</p><p class="small">Ontario curriculum: ${sk.ont[k.grade]}.</p>
      <p>First-try answers: <b>${s.right}</b> · Answers that needed another go: <b>${s.wrong}</b>${tr.length ? `<br>Tricky so far: ${tr.join(', ')}.` : ''}</p>
      <table><tr><th>Lesson</th><th>Stars</th><th>What it practises</th></tr>${rows(r)}</table>
      <h3 style="margin-top:12px">Try at home</h3><ul>${sk.home.map((t) => `<li>${t}</li>`).join('')}</ul></section>`; };
  const opt = (act, v, label, on) => `<button class="pb" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  b.innerHTML = `
    <section><h3>Children on this device</h3><p class="small">Each child has their own stars, stickers and coins. Up to 4.</p>${kids}
      ${save.kids.length < 4 ? '<button class="pb" data-act="add">Add a child</button>' : ''}</section>
    <section><h3>${esc(nameOf(k))}</h3>
      <div class="opts"><button class="pb" data-act="rename">${k.user ? 'Pick a new name' : 'Pick a name'}</button></div>
      <p class="small">Names are made up by the game from a hand-checked list of friendly words, like Sunny Bunny 7, so your child never types a real name. The animal in the name is your child's picture. A new name keeps all the stars, stickers and coins.</p>
      <label>Nickname for grown-ups <input type="text" id="kname" maxlength="14" value="${esc(k.name)}" placeholder="Optional" autocomplete="off"></label>
      <p class="small">Only shown here in the parents' corner, to help tell children apart. It stays on this device.</p>
      <p>Grade</p><div class="opts">${GRADES.map((g) => opt('grade', g, g === 'K' ? 'Kindergarten' : 'Grade ' + g, k.grade === g)).join('')}</div>
      <p class="small">The grade sets where each room starts. After that, the game follows how your child does: right first answers make the numbers bigger, mistakes make them smaller.</p>
      <p>Lessons</p><div class="opts">${opt('open', 0, 'In order', !k.open)}${opt('open', 1, 'All open', !!k.open)}</div>
      <p class="small">Played today: ${mins(playedToday())} min.</p>
      <div class="opts">${save.kids.length > 1 ? '<button class="pb warn" data-act="remove">Remove this child</button>' : ''}<button class="pb warn" data-act="reset">Start this child over</button></div></section>
    ${OPEN_NOW.map(roomPart).join('')}
    <section><h3>Play time</h3><p class="small">When time is up, a bell rings and the game says it is tidy-up time. It counts per child, per day.</p>
      <div class="opts">${[0, 15, 20, 30].map((m) => opt('limit', m, m ? m + ' minutes a day' : 'No limit', save.limit === m)).join('')}</div></section>
    <section><h3>Sound</h3><p class="small">Music plays in the hallway and between lessons. During a lesson it fades out for quiet classroom sounds: classmates chatting far off, a bell, a giggle, pencils and blocks.</p><div class="opts">${opt('sound', 'music', 'Music', save.sound.music)}${opt('sound', 'room', 'Classroom sounds', save.sound.room)}${opt('sound', 'voice', 'Voice', save.sound.voice)}${opt('sound', 'sfx', 'Sound effects', save.sound.sfx)}</div></section>
    <section><h3>Print at home</h3><p class="small">A worksheet for each room, with numbers that fit ${esc(nameOf(k))}'s grade, and a certificate once a room is finished. They are made on this device; nothing is sent anywhere.</p>${printButtons()}</section>
    <section><h3>Privacy</h3><p class="small">There is no sign-up and no account. The made-up names, stars and progress stay in this browser on this device and are never sent anywhere. The public site counts visits without cookies and sends nothing about play. Clearing this browser's site data removes all progress.</p></section>`;
  for (const row of b.querySelectorAll('.kidrow')) { const c = save.kids.find((q) => q.id === +row.dataset.k); nameCanvas(row.querySelector('canvas'), c.user, c.badge); }
  $('kname').addEventListener('input', (e) => { k.name = e.target.value.replace(/[<>]/g, '').slice(0, 14); store(); });
  $('kname').addEventListener('change', drawParents);
}
let resetAsk = 0;
function parentsAct(e) {
  const btn = e.target.closest('button[data-act]'); if (!btn) return; const act = btn.dataset.act, v = btn.dataset.v, k = kid();
  if (act === 'print') { openPrint(v); return; }
  if (act === 'rename') { const back = () => { mode = 'parents'; show('parents'); drawParents(); }; show('parents', false); pickName(back, back); return; }
  if (act !== 'reset' && act !== 'remove') resetAsk = 0;
  if (act === 'use') save.kid = +btn.closest('.kidrow').dataset.k;
  else if (act === 'add' && save.kids.length < 4) { const c = newKid(save.next++); save.kids.push(c); save.kid = c.id; store(); const back = () => { mode = 'parents'; show('parents'); drawParents(); }; show('parents', false); return pickName(back, back); }
  else if (act === 'grade') { k.grade = v; delete k.skill.corner; delete k.skill.class; delete k.skill.lunch; }
  else if (act === 'open') k.open = v === '1';
  else if (act === 'limit') save.limit = +v;
  else if (act === 'sound') { save.sound[v] = !save.sound[v]; if (v === 'voice' && !save.sound.voice) hush(); }
  else if (act === 'reset' || act === 'remove') {
    if (resetAsk !== act) { resetAsk = act; btn.textContent = act === 'reset' ? 'Tap again to start over' : 'Tap again to remove'; return; }
    resetAsk = 0; if (act === 'reset') { const c = newKid(k.id); Object.assign(k, { ...c, name: k.name, user: k.user, badge: k.badge, grade: k.grade }); }
    else { save.kids = save.kids.filter((c) => c.id !== k.id); save.kid = save.kids[0].id; }
  }
  store(); drawParents();
}
