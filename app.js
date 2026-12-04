/* D³ · Daily Dose of Deutsch — static app, progress stored in the browser */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const TODAY = dstr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dstr(new Date(y, m - 1, d + n)); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GAPS = [0, 1, 3, 7, 14, 30, 60], LEARNED = 4, MIN = 10;
const LEVELS = [
  ['A1', 'Beginner', 'I know a few words and phrases.'],
  ['A2', 'Elementary', 'I can handle simple everyday situations.'],
  ['B1', 'Intermediate', 'I can talk about familiar topics.'],
  ['B2', 'Upper intermediate', 'I can discuss and argue in German.'],
  ['C1', 'Advanced', 'I use German fluently at work or university.'],
  ['C2', 'Mastery', 'I want the fine nuances.'],
];
const GERMAN_UI = l => /^(B1|B2|C1|C2)$/.test(l); // explanations are written in German from B1 up
const SESS = [
  { k: 's1', name: 'Review & words', desc: 'What’s due today, then new vocabulary', c: 'var(--blk)' },
  { k: 's2', name: 'Grammar', desc: 'New structures for your level', c: 'var(--red)' },
  { k: 's3', name: 'Mistakes & mix', desc: 'Today’s mistakes again, then a mixed test', c: 'var(--gold)' },
];

/* ---------- state (browser storage) ---------- */
const KEY = 'd3:v1';
let S = { level: null, prog: {}, logs: {} };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
let saveT = null;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { note('Your browser blocked saving. Download a backup to keep your progress.'); } }, 300); };
window.addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} });
const note = t => { const v = $('#vmsg'); if (v) v.textContent = t; };
const log = (lvl = S.level, d = TODAY) => { S.logs[d] = S.logs[d] || {}; const l = S.logs[d][lvl] = S.logs[d][lvl] || {}; l.mistakes = l.mistakes || []; return l; };
const peekLog = (lvl = S.level, d = TODAY) => (S.logs[d] || {})[lvl] || {};

/* ---------- content ---------- */
const bank = new Map(); let manifest = null; let loadedLevel = null;
async function loadLevel(lvl) {
  bank.clear(); loadedLevel = null;
  try {
    if (!manifest) manifest = await (await fetch('data/manifest.json', { cache: 'no-cache' })).json();
    const days = (manifest.levels || {})[lvl] || [];
    const files = await Promise.all(days.map(d => fetch(`data/${lvl}/${d}.json`).then(r => r.ok ? r.json() : null).catch(() => null)));
    files.forEach((f, i) => { if (f && Array.isArray(f.items)) for (const it of f.items) if (it && it.id) bank.set(it.id, { ...it, day: days[i] }); });
    loadedLevel = lvl;
  } catch (e) { $('#today').textContent = 'Couldn’t load today’s exercises. Check your connection and reload.'; }
}

/* ---------- selection ---------- */
const P = id => S.prog[id];
const isDue = id => { const p = P(id); return p && p.due <= TODAY && p.lastDay !== TODAY; };
function build(k) {
  const all = [...bank.values()];
  const due = all.filter(i => isDue(i.id)).sort((a, b) => P(a.id).box - P(b.id).box || (P(a.id).due < P(b.id).due ? -1 : 1));
  const fresh = all.filter(i => !P(i.id)).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0);
  let q;
  if (k === 's1') q = [...due.slice(0, 25), ...fresh.filter(i => i.k === 'v').slice(0, 15)];
  else if (k === 's2') q = [...due.filter(i => i.k === 'g').slice(0, 15), ...fresh.filter(i => i.k === 'g').slice(0, 15)];
  else {
    const mis = log().mistakes.map(id => bank.get(id)).filter(Boolean);
    q = [...shuffle(mis), ...due.slice(0, 15), ...shuffle(fresh.slice(0, 40)).slice(0, 12)];
    if (q.length < 10) q.push(...shuffle(all.filter(i => P(i.id))).slice(0, 20));
  }
  const seen = new Set(); return q.filter(i => !seen.has(i.id) && seen.add(i.id));
}
function mode(it) {
  const b = (P(it.id) || {}).box || 0;
  if (it.k === 'v') { if (b === 0) return 'mean'; if (b === 1) return 'rev'; if (b === 2 && it.ex) return 'gap'; return 'type'; }
  return it.opts && it.opts.length && b < 2 ? 'mc' : 'typeg';
}
const vocab = () => [...bank.values()].filter(i => i.k === 'v');
function options(it, m) {
  const key = m === 'mean' ? 'en' : 'de';
  const others = shuffle(vocab().filter(v => v.id !== it.id && v[key] !== it[key])).slice(0, 3).map(v => v[key]);
  return shuffle([it[key], ...others]);
}

/* ---------- checking ---------- */
const norm = s => String(s).replace(/[.,!?;:"„“”'()–-]/g, ' ').replace(/\s+/g, ' ').trim();
const low = s => norm(s).toLowerCase();
const fold = s => low(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const accepts = (it, m) => m === 'gap' ? [it.gap, ...(it.galt || [])] : m === 'type' ? [it.de, ...(it.alt || [])] : [it.a, ...(it.alt || [])];
function judge(input, list, it, m) {
  if (!norm(input)) return { ok: false, note: '' };
  for (const a of list) if (norm(input) === norm(a)) return { ok: true, note: '' };
  for (const a of list) if (low(input) === low(a)) return { ok: true, note: 'Watch the capital letters: „' + a + '“.' };
  for (const a of list) if (fold(input) === fold(a)) return { ok: true, note: 'Almost perfect – watch the umlauts/ß: „' + a + '“.' };
  if (m === 'type' && /^(der|die|das) /i.test(it.de) && fold(input) === fold(it.de.slice(4))) return { ok: false, note: 'The article is missing: „' + it.de + '“. Always learn nouns with their article.' };
  return { ok: false, note: '' };
}
const correctOf = (it, m) => m === 'mean' ? it.en : (m === 'rev' || m === 'type') ? it.de : m === 'gap' ? it.gap : it.a;
const promptOf = (it, m) => m === 'mean' ? 'What does „' + it.de + '“ mean?' : (m === 'rev' || m === 'type') ? 'German word for “' + it.en + '”' : m === 'gap' ? it.ex : it.q;

/* ---------- recording ---------- */
function record(it, ok, given) {
  const p = S.prog[it.id] || { box: 0, right: 0, wrong: 0, first: TODAY, lvl: S.level };
  const firstToday = p.lastDay !== TODAY;
  if (ok) { p.right++; if (firstToday) { p.box = Math.min(p.box + 1, 6); p.due = addDays(TODAY, GAPS[p.box]); } }
  else {
    p.wrong++; p.box = 0; p.due = addDays(TODAY, 1); p.lastWrong = given || '(empty)'; p.wrongDay = TODAY;
    const l = log(); if (!l.mistakes.includes(it.id)) l.mistakes.push(it.id);
  }
  if (p.box >= LEARNED && !p.learned) p.learned = TODAY;
  p.lastDay = TODAY; S.prog[it.id] = p; save();
}


/* ---------- sound: chimes (Web Audio) + German voice (speech synthesis) ---------- */
const SOUND_KEY = 'd3:sound';
let soundOn = true; try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) {}
let actx = null;
function tone(freq, start, dur, type, vol) {
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + start;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
}
function chime(ok) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    if (ok) { tone(784, 0, 0.18, 'sine', 0.22); tone(1175, 0.09, 0.32, 'sine', 0.2); }        // bright two-note "ding"
    else { tone(220, 0, 0.22, 'triangle', 0.25); tone(165, 0.12, 0.32, 'triangle', 0.22); }  // soft low "bonk"
  } catch (e) {}
}
const synth = window.speechSynthesis || null;
let deVoice = null;
function pickVoice() {
  if (!synth) return;
  const vs = synth.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang));
  const score = v => (/de-DE/i.test(v.lang) ? 4 : 0) + (/google|premium|enhanced|natural|neural|anna|helena|katja|petra/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  deVoice = vs.sort((a, b) => score(b) - score(a))[0] || null;
}
if (synth) { pickVoice(); try { synth.addEventListener('voiceschanged', pickVoice); } catch (e) { synth.onvoiceschanged = pickVoice; } }
const canSpeak = () => !!(synth && deVoice);
function deviceSpeak(text) {
  if (!synth || !text) return;
  if (!deVoice) pickVoice();
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = deVoice ? deVoice.lang : 'de-DE'; if (deVoice) u.voice = deVoice; u.rate = 0.92 * V.rate;
    synth.speak(u);
  } catch (e) {}
}

/* natural voices: Piper running in the browser */
const VOICES = [
  ['device', 'Device voice', 'Instant. Sound depends on your phone or computer.', 0],
  ['de_DE-thorsten-medium', 'Thorsten', 'Male · clear and natural', 63],
  ['de_DE-kerstin-low', 'Kerstin', 'Female · calm', 63],
  ['de_DE-ramona-low', 'Ramona', 'Female · bright', 63],
  ['de_DE-karlsson-low', 'Karlsson', 'Male · deeper', 63],
  ['de_DE-eva_k-x_low', 'Eva', 'Female · smallest download, simpler sound', 21],
];
const ENGINE_MB = 29, VKEY = 'd3:voice', SAMPLE = 'Wenn ich mehr Zeit hätte, würde ich öfter Deutsch üben.';
let V = { id: 'device', rate: 1, read: true };
try { Object.assign(V, JSON.parse(localStorage.getItem(VKEY) || '{}')); } catch (e) {}
if (!VOICES.some(v => v[0] === V.id)) V.id = 'device';
const saveV = () => { try { localStorage.setItem(VKEY, JSON.stringify(V)); } catch (e) {} };
let piperId = null, piperP = null, piperOK = false, playing = null, speakSeq = 0;
const wavCache = new Map();
function audioCtx() { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
let progressHook = null;
function loadPiper(id, onProgress) {
  if (onProgress) progressHook = onProgress;
  if (piperId === id && piperP) return piperP;
  piperId = id; piperOK = false;
  const p = import('./vendor/piper/d3-voice.js').then(m => m.Voice.load(id, pr => progressHook && progressHook(pr)));
  piperP = p;
  p.then(() => { if (piperId === id) piperOK = true; progressHook = null; vstatus(); },
         err => { if (piperId === id) { piperId = null; piperP = null; } progressHook = null; vstatus('Couldn’t load that voice (' + (err && err.message || 'network error') + '). Using the device voice for now.'); });
  return p;
}
async function piperBuffer(id, text) {
  const key = id + '|' + V.rate + '|' + text;
  if (wavCache.has(key)) return wavCache.get(key);
  const voice = await loadPiper(id);
  if (voice.id !== id) throw new Error('voice changed');
  const pcm = await voice.synth(text, V.rate);
  const c = audioCtx(), buf = c.createBuffer(1, pcm.length, voice.sampleRate);
  buf.copyToChannel(pcm, 0);
  wavCache.set(key, buf); if (wavCache.size > 60) wavCache.delete(wavCache.keys().next().value);
  return buf;
}
function stopAudio() { speakSeq++; if (synth) synth.cancel(); if (playing) { try { playing.stop(); } catch (e) {} playing = null; } }
function playBuffer(buf) {
  const c = audioCtx(), src = c.createBufferSource();
  src.buffer = buf; src.connect(c.destination); src.start(); playing = src;
}
async function speak(text, opts = {}) {
  if (!text) return;
  const id = opts.voice || V.id;
  stopAudio(); const my = speakSeq;
  if (id === 'device' || (!opts.wait && !(piperOK && piperId === id))) {   // natural voice not ready yet → device voice meanwhile
    deviceSpeak(text);
    if (id !== 'device' && !piperP) loadPiper(id);
    return;
  }
  try { const buf = await piperBuffer(id, text); if (my === speakSeq) playBuffer(buf); }
  catch (e) {
    if (my !== speakSeq) return;
    const name = (VOICES.find(v => v[0] === id) || [])[1] || 'This voice';
    if (opts.preview) vstatus(name + ' couldn’t play on this device (' + (e && e.message || 'unknown error') + ').');
    else deviceSpeak(text);
  }
}

/* voice settings dialog */
function vstatus(msg) {
  const el = $('#vstat'); if (!el) return;
  if (msg) { el.textContent = msg; return; }
  const v = VOICES.find(x => x[0] === V.id);
  el.textContent = V.id === 'device' ? (synth ? 'Using your device’s German voice.' : 'Your browser has no built-in voice. Pick a natural voice.')
    : piperOK && piperId === V.id ? v[1] + ' is ready. Downloaded voices stay on this device.' : 'Loading ' + v[1] + ' …';
}
function renderVoices() {
  $('#vlist').innerHTML = VOICES.map(([id, n, d, mb]) =>
    '<label class="vopt"><input type="radio" name="voice" value="' + id + '"' + (id === V.id ? ' checked' : '') + '>' +
    '<span class="vtx"><b>' + n + '</b><span>' + d + (mb ? ' · first use about ' + (mb + ENGINE_MB) + ' MB' : '') + '</span></span>' +
    '<button type="button" class="ghost vprev" data-pv="' + id + '" aria-label="Preview ' + n + '">' + SPEAKER + '</button></label>').join('');
  $('#vrate').value = V.rate; $('#vrateo').textContent = V.rate.toFixed(2).replace(/0$/, '') + '×';
  $('#vread').checked = V.read; $('#vfx').checked = soundOn;
  vstatus();
}
function progressTo(bar) {
  const parts = {};
  return pr => {
    if (!pr || !pr.total) return; parts[pr.part] = pr;
    const got = Object.values(parts).reduce((a, p) => a + p.loaded, 0), tot = Object.values(parts).reduce((a, p) => a + p.total, 0);
    const pct = Math.round(got / tot * 100); bar.hidden = false; bar.value = pct;
    vstatus('Downloading voice … ' + pct + '% of ' + Math.round(tot / 1e6) + ' MB');
    if (got >= tot) setTimeout(() => { bar.hidden = true; }, 600);
  };
}
async function preview(id) {
  audioCtx();
  if (id === 'device') { deviceSpeak(SAMPLE); return; }
  if (!(piperOK && piperId === id)) { vstatus('Loading ' + VOICES.find(v => v[0] === id)[1] + ' … the first time takes a moment.'); loadPiper(id, progressTo($('#vbar'))); }
  await speak(SAMPLE, { voice: id, wait: true, preview: true });
}
// The full correct German to read aloud for an exercise
function spoken(it, m) {
  if (it.say) return it.say;
  const strip = t => t.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  if (it.k === 'v') return it.de + '. ' + (it.ex ? strip(it.ex.replace('___', it.gap)) : '');
  const a = it.a;
  if (/[.!?]$/.test(a.trim()) && a.trim().split(/\s+/).length >= 3) return a;     // full-sentence answers
  let q = it.q;
  if (q.includes('→')) q = q.split('→').pop();                                     // transformation: read the result part
  q = q.replace(/^[^:]{0,40}:\s*(?=[A-ZÄÖÜ])/, '');                                // drop task labels like "Bilde das Passiv:"
  return strip(q.replace('___', a));
}
function setSound(on) {
  soundOn = on; try { localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch (e) {}
  if (!on) stopAudio();
  const b = $('#snd'); if (b) { b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'; }
}
const SPEAKER = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/* ---------- quiz ---------- */
let run = null;
let pending = null;
function start(k) {
  if (!S.level) { $('#pick').showModal(); return; }
  if (loadedLevel !== S.level) { pending = k; $('#today').textContent = 'One moment – loading today’s exercises …'; return; }
  const q = build(k);
  if (!q.length) { $('#today').textContent = 'Nothing left for this dose today – fresh exercises arrive tomorrow morning.'; return; }
  const s = SESS.find(x => x.k === k);
  run = { k, s, q, i: 0, right: 0, wrong: 0, retries: {}, t0: Date.now(), end: Date.now() + MIN * 60000, timeUp: false };
  $('#home').hidden = true; $('#quiz').hidden = false;
  $('#qname').textContent = s.name; $('#qlvl').textContent = S.level;
  run.tick = setInterval(tick, 1000); tick(); show(); window.scrollTo({ top: 0 });
}
function tick() {
  if (!run) return; const left = Math.max(0, run.end - Date.now());
  $('#clock').textContent = Math.floor(left / 60000) + ':' + pad(Math.floor(left / 1000) % 60);
  $('#clock').classList.toggle('low', left < 60000); $('#tbar').style.width = (left / (MIN * 600)) + '%';
  if (left <= 0 && !run.timeUp) { run.timeUp = true; if (!run.cur || run.answered) finish(true); }
}
const gapHtml = s => esc(s).replace('___', '<span class="gap">?</span>');
function show() {
  if (run.timeUp || run.i >= run.q.length) { finish(true); return; }
  const it = run.q[run.i], m = mode(it); run.cur = { it, m }; run.answered = false; run.opts = null;
  $('#qcount').textContent = (run.i + 1) + ' / ' + run.q.length;
  let h = '<span class="tag">' + (it.k === 'v' ? 'Vocabulary' : 'Grammar') + (it.topic ? ' · ' + esc(it.topic) : '') + (run.retries[it.id] ? ' <span class="rep">· again</span>' : '') + '</span>';
  const optBtns = () => '<div class="opts">' + run.opts.map((o, j) => '<button data-o="' + j + '"><kbd>' + (j + 1) + '</kbd>' + esc(o) + '</button>').join('') + '</div>';
  if (m === 'mean' || m === 'rev') {
    run.opts = options(it, m);
    h += m === 'mean' ? '<p class="ask">What does this mean?</p><p class="big">' + esc(it.de) + '</p>' + (it.note ? '<p class="hint">' + esc(it.note) + '</p>' : '')
                      : '<p class="ask">How do you say this in German?</p><p class="big">' + esc(it.en) + '</p>';
    h += optBtns();
  } else if (m === 'mc') {
    run.opts = shuffle(it.opts);
    h += '<p class="ask">Choose the right answer.</p><p class="sent">' + gapHtml(it.q) + '</p>' + optBtns();
  } else {
    if (m === 'gap') h += '<p class="ask">Fill the gap with the right form.</p><p class="sent">' + gapHtml(it.ex) + '</p><p class="hint">' + esc(it.en) + '</p>';
    else if (m === 'type') h += '<p class="ask">Type the German word' + (/^(der|die|das) /.test(it.de) ? ' with its article' : '') + '.</p><p class="big">' + esc(it.en) + '</p>';
    else h += '<p class="ask">Type the answer.</p><p class="sent">' + gapHtml(it.q) + '</p>';
    h += '<form class="typ" id="tf"><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button class="solid">Check</button></form>';
    h += '<div class="uml">' + ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => '<button type="button" data-u="' + c + '">' + c + '</button>').join('') + '</div>';
  }
  h += '<div id="fb"></div>';
  $('#card').innerHTML = h;
  const ti = $('#ti'); if (ti) ti.focus();
}
function explain(it, m, given, ok) {
  const de = GERMAN_UI(S.level);
  let h = '';
  if (!ok && given) {
    if (it.why && it.why[given]) h += '<p class="why">' + (de ? 'Warum nicht „' : 'Why not „') + esc(given) + '“? ' + esc(it.why[given]) + '</p>';
    else if (m === 'mean') { const v = vocab().find(x => x.en === given); if (v) h += '<p class="why">„' + esc(given) + '“ = ' + esc(v.de) + '.</p>'; }
    else if (m === 'rev') { const v = vocab().find(x => x.de === given); if (v) h += '<p class="why">' + esc(given) + ' = „' + esc(v.en) + '“.</p>'; }
  }
  if (it.k === 'v') {
    h += '<p class="muted">' + esc(it.de) + (it.pl ? ' · pl. ' + esc(it.pl) : '') + ' — ' + esc(it.en) + (it.note ? ' · ' + esc(it.note) : '') + '</p>';
    if (it.ex && m !== 'gap') h += '<p class="muted">' + esc(it.ex.replace('___', it.gap)) + '</p>';
  } else if (it.ex) h += '<p>' + esc(it.ex) + '</p>';
  return h;
}
function claudePrompt(it, m, given) {
  const correct = correctOf(it, m), de = GERMAN_UI(S.level);
  return 'I’m learning German (CEFR level ' + S.level + ') with D³ Daily Dose of Deutsch and got this exercise wrong.\n\n' +
    'Exercise: ' + promptOf(it, m) + '\nMy answer: ' + (given || '(nothing)') + '\nCorrect answer: ' + correct + '\n\n' +
    'Please explain briefly why my answer is wrong and why the correct answer is right, name the grammar rule, and give me 2 more example sentences. ' +
    (de ? 'Explain in simple German and translate key words into English.' : 'Explain in simple English.');
}
function answer(given, ok, extra) {
  if (run.answered) return; run.answered = true;
  const { it, m } = run.cur; record(it, ok, given);
  if (ok) run.right++;
  else { run.wrong++; const r = run.retries[it.id] || 0; if (r < 2) { run.retries[it.id] = r + 1; run.q.splice(Math.min(run.i + 4, run.q.length), 0, it); } }
  const correct = correctOf(it, m), say = spoken(it, m);
  run.say = say; chime(ok); if (soundOn && V.read) speak(say);
  let h = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Richtig!' : 'Not quite.') + '</b>';
  if (!ok) h += '<p>Correct: <span class="hl">' + esc(correct) + '</span></p>';
  if (extra) h += '<p>' + esc(extra) + '</p>';
  if (synth || V.id !== 'device') h += '<p class="say"><button class="ghost listen" type="button" id="lis" aria-label="Listen again">' + SPEAKER + '</button><span lang="de">' + esc(say) + '</span></p>';
  h += explain(it, m, given, ok);
  if (!ok) {
    const q = claudePrompt(it, m, given);
    h += '<div class="askc"><a href="https://claude.ai/new?q=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Ask Claude why ↗</a><button class="ghost" type="button" id="cpq">Copy question</button></div>';
    run.lastPrompt = q;
  }
  h += '</div><div class="next"><span class="muted">' + (ok ? '' : 'This one comes back in a moment, and again tomorrow. ') + 'Enter = next</span><button class="solid" id="nx">Next</button></div>';
  $('#fb').innerHTML = h; $('#nx').focus();
  stats();
}
function pick(j) {
  const { it, m } = run.cur, given = run.opts[j], correct = correctOf(it, m), ok = given === correct;
  document.querySelectorAll('[data-o]').forEach((b, k) => { if (run.opts[k] === correct) b.classList.add('right'); else if (k === j) b.classList.add('wrong'); b.disabled = true; });
  answer(given, ok, '');
}
function next() { run.i++; if (run.timeUp) { finish(true); return; } show(); }
function finish(complete) {
  if (!run) return; clearInterval(run.tick); stopAudio();
  const l = log(), mins = Math.round((Date.now() - run.t0) / 60000), prev = l[run.k] || { right: 0, wrong: 0, mins: 0 };
  l[run.k] = { done: complete || prev.done || false, right: prev.right + run.right, wrong: prev.wrong + run.wrong, mins: prev.mins + mins }; save();
  const tot = run.right + run.wrong, pct = tot ? Math.round(run.right / tot * 100) : 0, left = SESS.filter(s => !(peekLog()[s.k] || {}).done).length;
  $('#card').innerHTML = '<div class="sum"><span class="tag">' + esc(run.s.name) + (complete ? ' · done' : ' · stopped') + '</span><p class="big">' + run.right + ' / ' + tot + ' right</p><p class="muted">' + pct + '% · ' +
    (run.wrong ? run.wrong + ' mistake' + (run.wrong > 1 ? 's' : '') + ' saved to your notebook. ' : '') + (left ? left + ' dose' + (left > 1 ? 's' : '') + ' left today.' : 'All three doses done today. Bis morgen!') +
    '</p><div class="next" style="justify-content:center"><button class="solid" id="homeb">Back to today</button></div></div>';
  $('#clock').textContent = '0:00'; run = null; stats();
}
function home() { $('#quiz').hidden = true; $('#home').hidden = false; render(); }

/* ---------- overview ---------- */
function streak() {
  const has = d => Object.values(S.logs[d] || {}).some(l => SESS.some(s => l[s.k] && l[s.k].done));
  let n = 0, d = TODAY; if (!has(d)) d = addDays(d, -1); while (has(d)) { n++; d = addDays(d, -1); } return n;
}
function stats() {
  const mine = Object.entries(S.prog).filter(([id]) => id.startsWith(S.level + '-')).map(([, p]) => p);
  const learned = mine.filter(p => p.box >= LEARNED).length, open = mine.filter(p => p.wrong > 0 && p.box < 3).length;
  const due = [...bank.values()].filter(i => isDue(i.id)).length, fresh = [...bank.values()].filter(i => !P(i.id)).length;
  $('#stats').innerHTML = [[streak(), 'day streak'], [due, 'due today'], [fresh, 'new waiting'], [open, 'open mistakes', 'hot'], [learned, 'learned']]
    .map(([n, t, c]) => '<div class="stat ' + (c || '') + '"><b>' + n + '</b><span>' + t + '</span></div>').join('');
}
function render() {
  $('#levels').innerHTML = LEVELS.map(([l, n]) => '<button aria-pressed="' + (l === S.level) + '" data-l="' + l + '" title="' + n + '">' + l + '</button>').join('');
  $('#today').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (S.level ? ' · Level ' + S.level : '');
  const l = peekLog(); $('#pack').dataset.level = S.level || '';
  $('#pack').innerHTML = SESS.map((s, i) => {
    const r = l[s.k], done = r && r.done;
    return '<div class="cell' + (done ? ' done' : '') + '">' +
      (done ? '<div class="hole" aria-hidden="true">✓</div>' : '<button class="cap" style="--c:' + s.c + '" data-s="' + s.k + '" aria-label="Start dose ' + (i + 1) + ': ' + s.name + '"><span></span></button>') +
      '<h3>' + (i + 1) + ' · ' + s.name + '</h3><p>' + s.desc + '</p>' +
      (done ? '<p class="res">' + r.right + ' / ' + (r.right + r.wrong) + ' right</p><button class="ghost go" data-s="' + s.k + '">Again</button>'
            : '<button class="solid go" data-s="' + s.k + '">' + (r ? 'Continue' : 'Take it') + '</button>') + '</div>';
  }).join('');
  stats();
  const mis = Object.entries(S.prog).filter(([id, p]) => id.startsWith(S.level + '-') && p.wrong > 0 && p.box < 3)
    .sort((a, b) => (b[1].wrongDay || '').localeCompare(a[1].wrongDay || '')).slice(0, 40);
  $('#mis').innerHTML = mis.length ? mis.map(([id, p]) => {
    const it = bank.get(id); if (!it) return '';
    const prompt = it.k === 'v' ? it.de + ' — ' + it.en : it.q, ans = it.k === 'v' ? '' : it.a;
    return '<li><span class="p">' + esc(prompt) + '</span><span class="c">' + p.wrong + '× wrong</span><span>' + (ans ? '<span class="a">' + esc(ans) + '</span> · ' : '') +
      '<span class="y">' + esc(p.lastWrong) + '</span></span><span class="c">back on ' + esc(p.due.slice(8) + '.' + p.due.slice(5, 7) + '.') + '</span></li>';
  }).join('') : '<li class="muted">No mistakes yet at ' + esc(S.level || '') + '. Take your first dose!</li>';
}
async function setLevel(l) {
  if (run) return; S.level = l; save(); render(); await loadLevel(l); render();
  if (pending && loadedLevel === S.level) { const k = pending; pending = null; start(k); }
}

/* ---------- backup / export ---------- */
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
$('#bk').addEventListener('click', () => { try { download('d3-backup-' + TODAY + '.json', JSON.stringify({ app: 'd3', v: 1, saved: TODAY, ...S }), 'application/json'); note('Backup downloaded.'); } catch (e) { note('Download not possible here.'); } });
$('#rs').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const d = JSON.parse(await f.text()); if (d.app !== 'd3' || typeof d.prog !== 'object') throw 0;
    S = { level: d.level || S.level, prog: d.prog || {}, logs: d.logs || {} }; save(); await setLevel(S.level || 'B1'); note('Backup restored.');
  } catch (err) { note('That file isn’t a D³ backup.'); }
  e.target.value = '';
});
$('#csv').addEventListener('click', async () => {
  const rows = [['Level', 'Type', 'Topic', 'German / exercise', 'Answer', 'Meaning / rule', 'Status', 'Stage', 'Right', 'Wrong', 'Last wrong answer', 'Next review', 'Learned on', 'First seen']];
  const all = new Map();
  for (const [l] of LEVELS) { if (!Object.keys(S.prog).some(id => id.startsWith(l + '-'))) continue; await loadLevel(l); for (const [k, v] of bank) all.set(k, v); }
  await loadLevel(S.level);
  for (const [id, p] of Object.entries(S.prog)) {
    const it = all.get(id); if (!it) continue;
    const st = p.box >= LEARNED ? 'learned' : p.wrong > 0 && p.box < 3 ? 'mistake – repeat' : 'learning';
    rows.push([id.slice(0, 2), it.k === 'v' ? 'Vocabulary' : 'Grammar', it.topic || '', it.k === 'v' ? it.de + (it.pl ? ' (pl. ' + it.pl + ')' : '') : it.q, it.k === 'v' ? it.de : it.a, it.k === 'v' ? it.en : (it.ex || ''), st, p.box, p.right, p.wrong, p.lastWrong || '', p.due, p.learned || '', p.first || '']);
  }
  try { download('d3-learning-log-' + TODAY + '.csv', '﻿' + rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n'), 'text/csv'); note('Learning log downloaded.'); }
  catch (e) { note('Download not possible here.'); }
  render();
});

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const lv = e.target.closest('[data-l]'); if (lv) { setLevel(lv.dataset.l); const d = $('#pick'); if (d.open) d.close(); return; }
  const s = e.target.closest('[data-s]'); if (s) { start(s.dataset.s); return; }
  if (e.target.closest('#homeb')) { home(); return; }
  if (e.target.closest('#nx')) { stopAudio(); next(); return; }
  if (e.target.closest('#lis')) { audioCtx(); speak(run && run.say, { wait: true }); return; }
  if (e.target.closest('#vset')) { renderVoices(); $('#voicedlg').showModal(); return; }
  if (e.target.closest('#vclose')) { $('#voicedlg').close(); return; }
  const pv = e.target.closest('[data-pv]'); if (pv) { e.preventDefault(); preview(pv.dataset.pv); return; }
  if (e.target.closest('#snd')) { setSound(!soundOn); return; }
  if (e.target.closest('#cpq')) { navigator.clipboard.writeText(run ? run.lastPrompt : '').then(() => { e.target.textContent = 'Copied'; }, () => { e.target.textContent = 'Copy failed'; }); return; }
  const u = e.target.closest('[data-u]'); if (u) { const ti = $('#ti'); if (ti && !ti.disabled) { const a = ti.selectionStart, b = ti.selectionEnd; ti.value = ti.value.slice(0, a) + u.dataset.u + ti.value.slice(b); ti.focus(); ti.setSelectionRange(a + 1, a + 1); } return; }
  const o = e.target.closest('[data-o]'); if (o && run && !run.answered) pick(+o.dataset.o);
});
document.addEventListener('submit', e => {
  e.preventDefault(); if (!run || run.answered) return;
  const v = $('#ti').value, r = judge(v, accepts(run.cur.it, run.cur.m), run.cur.it, run.cur.m); $('#ti').disabled = true; answer(v, r.ok, r.note);
});
document.addEventListener('keydown', e => {
  if (!run) return;
  if (run.answered && e.key === 'Enter' && !e.target.closest('button,a')) { e.preventDefault(); next(); return; }
  if (!run.answered && run.opts && /^[1-4]$/.test(e.key) && e.target.id !== 'ti') pick(+e.key - 1);
});
$('#quit').addEventListener('click', () => { if (run) finish(false); });
$('.logo').addEventListener('click', e => { e.preventDefault(); if (!run) home(); });

/* ---------- boot ---------- */
$('#pick').addEventListener('cancel', e => { if (!S.level) e.preventDefault(); });
$('#lvgrid').innerHTML = LEVELS.map(([l, n, d]) => '<button data-l="' + l + '"><b>' + l + '</b><strong>' + n + '</strong><span>' + d + '</span></button>').join('');
document.addEventListener('change', e => {
  if (e.target.name === 'voice') { V.id = e.target.value; saveV(); if (V.id !== 'device') { audioCtx(); loadPiper(V.id, progressTo($('#vbar'))); } vstatus(); }
  if (e.target.id === 'vread') { V.read = e.target.checked; saveV(); }
  if (e.target.id === 'vfx') setSound(e.target.checked);
});
document.addEventListener('input', e => { if (e.target.id === 'vrate') { V.rate = +e.target.value; saveV(); $('#vrateo').textContent = V.rate.toFixed(2).replace(/0$/, '') + '×'; } });
render(); setSound(soundOn);
if (V.id !== 'device') setTimeout(() => loadPiper(V.id), 800);   // voice is cached after the first download
if (S.level) setLevel(S.level);
else { try { $('#pick').showModal(); } catch (e) { setLevel('B1'); } }
}
