'use strict';
{
const $ = i => document.getElementById(i);
const el = (t, p = {}, ...kids) => { const e = Object.assign(document.createElement(t), p); e.append(...kids); return e; };

// ---------- Theka parser: bol -> [dayan stroke, bayan stroke]
const BOL = {
  dha: ['na', 'ge'], dhin: ['tin', 'gd'], dhi: ['tin', 'gd'], din: ['tun', 'gd'], dhum: ['tun', 'go'], dhet: ['te', 'gd'],
  na: ['na'], ta: ['na'], tin: ['tin'], tu: ['tun'], tun: ['tun'], di: ['tun'], ti: ['te'], te: ['te'], ra: ['re'], re: ['re'],
  ge: [, 'go'], ga: [, 'go'], ghe: [, 'go'], ka: [, 'ke'], ke: [, 'ke'], ki: [, 'ka'], kat: [, 'ke'], '-': []
};
const CLOSED = /(TiRaKiTa|KiTa|TiTa|KaTa)$/;
function word(w) {
  const m = w.match(/^(.+?)(\/2)?$/), text = m[1], syl = text.match(/-|[A-Z]?[a-z]+/g) || [];
  if (syl.join('') !== text) throw w;
  return { word: text, len: m[2] ? .5 : 1, hits: syl.map((s, i) => {
    const b = BOL[s.toLowerCase()]; if (!b) throw s;
    return CLOSED.test(text) && i === syl.length - 1 ? ['tak'] : b; }) };
}
function parse(src) {
  const beats = [], vibs = []; let tali = 2;
  for (const [vi, part] of src.trim().split('|').entries()) {
    const w = part.trim().split(/\s+/).filter(Boolean); if (!w.length) continue;
    const mark = /^(X|\d)$/i.test(w[0]) ? w.shift().toUpperCase() : vi ? String(tali) : 'X';
    if (mark > '0' && mark <= '9') tali = +mark + 1;
    if (!w.length) continue;
    vibs.push({ mark, start: beats.length, n: w.length });
    beats.push(...w.map(word));
  }
  if (!beats.length) throw '';
  return { beats, vibs };
}
const metro = n => ({ metro: true, vibs: [{ mark: 'X', start: 0, n }], beats: Array.from({ length: n }, (_, i) => ({ word: String(i + 1), len: 1, hits: [[]] })) });

// ---------- State. Old saved settings still load: new keys fall back to DEF
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SWAR = 'S r R g G m M P d D n N'.split(' ');
// Just-intonation cents for each swar, so strings lock with Sa
const JI = [0, 112, 204, 316, 386, 498, 590, 702, 814, 884, 1018, 1088];
const INST = [['tabla', 'Tabla'], ['tan', 'Tanpura 1'], ['tan2', 'Tanpura 2'], ['sur', 'Sur peti'], ['sw', 'Swarmandal'], ['man', 'Manjira'], ['clk', 'Click']];
const EQF = [60, 150, 400, 1000, 2400, 6000, 12000];
const EQS = { Flat: [0, 0, 0, 0, 0, 0, 0], 'Phone speaker': [-6, 4, 5, 1, 2, 1, 0], 'More bass': [5, 4, 1, 0, 0, 0, 0], 'Room for the voice': [1, 1, -1, -3, -3, 0, 1], Bright: [0, 0, 0, 1, 3, 4, 3], Warm: [1, 3, 2, 0, -2, -4, -5] };
const DEF = {
  bpm: 80, taal: 'Teentaal', style: 'Auto', custom: 'X Dha Dhin Na Ge|0 Tin Na Ke Na', sa: 49, cents: 0, tabTo: 0, vary: 0, ending: 'cut', lead: false,
  ramp: 0, rampN: 1, rampMax: 300, first: 7, second: -1, tanS: 50, first2: 11, second2: -1, tan2S: 46,
  tablaOn: true, tanOn: true, tan2On: false, surOn: false, swOn: true, manOn: false, clkOn: true,
  tablaV: 80, tanV: 60, tan2V: 50, surV: 30, swV: 60, manV: 45, clkV: 60, tablaP: 0, tanP: -25, tan2P: 35, surP: 0, swP: 15, manP: 20, clkP: 0,
  raag: 'Yaman', swNotes: 'S R G M P D N', swEvery: 0, swSpeed: 10, eq: [...EQS.Flat], click: '', boost: false, bright: 60
};
const RANGE = { bpm: [10, 700], sa: [45, 64], cents: [-50, 50], tabTo: [-12, 7], vary: [0, 4], ramp: [0, 10], rampN: [1, 8], rampMax: [10, 700], first: [0, 11], second: [-1, 11], tanS: [25, 110], first2: [0, 11], second2: [-1, 11], tan2S: [25, 110], swEvery: [0, 25], swSpeed: [3, 24], bright: [0, 100] };
function clean(o) { // saved, imported or older settings: unknown keys dropped, numbers kept in range
  const c = { ...DEF, eq: [...DEF.eq] };
  for (const k in DEF) {
    const v = o?.[k]; if (typeof v !== typeof DEF[k]) continue;
    if (k === 'eq') { if (Array.isArray(v) && v.length === 7 && v.every(Number.isFinite)) c.eq = v.map(x => Math.max(-12, Math.min(12, x))); }
    else if (typeof v === 'number') { const [a, b] = RANGE[k] || (/V$/.test(k) ? [0, 100] : [-100, 100]); if (Number.isFinite(v)) c[k] = Math.max(a, Math.min(b, Math.round(v))); }
    else c[k] = typeof v === 'string' ? v.slice(0, 2000) : v;
  }
  if (!RAAGS.some(r => r.name === c.raag)) c.raag = 'Yaman';
  return c;
}
let over, tone = [];
let S = clean(), presets = [], favs = [], log = {}, goal = 30, at = -1;
let T, curStyle, playing = false, ctx, out, bus = {}, pan = {}, eqN = [], tap, live = new Set(), ring = {};
let beat = 0, nextBeat = 0, cycle = 0, plk = [], nextStrum = 0, queue = [], sur = null, wantFill = false, seq = null, last = 0, session = 0, runId = 0;
const store = () => { try { localStorage.setItem('riyaz', JSON.stringify({ S, presets, favs, log, goal })); } catch {} };
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// ---------- Sounds: tabla recordings (CC0); strings, manjira and clicks made for this app. See README
const TAB = 279.3; // the recorded dayan's Sa, in Hz
const STR = { 34: 58.270, 38: 73.416, 42: 92.499, 46: 116.541, 50: 146.832, 54: 184.997, 58: 233.082, 62: 293.665, 66: 369.994 };
const SWS = { 55: 195.998, 62: 293.669, 69: 439.997, 76: 659.237, 83: 987.697, 90: 1479.739 };
const GAIN = { na: .75, tin: .92, tun: .6, te: .65, re: .65, tak: .65, ge: .7, gd: .75, go: .66, ke: .7, ka: .48 };
const buf = {}; let loading;
function load() {
  // Browsers change pitch by drawing straight lines between samples, which dulls the attack.
  // Decoding the drums at 96 kHz gives twice the points, so they stay crisp
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, at = hz => { try { return new OAC(1, 1, hz); } catch { return new OAC(1, 1, 44100); } };
  const fine = at(96000), norm = at(48000);
  const get = async (k, file) => {
    if (buf[k]) return;
    const res = await fetch('sounds/' + file + '?v=5'); if (!res.ok) throw Error(file);
    const b = await res.arrayBuffer(); buf[k] = await new Promise((y, n) => (/wav$/.test(file) ? fine : norm).decodeAudioData(b, y, n));
  };
  return loading = Promise.all([
    ...[...Object.keys(GAIN), 'mo', 'mc', 'wood', 'beep'].map(k => get(k, k + '.wav')),
    ...Object.keys(STR).map(k => get('t' + k, 't' + k + '.mp3')), ...Object.keys(STR).filter(k => k >= 42).map(k => get('u' + k, 'u' + k + '.mp3')), ...Object.keys(SWS).map(k => get('s' + k, 's' + k + '.mp3'))
  ]).catch(e => { loading = null; throw e; });
}
const ready = () => loading || load();
function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  out = ctx.createGain(); let n = out;
  eqN = EQF.map((f, i) => { const b = ctx.createBiquadFilter(); b.type = i === 0 ? 'lowshelf' : i === 6 ? 'highshelf' : 'peaking'; b.frequency.value = f; b.Q.value = 1; n = n.connect(b); return b; });
  tap = ctx.createDynamicsCompressor(); tap.threshold.value = -1.5; tap.knee.value = 0; tap.ratio.value = 20; tap.attack.value = .002; tap.release.value = .12;
  n.connect(tap); tap.connect(ctx.destination);
  const rev = ctx.createConvolver(), wet = ctx.createGain(), ir = ctx.createBuffer(2, ctx.sampleRate * 1.1 | 0, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { y += .35 * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-i / ctx.sampleRate / .2); } }
  rev.buffer = ir; wet.gain.value = .07; rev.connect(wet).connect(out);
  for (const [k] of INST) {
    bus[k] = ctx.createGain(); let e = bus[k];
    if (ctx.createStereoPanner) { pan[k] = ctx.createStereoPanner(); e = e.connect(pan[k]); }
    if (/^tan/.test(k)) for (let i = 0; i < 2; i++) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .6; tone.push(f); e = e.connect(f); }
    e.connect(out); if (k !== 'clk') e.connect(rev);
  }
  // The bayan plays clean. "Phone speaker boost" mixes in overtones, since a phone can't play 90 Hz
  const shape = f => { const w = ctx.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = f(i / 512 - 1); w.curve = c; w.oversample = '2x'; return w; };
  const pass = (type, f) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = .5; return b; };
  bus.bayan = ctx.createGain(); over = ctx.createGain(); bus.bayan.connect(bus.tabla);
  bus.bayan.connect(shape(x => Math.tanh(5 * x + .6) - Math.tanh(.6))).connect(pass('highpass', 190)).connect(pass('lowpass', 800)).connect(over).connect(bus.tabla);
  mix();
}
async function wake() { if (!ctx) init(); ctx.resume(); await ready(); await ctx.resume(); }
const LEVEL = { tabla: .62, tan: 1.05, tan2: 1.05, sur: .6, sw: .7, man: .75, clk: .7 };
function mix() {
  if (!ctx) return; const t = ctx.currentTime;
  for (const [k] of INST) { bus[k].gain.setTargetAtTime(S[k + 'On'] ? (S[k + 'V'] / 100) ** 1.6 * LEVEL[k] : 0, t, .03); pan[k]?.pan.setTargetAtTime(S[k + 'P'] / 100, t, .03); }
  over.gain.setTargetAtTime(S.boost ? .3 : 0, t, .03); for (const f of tone) f.frequency.setTargetAtTime(1200 * 9 ** (S.bright / 100), t, .03);
  eqN.forEach((b, i) => b.gain.setTargetAtTime(S.eq[i], t, .03));
}
const hz = (m, c = 0) => 440 * 2 ** ((m - 69 + (S.cents + c) / 100) / 12);
const tablaHz = () => { let f = hz(S.sa + (S.tabTo > 0 ? S.tabTo : 0)); const lo = S.tabTo < 0 ? 139 : 197; while (f < lo) f *= 2; while (f >= lo * 2) f /= 2; return f; };
function fire(b, to, t, rate, gain, p = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain;
  let e = s.connect(g); if (p && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = p; e = e.connect(q); } e.connect(to);
  s.start(t); const o = { s, g, t }; live.add(o); s.onended = () => live.delete(o); return o;
}
function strike([d, b], t, v) {
  const hum = () => v * (.92 + Math.random() * .14), off = 1 + (Math.random() - .5) * .004, r = tablaHz() / TAB;
  // A new stroke on the same drum cuts off the old one, as a hand would
  const choke = (k, o, tau) => { const p = ring[k]; if (p && p.t < t) p.g.gain.setTargetAtTime(0, t, tau); ring[k] = o; };
  if (d) choke('d', fire(buf[d], bus.tabla, t, off * r, hum() * GAIN[d], .15), /te|re|tak/.test(d) ? .015 : .035);
  if (b) choke('b', fire(buf[b], bus.bayan, t, off * r ** .3, hum() * GAIN[b]), /k/.test(b) ? .025 : .045);
}
const near = (set, m) => +Object.keys(set).reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
// Plays swar `n` (semitones from Sa, may be negative) from the nearest rendered string
function pluck(kind, n, t, gain, p = 0, extra = 0) {
  const set = kind === 't' ? STR : SWS, m = S.sa + n, k = near(set, m), pc = (n % 12 + 12) % 12;
  const o = fire((extra.alt && buf['u' + k]) || buf[kind + k], extra.to, t, hz(m, JI[pc] - pc * 100 + (extra.c || 0)) / set[k], gain * (.9 + Math.random() * .14), p); return o;
}
function surStart() {
  surStop(); if (!S.surOn || !ctx) return;
  const f = hz(S.sa), w = ctx.createPeriodicWave(new Float32Array([0, 1, .55, .45, .3, .26, .16, .12, .09, .06]), new Float32Array(10));
  sur = [[f, .5], [f * 1.002, .3], [f / 2, .4], [f * 2 ** (JI[S.first] / 1200), S.first === 7 || S.first === 5 ? .28 : 0]].map(([h, a]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(w); o.frequency.value = h; g.gain.value = 0;
    g.gain.setTargetAtTime(a, ctx.currentTime, .15); o.connect(g).connect(bus.sur); o.start(); return { o, g }; });
}
function surStop() { if (sur) for (const { o, g } of sur) { g.gain.setTargetAtTime(0, ctx.currentTime, .05); o.stop(ctx.currentTime + .4); } sur = null; }

// ---------- Swarmandal
const swarParse = str => str.replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => {
  const m = w.match(/^(\.*)([SrRgGmMPdDnN])('*)$/); if (!m) throw w; return SWAR.indexOf(m[2]) + 12 * (m[3].length - m[1].length); });
const swarName = n => { const o = Math.floor(n / 12), s = SWAR[(n % 12 + 12) % 12]; return o < 0 ? '.' + s : s + "'".repeat(o); };
let strs = [];
function setStrings() {
  let pcs; try { pcs = [...new Set(swarParse(S.swNotes).map(n => (n % 12 + 12) % 12))]; } catch { pcs = [0, 4, 7]; }
  if (!pcs.length) pcs = [0, 7];
  strs = []; for (let n = -5; n <= 28 && strs.length < 20; n++) if (pcs.includes((n % 12 + 12) % 12)) strs.push(n);
  $('strings').replaceChildren(...strs.map(n => el('span', { textContent: swarName(n) })));
}
function strum(up, t0 = ctx.currentTime + .03) {
  const list = up ? strs : [...strs].reverse();
  list.forEach((n, i) => pluck('s', n + 12 * (S.sa < 52), t0 + i / S.swSpeed, .5 + .25 * i / list.length, 0, { to: bus.sw }));
}

// ---------- Fills and tihais, fitted to any taal
const FILLS = ['DhaTi DhaGe TuNa TiRaKiTa', 'TiRaKiTa DhaTi DhaGe TiRaKiTa', 'DhaGe TiTa KaTa GaDiGaNa', 'DhaTi TaDha TiTa DhaTiRaKiTa'].map(s => s.split(' ').map(word));
function putFill() { // swaps the end of this cycle for a fill, keeping each beat's length
  const n = Math.min(4, T.vibs.at(-1).n), at = seq.length - n, f = FILLS[Math.random() * FILLS.length | 0];
  for (let i = 0; i < n; i++) seq[at + i] = { ...f[4 - n + i], len: T.beats[at + i].len };
}
function tihaiFor(n) {
  const p = n >= 14 ? 'TiTa KaTa GaDi GaNa Dha' : n >= 8 ? 'TiTa KaTa Dha' : n >= 5 ? 'TiRaKiTa Dha' : 'TiRa/2 Dha/2';
  const all = `${p} ${p} ${p}`.split(' ').map(word); all.pop(); return all; // the last Dha is sam itself
}

// ---------- Scheduler: looks ahead so timing comes from the audio clock
let worker; const ticker = on => {
  // A worker keeps ticking when the tab is in the background
  if (!worker) try { worker = new Worker(URL.createObjectURL(new Blob(['let i;onmessage=e=>{clearInterval(i);if(e.data)i=setInterval(()=>postMessage(0),30)}']))); worker.onmessage = () => playing && tick(); } catch { worker = { postMessage: v => { clearInterval(worker.i); if (v) worker.i = setInterval(tick, 30); } }; }
  worker.postMessage(on ? 1 : 0);
};
function autoStyle() {
  if (S.taal === 'Custom') return ['Your own', S.custom];
  const list = TAALS[S.taal]; return S.style === 'Auto' ? list.find(s => s[2] && S.bpm >= s[2] && S.bpm <= s[3]) || list[0] : list.find(s => s[0] === S.style) || list[0];
}
function beginCycle() {
  cycle++;
  if (cycle > 1 && S.ramp && (cycle - 1) % S.rampN === 0 && S.bpm < S.rampMax) { S.bpm = Math.min(S.rampMax, S.bpm + S.ramp); showTempo(); }
  if (!T.metro && S.style === 'Auto' && S.taal !== 'Custom' && autoStyle()[0] !== curStyle) loadTaal(true);
  seq = [...T.beats];
  if (!T.metro && (wantFill || (S.vary && cycle % S.vary === 0))) putFill();
  wantFill = false;
}
let ending = null; // the closing phrase, while one is playing
function tick() {
  const now = ctx.currentTime, horizon = now + (document.hidden ? 1.8 : .14);
  if (nextBeat < now - .3) nextBeat = now + .05;
  while (nextBeat < horizon && nextBeat < Infinity) {
    if (ending) { stepEnding(); continue; }
    if (beat >= T.beats.length) beat = 0;
    if (beat === 0 || !seq) beginCycle();
    const b = seq[beat], unit = 60 / S.bpm, len = unit * b.len, n = b.hits.length, head = T.vibs.find(x => x.start === beat), v = beat === 0 ? 1 : head ? .88 : .78;
    b.hits.forEach((h, i) => { const t = nextBeat + len * i / n; if (S.tablaOn) strike(h, t, i ? v * .82 : v); queue.push({ t, beat, w: b.word, h, first: !i }); });
    const snd = T.metro ? S.click || 'wood' : S.click;
    if (snd && (S.clkOn || T.metro)) fire(buf[snd], bus.clk, nextBeat, beat === 0 ? 1.35 : head ? 1.12 : 1, beat === 0 ? 1 : .65);
    if (S.manOn) {
      if (S.bpm > 170) fire(buf[beat % 2 ? 'mc' : 'mo'], bus.man, nextBeat, 1, beat ? .7 : 1);
      else { fire(buf.mo, bus.man, nextBeat, 1, beat ? .7 : 1); fire(buf.mc, bus.man, nextBeat + len / 2, 1, .5); }
    }
    nextBeat += len; beat++;
  }
  for (const p of plk) {
    if (p.next < now - .3) p.next = now + .05;
    while (p.next < horizon) {
      const q = p.k === 'tan', first = q ? S.first : S.first2, second = q ? S.second : S.second2;
      const strings = second < 0 ? [first - 12, 0, 0, -12] : [first - 12, second - 12, 0, 0, -12], i = p.i % strings.length, end = i === strings.length - 1, n = strings[i];
      if (S[p.k + 'On']) pluck('t', n, p.next + Math.random() * .02, end ? .72 : n === 0 ? .55 : .62, (i / (strings.length - 1) - .5) * .5, { to: bus[p.k], alt: n === 0 && i % 2 === 0, c: (q ? 0 : 3) + (n === 0 && i % 2 ? -1 : 1) });
      p.next += 60 / (q ? S.tanS : S.tan2S) * (end ? 1.35 : 1); p.i++;
    }
  }
  if (S.swEvery && S.swOn && nextStrum < horizon) { if (nextStrum < now) nextStrum = now + .05; strum(true, nextStrum); nextStrum += Math.max(S.swEvery, strs.length / S.swSpeed + 1); }
}
function stepEnding() {
  const e = ending, w = e.list[e.i];
  if (!w) { // sam: Dha rings, then everything stops
    const t = nextBeat; if (S.tablaOn) strike(BOL.dha, t, 1); queue.push({ t, beat: 0, w: 'Dha', h: BOL.dha, first: true });
    nextBeat = Infinity; const id = runId; setTimeout(() => { if (id === runId && playing) halt(); }, (t - ctx.currentTime + 1.6) * 1000); return;
  }
  const len = w.len * e.unit;
  w.hits.forEach((h, i) => { const t = nextBeat + len * i / w.hits.length; if (S.tablaOn) strike(h, t, .95); queue.push({ t, beat: w.at, w: w.word, h, first: !i }); });
  nextBeat += len; e.i++;
}
async function start() {
  const b = $('play'); if (b.disabled) return; b.disabled = true; b.textContent = 'Loading…';
  try { await wake(); } catch { b.textContent = 'Retry sounds'; return; } finally { b.disabled = false; }
  runId++; out.gain.cancelScheduledValues(0); out.gain.value = 1; queue = []; ring = {}; ending = null; seq = null; cycle = 0;
  const t = ctx.currentTime + .08, wait = !T.metro && (S.tanOn || S.tan2On) && S.tablaOn ? 60 / S.tanS * 2 : 0;
  plk = [{ k: 'tan', i: 0, next: t }, { k: 'tan2', i: 0, next: t + .6 }]; nextStrum = t + 1; nextBeat = t + wait;
  beat = S.lead && T.vibs.length > 1 ? T.vibs.at(-1).start : 0; if (beat) { seq = [...T.beats]; }
  playing = true; last = performance.now(); session = 0; b.textContent = $('cplay').textContent = 'Stop'; surStart(); tick(); ticker(true); keepAwake(); media();
  requestAnimationFrame(frame);
}
function stopReq() {
  if (S.ending !== 'mukh' || !S.tablaOn || T.metro || ending) return halt();
  // Mukhda: a short phrase straight away, then sam
  close('TiTa KaTa GaDi GaNa'.split(' ').map(word), Math.min(60 / S.bpm, .55));
}
function halt() {
  playing = false; runId++; ending = null; ticker(false); $('play').textContent = $('cplay').textContent = 'Play'; surStop();
  const t = ctx.currentTime;
  for (const o of live) if (o.t > t) o.s.stop(); else { o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .15); o.s.stop(t + 1); }
  queue = []; light(-1); keepAwake(); media(); store(); drawHistory();
}
const sum = l => l.reduce((a, w) => a + w.len, 0);
// Marks which matra each word of a closing phrase falls on, counting back from sam
function close(list, unit) {
  const total = sum(T.beats); let p = total * 9 - sum(list);
  ending = { i: 0, unit, list: list.map(w => { let q = p % total, i = 0; while (i < T.beats.length - 1 && q + 1e-6 >= T.beats[i].len) q -= T.beats[i++].len; p += w.len; return { ...w, at: i }; }) };
}
function tihai() {
  if (!playing || T.metro || ending) return;
  const n = T.beats.length, list = tihaiFor(n), need = sum(list), base = seq || T.beats, pre = []; let k = beat % n, left = sum(T.beats.slice(k));
  while (left < need - 1e-6) left += sum(T.beats);
  // Theka carries on until there is just room for the tihai, then a rest if half a beat is over
  for (let w; w = (k < n ? base : T.beats)[k % n], left - w.len >= need - 1e-6; k++) { pre.push(w); left -= w.len; }
  if (left - need > 1e-6) pre.push({ word: '-', len: left - need, hits: [[]] });
  close([...pre, ...list], 60 / S.bpm);
}

// ---------- Screen
const cells = () => document.querySelectorAll('#grid .vib div');
const light = i => cells().forEach((c, k) => c.classList.toggle('on', k === i));
function glow(id) { const h = document.querySelector('#' + id + ' .hit'); h.classList.add('on'); h.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.remove('on'))); }
function showBol(w) { $('bol').textContent = $('cbol').textContent = w === '-' ? '–' : w; $('bol').className = w.length > 4 ? 'long' : ''; }
function frame(p) {
  if (!playing) return;
  const t = ctx.currentTime - (ctx.outputLatency || 0);
  while (queue.length && queue[0].t <= t) { const q = queue.shift(); if (q.first) { const b = q.beat % T.beats.length; light(b); showBol(q.w); $('cbeat').textContent = b + 1; } if (q.h[0]) glow('dDayan'); if (q.h[1]) glow('dBayan'); }
  const d = Math.max(0, p - last) / 1000; last = p; session += d; const k = dayKey(new Date()); log[k] = (log[k] || 0) + d;
  if ((session | 0) % 15 === 0 && ((session - d) | 0) !== (session | 0)) store();
  const s = log[k] | 0; $('clock').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') + ' today';
  requestAnimationFrame(frame);
}
const LO = 10, HI = 700;
function showTempo() {
  $('bpm').textContent = S.bpm; $('tempo').value = Math.round(1000 * Math.log(S.bpm / LO) / Math.log(HI / LO));
  $('laya').textContent = S.bpm < 30 ? 'Ati vilambit' : S.bpm < 60 ? 'Vilambit' : S.bpm < 160 ? 'Madhya laya' : S.bpm < 400 ? 'Drut' : 'Ati drut'; info();
}
const info = () => { const t = `${S.taal === 'Custom' ? 'Your theka' : S.taal}, ${S.bpm} BPM, Sa ${NOTES[S.sa % 12]}`; $('now').textContent = $('cinfo').textContent = t; };
function setTempo(v) { S.bpm = Math.max(LO, Math.min(HI, Math.round(v))); showTempo(); if (!playing && S.style === 'Auto') loadTaal(); store(); }
function loadTaal(keep) {
  const m = /^Metronome (\d+)$/.exec(S.taal);
  if (m && METRO.includes(+m[1])) { T = metro(+m[1]); curStyle = ''; }
  else { if (S.taal !== 'Custom' && !TAALS[S.taal]) S.taal = 'Teentaal'; const s = autoStyle(); curStyle = s[0]; try { T = parse(s[1]); } catch { S.taal = 'Teentaal'; S.style = 'Auto'; T = parse(TAALS.Teentaal[0][1]); curStyle = 'Theka'; } }
  if (!keep) { beat = 0; seq = null; queue = []; ending = null; }
  $('grid').replaceChildren(...T.vibs.map(v => {
    const d = el('div', { className: 'vib' + (v.mark === '0' ? ' kh' : '') }, el('b', { textContent: T.metro ? 'Beats' : v.mark === 'X' ? 'Sam' : v.mark === '0' ? (v.start ? 'Khali' : 'Sam, khali') : 'Tali ' + v.mark }));
    d.style.setProperty('--n', v.n);
    for (let i = 0; i < v.n; i++) { const b = T.beats[v.start + i], w = b.word; d.append(el('div', { className: w.length > 5 ? 'lg' : '' }, w === '-' ? '–' : w, el('small', { textContent: T.metro ? '' : v.start + i + 1 + (b.len < 1 ? ' ½' : '') }))); }
    return d; }));
  showBol(T.beats[0].word);
  const st = $('style'), list = TAALS[S.taal];
  st.replaceChildren(...(list ? [new Option(list.some(s => s[2]) && list.filter(s => s[2]).length > 1 ? `Auto by tempo (${curStyle})` : `Standard`, 'Auto'), ...list.map(s => new Option(s[0], s[0]))] : [new Option('–', 'Auto')]));
  st.value = list && list.some(s => s[0] === S.style) ? S.style : 'Auto'; st.disabled = !list;
  const f = favs.includes(S.taal); $('star').classList.toggle('on', f); $('star').textContent = f ? 'Starred' : 'Star'; $('star').setAttribute('aria-pressed', f);
  $('taal').value = S.taal; $('editor').hidden = S.taal !== 'Custom'; info();
}
const beatsOf = src => parse(src).beats.reduce((a, b) => a + b.len, 0);
function taalMenu() {
  const opt = n => new Option(`${n}, ${beatsOf(TAALS[n][0][1])} beats`, n), grp = (label, kids) => { const g = el('optgroup', { label }); g.append(...kids); return g; };
  const f = favs.filter(n => TAALS[n]), common = Object.keys(TAALS).slice(0, 7);
  $('taal').replaceChildren(...(f.length ? [grp('Starred', f.map(opt))] : []), grp('Common', common.filter(n => !f.includes(n)).map(opt)),
    grp('More taals', Object.keys(TAALS).slice(7).sort().filter(n => !f.includes(n)).map(opt)), grp('Your own', [new Option('Write a theka', 'Custom')]), grp('Metronome only', METRO.map(n => new Option(`Metronome, ${n} beats`, 'Metronome ' + n))));
}

// ---------- Raags
function raagMenu() {
  const q = $('rq').value.trim().toLowerCase(), hit = RAAGS.filter(r => !q || `${r.name} ${r.thaat} ${r.time}`.toLowerCase().includes(q));
  $('raag').replaceChildren(...(hit.length ? hit : RAAGS).map(r => new Option(`${r.name} (${r.time.toLowerCase()})`, r.name)));
  if (!hit.some(r => r.name === S.raag)) $('raag').selectedIndex = -1; else $('raag').value = S.raag;
}
const raagOf = () => RAAGS.find(r => r.name === S.raag);
function raagInfo() {
  const r = raagOf(); if (!r) return;
  $('raaginfo').replaceChildren(el('dl', {}, ...[['Thaat', r.thaat], ['Time', r.time], ['Aaroh', r.up], ['Avroh', r.down], ['Pakad', PAKAD[r.name]], ['Vadi, samvadi', r.vadi], ['Carnatic', CARNATIC[r.name]], ['Tanpura', r.first + ' S S S']].filter(x => x[1]).flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })])));
  $('hearp').hidden = !PAKAD[r.name];
}
function setRaag(name) {
  S.raag = name; const r = raagOf(), pcs = [...new Set(swarParse(r.up + ' ' + r.down).map(n => (n % 12 + 12) % 12))].sort((a, b) => a - b);
  S.swNotes = pcs.map(p => SWAR[p]).join(' '); S.first = SWAR.indexOf(r.first); render(); if (playing) surStart(); store();
}
let phrase = [];
const hearStop = () => { for (const o of phrase) try { o.g.gain.setTargetAtTime(0, ctx.currentTime, .05); o.s.stop(ctx.currentTime + .3); } catch {} phrase = []; };
async function hear(pakad) {
  try { await wake(); } catch { return; } hearStop(); const r = raagOf(); let t = ctx.currentTime + .05;
  if (!S.swOn) { S.swOn = true; render(); }
  for (const part of pakad ? PAKAD[r.name].split(',') : [r.up, r.down]) { for (const n of swarParse(part)) { phrase.push(pluck('s', n + 12 * (S.sa < 52), t, .8, 0, { to: bus.sw })); t += .48; } t += pakad ? .22 : .5; }
}

// ---------- Microphone: tuner and recorder
let mic, tun = null, found = null;
const MICNO = 'The microphone isn\'t available here. If you opened this inside Claude, use the app\'s own website instead, and allow the microphone.';
async function getMic() { if (!navigator.mediaDevices?.getUserMedia) throw 0; return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!tun?.on, noiseSuppression: false, autoGainControl: false } }); }
function detect(x, rate) {
  let e = 0; for (const v of x) e += v * v; if (Math.sqrt(e / x.length) < .008) return 0;
  const half = x.length / 2, lo = rate / 1000 | 0, hi = Math.min(half - 1, rate / 60 | 0), c = new Float32Array(hi + 2);
  for (let l = lo; l <= hi + 1; l++) { let a = 0, b = 0; for (let i = 0; i < half; i++) { a += x[i] * x[i + l]; b += x[i] * x[i] + x[i + l] * x[i + l]; } c[l] = 2 * a / (b || 1); }
  let top = 0; for (let l = lo + 1; l <= hi; l++) if (c[l] > top && c[l] > c[l - 1] && c[l] >= c[l + 1]) top = c[l];
  if (top < .8) return 0;
  for (let l = lo + 1; l <= hi; l++) if (c[l] > top * .93 && c[l] > c[l - 1] && c[l] >= c[l + 1]) { const d = c[l - 1] - 2 * c[l] + c[l + 1]; return rate / (l + (d ? .5 * (c[l - 1] - c[l + 1]) / d : 0)); }
  return 0;
}
async function tuner() {
  if (tun) { tun.st?.getTracks().forEach(t => t.stop()); tun.id && clearInterval(tun.id); tun = null; $('tuner').textContent = 'Start tuner'; return; }
  tun = { on: true }; $('tmsg').textContent = '';
  try { if (!ctx) init(); ctx.resume(); tun.st = await getMic(); } catch { tun = null; $('tmsg').textContent = MICNO; return; }
  const an = ctx.createAnalyser(); an.fftSize = 4096; ctx.createMediaStreamSource(tun.st).connect(an); const x = new Float32Array(4096); let sm = 0;
  $('tuner').textContent = 'Stop tuner';
  tun.id = setInterval(() => {
    an.getFloatTimeDomainData(x); const f = detect(x, ctx.sampleRate); if (!f) return;
    sm = sm && Math.abs(1200 * Math.log2(f / sm)) < 60 ? sm * .7 + f * .3 : f; const m = 69 + 12 * Math.log2(sm / 440), n = Math.round(m), c = Math.round((m - n) * 100);
    found = { n, c }; $('tnote').textContent = NOTES[n % 12] + (n / 12 - 1 | 0); $('tcents').textContent = (Math.abs(c) < 4 ? 'In tune' : Math.abs(c) + ' cents ' + (c > 0 ? 'sharp' : 'flat')) + ', ' + sm.toFixed(1) + ' Hz'; $('tpin').style.left = 50 + c + '%'; $('setSa').disabled = false;
  }, 90);
}
let rec = null;
async function record() {
  if (rec) { rec.r.stop(); return; }
  $('rmsg').textContent = '';
  if (!window.MediaRecorder) { $('rmsg').textContent = 'This browser can\'t record.'; return; }
  try { if (!ctx) init(); ctx.resume(); } catch { return; }
  const dst = ctx.createMediaStreamDestination(), r = { dst, t: Date.now(), chunks: [] }; tap.connect(dst);
  if ($('recMic').checked) try { r.st = await getMic(); r.src = ctx.createMediaStreamSource(r.st); r.src.connect(dst); } catch { tap.disconnect(dst); $('rmsg').textContent = MICNO + ' Or untick the microphone to record the instruments alone.'; return; }
  r.r = new MediaRecorder(dst.stream, { audioBitsPerSecond: 192000 }); r.r.ondataavailable = e => e.data.size && r.chunks.push(e.data);
  r.r.onstop = () => {
    clearInterval(r.id); tap.disconnect(dst); r.src?.disconnect(); r.st?.getTracks().forEach(t => t.stop()); rec = null; $('rec').textContent = 'Record'; $('rec').classList.remove('on'); $('recT').textContent = '';
    const type = r.r.mimeType || 'audio/webm', url = URL.createObjectURL(new Blob(r.chunks, { type })), ext = /mp4/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm', d = new Date();
    const name = `Riyaz ${dayKey(d)} ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}.${ext}`;
    $('takes').prepend(el('div', { style: 'margin:12px 0' }, el('div', { textContent: name }), el('audio', { controls: true, src: url, style: 'width:100%' }), el('a', { href: url, download: name, textContent: 'Download', style: 'color:var(--gold);display:inline-block;padding:8px 0' })));
    $('rmsg').textContent = 'Download takes you want to keep. They clear when you close this page.';
  };
  r.r.start(1000); rec = r; $('rec').textContent = 'Stop recording'; $('rec').classList.add('on'); r.id = setInterval(() => { const s = (Date.now() - r.t) / 1000 | 0; $('recT').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); }, 500);
}

// ---------- Presets, history
function drawPresets() {
  const btn = (t, f, l) => { const b = el('button', { textContent: t, onclick: f }); if (l) b.setAttribute('aria-label', l); return b; };
  $('presets').replaceChildren(...(presets.length ? presets.map((p, i) => el('div', { className: 'row', style: 'flex-wrap:nowrap;margin-bottom:6px' },
    Object.assign(btn(p.name, () => usePreset(i)), { style: 'flex:1;text-align:left;overflow-wrap:anywhere', className: i === at ? 'on' : '' }),
    btn('↑', () => { if (i) { [presets[i - 1], presets[i]] = [presets[i], presets[i - 1]]; at = -1; drawPresets(); store(); } }, 'Move up ' + p.name), btn('×', () => { presets.splice(i, 1); at = -1; drawPresets(); store(); }, 'Delete ' + p.name)))
    : [el('p', { className: 'note', textContent: 'Nothing saved yet. Set the taal, tempo, Sa and raag, then save.' })]));
}
function usePreset(i) { if (!presets.length) return; at = (i + presets.length) % presets.length; S = clean(presets[at].S); render(); if (playing) surStart(); store(); drawPresets(); }
function drawHistory() {
  const v = $('hv').value, now = new Date(), bars = [];
  const mins = (from, days) => { let s = 0; for (let i = 0; i < days; i++) s += log[dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + i))] || 0; return s / 60; };
  if (v === 'd') for (let i = 13; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); bars.push([String(d.getDate()), mins(d, 1)]); }
  else if (v === 'w') for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7 - 7 * i); bars.push([d.getDate() + '/' + (d.getMonth() + 1), mins(d, 7)]); }
  else for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); bars.push([d.toLocaleString('en', { month: 'short' }), mins(d, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())]); }
  let streak = 0; for (let i = 0; ; i++) { const ok = mins(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), 1) >= goal; if (ok) streak++; else if (i) break; if (i > 3660) break; }
  const today = mins(now, 1); $('hsum').textContent = `${Math.floor(today)} of ${goal} minutes today. Streak: ${streak} ${streak === 1 ? 'day' : 'days'}.`;
  const g = $('hist'), W = g.clientWidth || 340, H = 170, base = H - 24, max = Math.max(v === 'd' ? goal : 1, ...bars.map(b => b[1])) * 1.15, w = W / bars.length, y = m => base - m / max * (base - 18);
  g.innerHTML = bars.map(([l, m], i) => `<rect x="${i * w + 2}" y="${y(m)}" width="${Math.max(2, w - 4)}" height="${Math.max(1, base - y(m))}" rx="3" fill="${v === 'd' && m >= goal ? '#ffb21a' : '#b0527a'}"/><text x="${(i + .5) * w}" y="${H - 6}" text-anchor="middle" font-size="13" fill="#ecc3c4">${W < 420 && v !== 'd' && i % 2 ? '' : l}</text>${m >= 1 ? `<text x="${(i + .5) * w}" y="${y(m) - 4}" text-anchor="middle" font-size="13" fill="#fff3e2">${Math.round(m)}</text>` : ''}`).join('') + (v === 'd' ? `<line x1="0" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="#ecc3c4" stroke-dasharray="4 5"/>` : '');
}

// ---------- Screen lock, media keys
let lock; async function keepAwake() { try { if (playing && !document.hidden) lock = await navigator.wakeLock.request('screen'); else if (!playing) { lock?.release(); lock = null; } } catch {} }
function media() { const m = navigator.mediaSession; if (!m) return; try { m.playbackState = playing ? 'playing' : 'paused'; m.metadata = new MediaMetadata({ title: S.taal, artist: 'Riyaz Box' }); m.setActionHandler('play', () => playing || start()); m.setActionHandler('pause', () => playing && halt()); m.setActionHandler('nexttrack', () => usePreset(at + 1)); m.setActionHandler('previoustrack', () => usePreset(at - 1)); } catch {} }

// ---------- Controls
const NUM = ['sa', 'cents', 'tabTo', 'vary', 'ramp', 'rampN', 'rampMax', 'first', 'second', 'tanS', 'first2', 'second2', 'tan2S', 'swEvery', 'swSpeed', 'bright', ...INST.flatMap(([k]) => [k + 'V', k + 'P'])];
function render() {
  for (const k of NUM) $(k).value = S[k];
  for (const k of ['ending', 'click', 'custom', 'swNotes']) $(k).value = S[k];
  for (const [k] of INST) $(k + 'On').checked = S[k + 'On'];
  $('lead').checked = S.lead; $('boost').checked = S.boost; EQF.forEach((_, i) => $('eq' + i).value = S.eq[i]);
  $('eqP').value = Object.keys(EQS).find(n => EQS[n].join() === S.eq.join()) || 'Your own';
  showCents(); showTempo(); loadTaal(); mix(); setStrings(); raagMenu(); raagInfo();
}
const showCents = () => $('centsv').textContent = (S.cents > 0 ? '+' : '') + S.cents + ' cents';
for (let m = 45; m <= 64; m++) $('sa').add(new Option(NOTES[m % 12] + (m / 12 - 1 | 0) + (m === 49 ? ' (common male Sa)' : m === 57 ? ' (common female Sa)' : ''), m));
const FULL = ['Sa', 'komal Re', 'Re', 'komal Ga', 'Ga', 'Ma', 'tivra Ma', 'Pa', 'komal Dha', 'Dha', 'komal Ni', 'Ni'];
for (const k of ['first', 'first2']) for (const i of [7, 5, 11, 10, 9, 8, 6, 4, 3, 2, 1, 0]) $(k).add(new Option(FULL[i], i));
for (const k of ['second', 'second2']) { $(k).add(new Option('None, 4 strings', -1)); for (const i of [11, 10, 9, 8, 7, 5, 6, 4, 3, 2, 1]) $(k).add(new Option(FULL[i], i)); }
$('mxrows').append(el('span', { className: 'h', textContent: 'Instrument' }), el('span', { className: 'h', textContent: 'Volume' }), el('span', { className: 'h', textContent: 'Left, right' }));
for (const [k, name] of INST) {
  const r = (id, min, max, l) => { const i = el('input', { type: 'range', id, min, max }); i.setAttribute('aria-label', name + l); return i; };
  $('mxrows').append(el('label', { className: 'ck' }, el('input', { type: 'checkbox', id: k + 'On' }), name), r(k + 'V', 0, 100, ' volume'), r(k + 'P', -100, 100, ' left or right'));
}
for (const n of [...Object.keys(EQS), 'Your own']) $('eqP').add(new Option(n, n));
EQF.forEach((f, i) => { const n = f < 1000 ? f : f / 1000 + 'k', r = el('input', { type: 'range', id: 'eq' + i, min: -12, max: 12, step: 1, oninput: e => { S.eq = S.eq.map((v, j) => j === i ? +e.target.value : v); $('eqP').value = Object.keys(EQS).find(n => EQS[n].join() === S.eq.join()) || 'Your own'; mix(); store(); } }); r.setAttribute('aria-label', n + ' hertz'); $('eqs').append(el('div', {}, r, el('div', { textContent: n }))); });
$('eqP').onchange = e => { if (EQS[e.target.value]) { S.eq = [...EQS[e.target.value]]; render(); store(); } };
const TABS = [['tune', 'Tuning'], ['raag', 'Raag'], ['mix', 'Mixer'], ['tools', 'Tools'], ['saved', 'Saved']];
const tab = id => { for (const [k] of TABS) { $('p-' + k).hidden = k !== id; $('tab-' + k).setAttribute('aria-selected', k === id); } if (id === 'saved') drawHistory(); };
for (const [k, n] of TABS) { const b = el('button', { id: 'tab-' + k, textContent: n, onclick: () => tab(k) }); b.setAttribute('role', 'tab'); $('tabs').append(b); }

$('play').onclick = $('cplay').onclick = () => playing ? stopReq() : start();
$('fill').onclick = () => { if (!playing || T.metro) return; if (seq && beat <= T.beats.length - Math.min(4, T.vibs.at(-1).n)) putFill(); else wantFill = true; };
$('tihai').onclick = tihai;
$('cm').onclick = () => { $('concert').hidden = false; document.documentElement.requestFullscreen?.().catch(() => {}); $('cplay').focus(); };
$('cx').onclick = () => { $('concert').hidden = true; if (document.fullscreenElement) document.exitFullscreen(); $('cm').focus(); };
$('cprev').onclick = $('prev').onclick = () => usePreset(at < 0 ? -1 : at - 1); $('cnext').onclick = $('next').onclick = () => usePreset(at + 1);
$('tempo').oninput = e => setTempo(LO * (HI / LO) ** (e.target.value / 1000));
$('minus').onclick = () => setTempo(S.bpm - 1); $('plus').onclick = () => setTempo(S.bpm + 1); $('half').onclick = () => setTempo(S.bpm / 2); $('dbl').onclick = () => setTempo(S.bpm * 2);
let taps = []; $('tap').onclick = () => { const n = performance.now(); if (n - taps.at(-1) > 6200) taps = []; taps.push(n); taps = taps.slice(-6); if (taps.length > 1) setTempo(60000 * (taps.length - 1) / (n - taps[0])); };
$('taal').onchange = e => { S.taal = e.target.value; S.style = 'Auto'; loadTaal(); store(); };
$('style').onchange = e => { S.style = e.target.value; loadTaal(); store(); };
$('star').onclick = () => { if (!TAALS[S.taal]) return; favs = favs.includes(S.taal) ? favs.filter(n => n !== S.taal) : [...favs, S.taal]; taalMenu(); loadTaal(true); store(); };
$('use').onclick = () => { const v = $('custom').value; try { const p = parse(v); S.custom = v; S.taal = 'Custom'; loadTaal(); $('err').textContent = p.beats.reduce((a, b) => a + b.len, 0) + ' beats loaded'; store(); } catch (w) { $('err').textContent = typeof w === 'string' && w ? `"${w}" isn't a bol I know. Try Dha, Dhin, Na, Tin, Tu, Te, Ge, Ke or TiRaKiTa.` : 'Write at least one beat.'; } };
for (const k of NUM) $(k).addEventListener(k === 'rampMax' ? 'change' : 'input', e => {
  S[k] = +e.target.value; if (k === 'rampMax') { S[k] = Math.max(LO, Math.min(HI, S[k] || 300)); e.target.value = S[k]; }
  if (k === 'cents') { showCents(); if (sur) { const r = hz(S.sa); [r, r * 1.002, r / 2, r * 2 ** (JI[S.first] / 1200)].forEach((f, i) => sur[i].o.frequency.setTargetAtTime(f, ctx.currentTime, .03)); } }
  else if (playing && (k === 'sa' || k === 'first')) surStart();
  if (k === 'swEvery' && ctx) nextStrum = ctx.currentTime + .1;
  mix(); info(); store(); });
for (const [k] of INST) $(k + 'On').onchange = e => { S[k + 'On'] = e.target.checked; mix(); if (playing && k === 'sur') surStart(); store(); };
$('boost').onchange = e => { S.boost = e.target.checked; mix(); store(); }; $('lead').onchange = e => { S.lead = e.target.checked; store(); }; $('ending').onchange = e => { S.ending = e.target.value; store(); }; $('click').onchange = e => { S.click = e.target.value; store(); };
$('rq').oninput = raagMenu; $('raag').onchange = e => setRaag(e.target.value); $('hear').onclick = () => hear(); $('hearp').onclick = () => hear(true); $('hearstop').onclick = hearStop;
$('swNotes').onchange = e => { try { const n = swarParse(e.target.value); if (n.length) S.swNotes = e.target.value.trim(); } catch {} e.target.value = S.swNotes; setStrings(); store(); };
for (const [id, up] of [['strum', true], ['strumd', false]]) $(id).onclick = async () => { try { await wake(); } catch { return; } strum(up); };
let lastStr = -1; const touchStr = async e => {
  const s = document.elementFromPoint(e.clientX, e.clientY), i = [...$('strings').children].indexOf(s); if (i < 0 || i === lastStr) return; lastStr = i; try { await wake(); } catch { return; }
  pluck('s', strs[i] + 12 * (S.sa < 52), ctx.currentTime + .005, .8, 0, { to: bus.sw }); s.classList.add('on'); setTimeout(() => s.classList.remove('on'), 180); };
$('strings').onpointerdown = e => { lastStr = -1; touchStr(e); }; $('strings').onpointermove = e => { if (e.buttons || e.pointerType === 'touch') touchStr(e); };
$('tuner').onclick = tuner; $('rec').onclick = record;
$('setSa').onclick = () => { let { n, c } = found; while (n < 45) n += 12; while (n > 64) n -= 12; S.sa = n; S.cents = c; render(); if (playing) surStart(); store(); $('tmsg').textContent = 'Sa is now ' + NOTES[n % 12] + (n / 12 - 1 | 0) + ', ' + (c > 0 ? '+' : '') + c + ' cents.'; };
$('save').onclick = () => { const name = $('pname').value.trim() || `${S.raag}, ${S.taal} ${S.bpm}`; const p = { name, S: { ...S } }, i = presets.findIndex(x => x.name === name); if (i < 0) presets.push(p); else presets[i] = p; $('pname').value = ''; drawPresets(); store(); };
$('xp').onclick = () => { $('xbox').hidden = !$('xbox').hidden; $('xt').value = JSON.stringify(presets); $('xm').textContent = ''; };
$('xc').onclick = () => navigator.clipboard.writeText($('xt').value).then(() => $('xm').textContent = 'Copied', () => { $('xt').select(); $('xm').textContent = 'Press copy on your keyboard'; });
$('xi').onclick = () => { try { const a = JSON.parse($('xt').value); if (!Array.isArray(a)) throw 0; let n = 0; for (const p of a) if (p && typeof p.name === 'string' && p.S && typeof p.S === 'object') { const name = p.name.slice(0, 40); presets = [...presets.filter(x => x.name !== name), { name, S: clean(p.S) }]; n++; } $('xm').textContent = n + ' imported'; drawPresets(); store(); } catch { $('xm').textContent = 'That text isn\'t a preset list.'; } };
$('hv').onchange = drawHistory; $('goal').onchange = e => { goal = Math.max(1, Math.min(600, +e.target.value || 30)); e.target.value = goal; drawHistory(); store(); };
for (const [id, h] of [['dBayan', [, 'ge']], ['dDayan', ['na']]]) { const hit = async () => { try { await wake(); } catch { return; } strike(h, ctx.currentTime + .005, .9); glow(id); }; $(id).addEventListener('click', hit); $(id).addEventListener('keydown', e => { if (e.key === 'Enter') hit(); }); }
addEventListener('keydown', e => {
  const typing = /^(TEXTAREA|SELECT|INPUT)$/.test(e.target.tagName); if (e.key === 'Escape' && !$('concert').hidden) return $('cx').click(); if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space' && e.target.tagName === 'BUTTON') return;
  const f = { ' ': () => $('play').click(), ArrowUp: () => setTempo(S.bpm + 1), ArrowDown: () => setTempo(S.bpm - 1), PageDown: () => usePreset(at + 1), PageUp: () => usePreset(at < 0 ? -1 : at - 1), f: () => $('fill').click(), t: tihai }[e.key]; if (f) { e.preventDefault(); f(); } });
document.addEventListener('visibilitychange', keepAwake);
const ro = new ResizeObserver(() => { if (!$('p-saved').hidden) drawHistory(); }); ro.observe($('hist'));

if (/github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker?.register('sw.js').catch(() => {});
load().catch(() => {});
const boot = d => {
  let o = d && d.S ? d : null; if (!o) try { o = JSON.parse(localStorage.getItem('riyaz')); } catch {}
  if (o) { S = clean(o.S); presets = o.presets || []; favs = o.favs || []; log = o.log || {}; goal = o.goal || 30; }
  $('goal').value = goal; taalMenu(); render(); drawPresets(); tab('tune');
  const s = log[dayKey(new Date())] | 0; $('clock').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') + ' today';
};
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, presets, favs, log, goal }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
