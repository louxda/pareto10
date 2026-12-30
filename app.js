// ---------- The workout. Edit this part to change exercises or timing. ----------
const SECONDS = { ready: 5, work: 60, rest: 60 };
const MARK_EVERY = 20; // during work, beep this often as a nudge to move to the next exercise
const REST_DAY = 0; // 0 = Sunday
const DAY_STARTS = 2; // a new day begins at 2 AM, so late-night workouts count for the day before

const STATIONS = [
  { name: 'Jungle Monkey', flow: [
    ['Pull-ups', 'Or slow negatives. Leave 3 reps in the tank.', 'pullup'],
    ['Dead hang', 'Straight into it. Grip and shoulders.', 'hang'],
    ['Knee raises', 'Knees to abs.', 'knees'] ] },
  { name: 'Thick Thighs Matter', flow: [
    ['Split squats', 'Both legs.', 'split'],
    ['Mountain climbers', 'Fast, for cardio.', 'climber'] ] },
  { name: 'The Dive', flow: [
    ['Pike push-ups', 'Hips high. Upper shoulders.', 'pike'],
    ['Side plank starfishes', 'Open your top arm and leg. Both sides.', 'starfish'] ] },
  { name: 'The Backpack', flow: [
    ['Horizontal rows', 'On the rings. Mid-back and biceps.', 'row'],
    ['Hamstring curls', 'Hips up, walk your heels out and back.', 'curl'] ] },
  { name: 'Burpees', flow: [
    ['Two sets of burpees', 'Jump, squat, kick out to a push-up. One fluid motion.', 'burpee'] ] },
];

// Gears 2 to 4 share the same clock. The gear sets how hard you go.
const GEARS = {
  1: { name: 'Minimum viable habit', desc: 'No clock. Do one rep of each move, tap Done, next station. Under a minute, for bad days.', cue: 'Just one rep of each.' },
  2: { name: 'Minimum effective dose', desc: 'Full timer, easy effort. A few reps of each move, then rest out the minute. Keeps the muscle you have.', cue: 'A few easy reps of each, then rest.' },
  3: { name: 'Standard dose' },
  4: { name: 'Growth dose', desc: 'Full timer, beat your usual. Add reps, try a harder variation, or add weight.', cue: 'Beat your usual: more reps, harder, or heavier.' },
};
const MODES = {
  Normal: { desc: 'Full timer, steady strength reps at your usual effort.', cue: 'Steady strength reps.' },
  Power: { desc: 'Full timer, explosive reps. Move up as fast as you can with good form. Trains quick reactions.', cue: 'Explode through every rep.' },
};
const gearInfo = (gear, mode) => ({ ...GEARS[gear], ...(gear === 3 && MODES[mode]) });

// Today's suggestion. Growth every 2 weeks is the video's advice. The video leaves
// Normal or Power up to you; every third workout is this app's own pick.
const GROWTH_DAYS = 14, POWER_EVERY = 3;

const HABITS = [
  { id: 'lava', label: 'Floor is lava: tiptoes in the bathroom' },
  { id: 'hinge', label: 'Hip hinge when you wake up' },
];

// ---------- Storage ----------
const KEY = 'pareto10';
const db = Object.assign(
  { log: [], habits: { date: '', done: [] }, gear: 3, mode: 'Normal', muted: false },
  JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
navigator.storage?.persist?.();

// ---------- Dates (the phone's local time, with days running 2 AM to 2 AM) ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const now = () => { const d = new Date(Date.now()); d.setHours(d.getHours() - DAY_STARTS); return d; };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const nice = s => parse(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

function streak() {
  const done = new Set(db.log.map(e => e.date));
  let d = addDays(now(), 0), n = 0;
  if (!done.has(iso(d))) d = addDays(d, -1); // today isn't missed until it's over
  for (;; d = addDays(d, -1)) {
    if (done.has(iso(d))) n++;
    else if (d.getDay() !== REST_DAY) return n;
  }
}

function suggest() {
  const key = iso(now()), past = db.log.filter(e => e.date < key);
  if (past.length) {
    const since = (past.findLast(e => e.gear === 4) || past[0]).date;
    if (Math.round((parse(key) - parse(since)) / 864e5) >= GROWTH_DAYS)
      return { gear: 4, why: "It's been 2 weeks, so push a little harder." };
    const recent = past.slice(1 - POWER_EVERY);
    if (recent.length === POWER_EVERY - 1 && recent.every(e => e.mode !== 'Power'))
      return { gear: 3, mode: 'Power', why: 'Every third workout is a power day.' };
  }
  return { gear: 3, mode: 'Normal', why: 'A regular strength day.' };
}

// ---------- Home ----------
const $ = id => document.getElementById(id);
const show = id => {
  for (const s of ['home', 'workout', 'done']) $(s).hidden = s !== id;
  scrollTo(0, 0);
};
const gearLabel = (gear, mode) => `Gear ${gear}${gear === 3 && mode === 'Power' ? ' Power' : ''}`;

function renderHome() {
  const today = now(), key = iso(today);
  const done = new Set(db.log.map(e => e.date));
  const isRest = today.getDay() === REST_DAY, n = streak();

  $('streak').textContent = n;
  $('streakText').textContent = `day streak${done.has(key) ? ', today is done' : ''}`;
  $('sunday').hidden = !isRest || done.has(key);

  const monday = addDays(today, -((today.getDay() + 6) % 7));
  $('week').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name, i) => {
    const d = addDays(monday, i), k = iso(d), ok = done.has(k), off = d.getDay() === REST_DAY && !ok;
    return `<button class="day${ok ? ' done' : ''}${off ? ' off' : ''}${k === key ? ' today' : ''}" data-day="${k}"` +
      `${k > key ? ' disabled' : ''} aria-label="${nice(k)}, ${ok ? 'done' : 'not logged'}">${name}` +
      `<i>${ok ? '✓' : off ? 'Rest' : d.getDate()}</i></button>`;
  }).join('');

  const pick = suggest(), info = gearInfo(db.gear, db.mode);
  $('tip').hidden = isRest || done.has(key);
  $('tipText').innerHTML = `<b>Today: ${gearLabel(pick.gear, pick.mode)}</b><br><span class="dim">${pick.why}</span>`;
  $('use').hidden = db.gear === pick.gear && (pick.gear !== 3 || db.mode === pick.mode);

  $('gears').innerHTML = [1, 2, 3, 4].map(g =>
    `<button data-gear="${g}" aria-pressed="${db.gear === g}">Gear ${g}</button>`).join('');
  $('gearDesc').innerHTML = `<b>${info.name}.</b> <span class="dim">${info.desc}</span>`;
  $('modes').hidden = db.gear !== 3;
  for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.mode === db.mode);
  $('start').textContent = isRest || done.has(key) ? 'Work out anyway' : 'Start workout';

  if (db.habits.date !== key) db.habits = { date: key, done: [] };
  $('habits').innerHTML = HABITS.map(h =>
    `<label class="habit"><input type="checkbox" data-habit="${h.id}"${db.habits.done.includes(h.id) ? ' checked' : ''}>${h.label}</label>`).join('');

  $('history').innerHTML = db.log.slice(-14).reverse().map(e =>
    `<div class="log"><span>${nice(e.date)}</span>` +
    `<span class="badge">${gearLabel(e.gear, e.mode)}</span><button class="del" data-edit="${e.completedAt}">Edit</button></div>`).join('')
    || '<p class="dim">Your last 14 workouts will show up here.</p>';
  renderSound();
}

// First tap asks, second tap within 3 seconds does it.
function confirmTap(btn, ask, action) {
  if (btn.dataset.armed) return action();
  const label = btn.textContent;
  btn.dataset.armed = '1';
  btn.textContent = ask;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = label; }, 3000);
}

$('use').onclick = () => { const p = suggest(); db.gear = p.gear; if (p.mode) db.mode = p.mode; save(); renderHome(); };
$('gears').onclick = e => { const g = +e.target.dataset.gear; if (g) { db.gear = g; save(); renderHome(); } };
$('modes').onclick = e => { const m = e.target.dataset.mode; if (m) { db.mode = m; save(); renderHome(); } };
$('habits').onchange = e => {
  if (db.habits.date !== iso(now())) return renderHome(); // left open into a new day
  const id = e.target.dataset.habit, set = new Set(db.habits.done);
  e.target.checked ? set.add(id) : set.delete(id);
  db.habits.done = [...set];
  save();
};

// ---------- Logging or fixing a day by hand ----------
const sortLog = () => db.log.sort((a, b) => a.date.localeCompare(b.date) || a.completedAt - b.completedAt);
let form; // { date, gear, mode, entry } where entry is the workout being edited, if any

function openLog(date, entry = db.log.findLast(e => e.date === date)) {
  form = { date, entry, gear: entry?.gear || 3, mode: entry?.mode || 'Normal' };
  renderLog();
  if (!$('logger').open) $('logger').showModal();
}
function renderLog() {
  const { date, entry, gear, mode } = form, today = iso(now()), ok = date && date <= today;
  $('logTitle').textContent = entry ? 'Edit workout' : 'Log a workout';
  $('logDate').max = today;
  $('logDate').value = date;
  $('logNote').textContent = !date ? 'Pick a day.' : !ok ? "That day hasn't happened yet." :
    entry ? `${nice(date)} is logged as ${gearLabel(entry.gear, entry.mode)}.` : `Nothing logged for ${nice(date)} yet.`;
  $('logGears').innerHTML = [1, 2, 3, 4].map(g =>
    `<button data-gear="${g}" aria-pressed="${gear === g}">Gear ${g}</button>`).join('');
  $('logModes').hidden = gear !== 3;
  for (const b of $('logModes').children) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  $('logSave').textContent = entry ? 'Save changes' : 'Yes, I did it';
  $('logSave').disabled = !ok;
  $('logRemove').hidden = !entry;
  $('logRemove').textContent = 'Remove';
  delete $('logRemove').dataset.armed;
}
$('week').onclick = e => { const d = e.target.closest('[data-day]')?.dataset.day; if (d) openLog(d); };
$('logPast').onclick = () => openLog(iso(addDays(now(), -1)));
$('history').onclick = e => {
  const entry = db.log.find(x => String(x.completedAt) === e.target.dataset.edit);
  if (entry) openLog(entry.date, entry);
};
$('logDate').onchange = e => openLog(e.target.value);
$('logGears').onclick = e => { const g = +e.target.dataset.gear; if (g) { form.gear = g; renderLog(); } };
$('logModes').onclick = e => { const m = e.target.dataset.mode; if (m) { form.mode = m; renderLog(); } };
$('logSave').onclick = () => {
  const { date, gear, entry } = form, mode = gear === 3 ? form.mode : undefined;
  if (entry) Object.assign(entry, { gear, mode });
  else db.log.push({ date, gear, mode, completedAt: Date.now() });
  sortLog(); save(); renderHome();
  $('logger').close();
};
$('logRemove').onclick = e => confirmTap(e.target, 'Tap again to remove', () => {
  db.log = db.log.filter(x => x !== form.entry);
  save(); renderHome();
  $('logger').close();
});
$('logCancel').onclick = () => $('logger').close();

// ---------- Sound, vibration, keeping the screen on ----------
let audio, lock;
function unlockAudio() { // must run inside a tap on iPhone
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio ||= new AC();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
function beep(freq, len, delay = 0) {
  if (db.muted || !audio || audio.state !== 'running') return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + len);
}
const tickCue = () => { beep(880, 0.12); navigator.vibrate?.(100); };
const markCue = () => { beep(587, 0.45); navigator.vibrate?.(250); }; // lower and longer than the countdown
const switchCue = () => { beep(1175, 0.25); beep(1175, 0.4, 0.32); navigator.vibrate?.([200, 100, 200]); };

async function keepAwake(on) {
  try {
    if (on && !lock) {
      const l = await navigator.wakeLock?.request('screen');
      if (!l) return;
      if (lock || !S || S.paused) return l.release(); // already held, or paused or ended while we waited
      lock = l;
      l.addEventListener('release', () => { if (lock === l) lock = null; });
    } else if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch { /* not supported or battery saver: the timer still works */ }
}

const renderSound = () => document.querySelectorAll('.sound').forEach(b => b.textContent = db.muted ? 'Sound off' : 'Sound on');
document.querySelectorAll('.sound').forEach(b => b.onclick = () => {
  db.muted = !db.muted; save(); renderSound(); unlockAudio();
});

// ---------- Workout ----------
// Phases run ready -> work -> rest -> work ... and finish after station 5.
// Gear 1 has no clock: one rep, tap Done, next station.
let S = null;
const ABANDONED = 180000; // app asleep longer than this: pause rather than finish on its own

function start() {
  unlockAudio();
  const quick = db.gear === 1, t = Date.now();
  S = { i: 0, phase: quick ? 'work' : 'ready', quick, gear: db.gear, mode: db.mode, date: iso(now()),
        endAt: t + SECONDS.ready * 1000, lastTick: t, paused: false, beeped: 0 };
  keepAwake(true);
  show('workout');
  renderPhase();
}

function advance(from) {
  if (S.phase === 'work' && S.i === STATIONS.length - 1) return finish();
  if (S.phase === 'rest' || (S.quick && S.phase === 'work')) { S.i++; S.phase = 'work'; }
  else S.phase = S.phase === 'ready' ? 'work' : 'rest';
  S.endAt = from + SECONDS[S.phase] * 1000;
  S.left = SECONDS[S.phase] * 1000;
  S.beeped = 0;
  switchCue();
  renderPhase();
}

function finish() {
  db.log.push({ date: S.date, gear: S.gear, mode: S.gear === 3 ? S.mode : undefined, completedAt: Date.now() });
  sortLog();
  save();
  switchCue();
  const n = streak();
  $('doneText').textContent = `${gearLabel(S.gear, S.mode)} logged. You're on a ${n} day streak.`;
  S = null;
  keepAwake(false);
  show('done');
}

function setPaused(p) {
  const t = Date.now();
  if (p) S.left = Math.max(0, S.endAt - t);
  else { S.endAt = t + S.left; S.lastTick = t; unlockAudio(); }
  S.paused = p;
  keepAwake(!p);
  renderPhase();
}

function tick() {
  if (!S || S.paused || S.quick) return;
  const t = Date.now();
  if (t - S.lastTick > ABANDONED) {
    S.left = Math.max(0, S.endAt - S.lastTick);
    S.paused = true;
    keepAwake(false);
    return renderPhase();
  }
  S.lastTick = t;
  while (S && t >= S.endAt) advance(S.endAt);
  if (!S) return;
  const sec = Math.ceil((S.endAt - t) / 1000);
  if (sec <= 3 && sec !== S.beeped) { S.beeped = sec; tickCue(); }
  else if (S.phase === 'work' && sec < SECONDS.work && sec % MARK_EVERY === 0 && sec !== S.beeped) { S.beeped = sec; markCue(); }
  renderClock();
}
setInterval(tick, 200);

function renderClock() {
  const left = S.paused ? S.left : Math.max(0, S.endAt - Date.now());
  $('clock').textContent = Math.ceil(left / 1000);
  $('arc').style.strokeDashoffset = 1 - left / (SECONDS[S.phase] * 1000);
}

function renderPhase() {
  const resting = S.phase === 'rest', s = STATIONS[S.i + (resting ? 1 : 0)];
  $('workout').className = resting ? 'rest' : '';
  $('phase').textContent = (S.paused ? 'Paused: ' : '') +
    (S.phase === 'ready' ? 'Get ready' : resting ? 'Rest' : `Station ${S.i + 1} of ${STATIONS.length}`);
  $('ring').hidden = S.quick;
  $('station').textContent = (resting ? 'Up next: ' : '') + s.name;
  $('cue').textContent = gearInfo(S.gear, S.mode).cue;
  $('flow').innerHTML = s.flow.map(([name, note, fig]) => `<li>${figure(fig)}<div><b>${name}</b><span>${note}</span></div></li>`).join('');
  $('main').textContent = S.quick ? 'Done (1 rep)' : S.paused ? 'Resume' : 'Pause';
  $('skip').textContent = resting ? 'Skip rest' : 'Skip';
  $('skip').hidden = S.quick;
  if (!S.quick) renderClock();
}

$('start').onclick = start;
$('main').onclick = () => S.quick ? advance(Date.now()) : setPaused(!S.paused);
$('skip').onclick = () => {
  const wasPaused = S.paused;
  S.paused = false;
  S.lastTick = Date.now();
  advance(Date.now());
  if (S && wasPaused) keepAwake(true);
};
$('end').onclick = e => confirmTap(e.target, 'Tap again to end', () => {
  S = null; keepAwake(false); renderHome(); show('home');
});
$('home-btn').onclick = () => { renderHome(); show('home'); };

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (S) { tick(); if (S && !S.paused) { keepAwake(true); audio?.resume?.().catch(() => {}); } }
  else if (!$('home').hidden && !$('logger').open) renderHome(); // new day, new checkboxes
});

$('stations').innerHTML = STATIONS.map((s, i) => `<li><b>${i + 1}. ${s.name}</b><div class="moves">` +
  s.flow.map(([name, , fig]) => `<div>${figure(fig)}${name}</div>`).join('') + '</div></li>').join('');
renderHome();
if ('serviceWorker' in navigator) {
  const updating = !!navigator.serviceWorker.controller; // false on the very first visit
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // New version is ready: switch to it, unless you're in the middle of something.
    if (updating && !S && !$('home').hidden && !$('logger').open) location.reload();
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
