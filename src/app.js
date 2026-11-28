(() => {
const $ = id => document.getElementById(id), E = DropEngine;
const DEBUG = /[?&]debug/.test(location.search); window.SIH_DEBUG = DEBUG;
const BEAT = 0.42;
const GENRES = { pop: { c: "#ff5c93", n: "Pop" }, rnb: { c: "#1fa88f", n: "R&B" }, cty: { c: "#f7b32b", n: "Country" }, rock: { c: "#e8412c", n: "Rock" } };
// Phrases in major-scale steps from the player's tonic. notes: [step, beats]; user: how many final notes the player sings.
// chords: [root step, "M"|"m", beats]. guide:false = Blind (chords only, no singer).
const P = {
  "1a": { t: "Neon Mile", g: "pop", notes: [[0,1],[4,1],[2,1],[5,.5],[4,.5],[2,1],[-1,1],[0,2]], user: 1, chords: [[0,"M",3],[5,"M",1.5],[7,"M",1.5],[0,"M",2]] },
  "1b": { t: "Paper Lanterns", g: "rnb", notes: [[7,1],[5,.5],[4,.5],[5,1],[9,1],[7,1],[2,1],[0,2]], user: 1, chords: [[0,"M",2],[9,"m",2],[7,"M",2],[0,"M",2]] },
  "1c": { t: "Dust Road Radio", g: "cty", notes: [[4,.5],[5,.5],[7,1],[9,1],[7,.5],[5,.5],[4,1],[2,1],[0,2]], user: 1, chords: [[0,"M",2],[5,"M",2],[7,"M",2],[0,"M",2]] },
  "2a": { t: "Late Bloom", g: "pop", notes: [[0,1],[2,1],[4,1],[5,1],[4,1],[2,1],[-1,1],[0,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[7,"M",3],[0,"M",2]] },
  "2b": { t: "Static Hearts", g: "rock", notes: [[4,1],[4,.5],[5,.5],[7,1],[5,1],[4,1],[2,1],[-5,1],[0,2]], user: 2, chords: [[0,"M",2],[9,"m",2],[7,"M",3],[0,"M",2]] },
  "2c": { t: "Slow Motion", g: "rnb", notes: [[7,1],[9,1],[7,1],[4,1],[5,1],[4,1],[2,1],[0,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[7,"M",3],[0,"M",2]] },
  "3a": { t: "Gold Line", g: "pop", hook: true, notes: [[0,1],[4,1],[7,2],[5,1],[2,1],[0,2]], user: 3, chords: [[0,"M",4],[5,"M",1],[7,"M",1],[0,"M",2]] },
  "3b": { t: "Front Porch", g: "cty", hook: true, notes: [[7,1],[7,1],[9,1],[7,1],[4,1],[0,2]], user: 3, chords: [[0,"M",2],[5,"M",2],[7,"M",1],[0,"M",2]] },
  "3c": { t: "Amplifier", g: "rock", hook: true, notes: [[9,1],[7,1],[5,1],[4,1],[2,1],[0,2]], user: 3, chords: [[5,"M",2],[0,"M",1],[9,"m",1],[7,"M",1],[0,"M",2]] },
  "4a": { t: "Blind: Home", g: "rnb", guide: false, notes: [[0,8],[0,2]], user: 1, chords: [[0,"M",2],[5,"M",2],[7,"M",4],[0,"M",2]] },
  "4b": { t: "Blind: Night Drive", g: "pop", guide: false, notes: [[0,8],[0,2]], user: 1, chords: [[0,"M",2],[9,"m",2],[5,"M",2],[7,"M",2],[0,"M",2]] },
  "4c": { t: "Blind: Two Steps", g: "rock", guide: false, notes: [[0,6],[-1,1],[0,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[7,"M",3],[0,"M",2]] }
};
// The last line of every set is the Headliner: full band, and picked so it is likely to land (peak-end).
const SETS = [["1a","1b","2a","2b","1c"], ["2c","3a","2b","4a","1b"], ["3b","2a","3c","4b","1c"], ["4c","3a","2c","3b","1a"]];

// ---- dopamine hooks (filled in later; defaults below) ----
// window.SIH_FX can override any of these. Called with (api, info). api gives ctx, instruments and the player's voice.
const FX = Object.assign({
  cut(api) { if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} },
  hit(api, info) { api.payoff(info); },
  close(api, info) { const t = api.ctx.currentTime + 0.05; api.pad(api.chordMidis(0, "M"), t, 1.6, 0.035); api.guide(info.hintMidi, t + 0.2, 0.7, "oo", 0.07); if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} },
  miss(api, info) { api.scratch(api.ctx.currentTime + 0.02); },
  streak(api, info) {}
}, window.SIH_FX || {});

let ctx, stream, src, proc, master, revSend, reverb;
let ring, ringLen, total = 0, noiseFloor = 0.002;
let tonic = null, state = "idle", seg = null, listenT0 = 0, target = [], phrase = null, timers = [], raf = 0;
let setNo = 0, setI = 0, res = [], streak = 0, lastVoice = null, lastJudge = null, lastNotes = null, voicedFrames = 0, roundSeed = 0, tries = 0, logRows = [];
try { const t = +SIH.ls("sih-tonic"); if (t > 30 && t < 90) tonic = t; setNo = +(SIH.ls("sih-set") || 0) || 0; } catch (e) {}
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const show = id => ["s-mic", "s-hum", "s-play", "s-sum"].forEach(s => $(s).hidden = s !== id);
const dbg = t => { if (DEBUG) { $("dbg").hidden = false; $("dbgT").textContent = t; } };
if (DEBUG) { $("dbg").innerHTML = '<div id="dbgT">debug</div><button id="dbgCopy">Copy log</button>'; $("dbg").hidden = false;
  $("dbgCopy").onclick = () => SIH.copy("Sing It Home debug · " + new Date().toLocaleString() + " · " + navigator.userAgent + "\n" + logRows.join("\n"), "Log copied"); }

// ---------- the line (F1) ----------
const X0 = 20, Y0 = 112, A = 12.4, TC = 17.6, TS = 18.1, TH = 25.2;
function lpt(th, seed) { const B = 26 + 10 * Math.sin(th * .35 + seed); return [X0 + A * th - B * Math.sin(th), Y0 + B * .9 * Math.cos(th) - 26 * Math.sin(th * .23 + seed * 1.7)]; }
function lpath(t0, t1, seed) { if (t1 <= t0) return ""; let d = ""; for (let th = t0; ; th += .1) { const t = Math.min(th, t1), [x, y] = lpt(t, seed); d += (d ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); if (t >= t1) break; } return d; }
const setPath = (id, d) => $(id).setAttribute("d", d);
function coverSvg(g) { return '<svg viewBox="0 0 100 50"><path d="M2 40 C18 40 20 10 34 14 C48 18 34 44 50 36 C62 30 54 8 68 8 C80 8 80 30 72 30" fill="none" stroke="#141414" stroke-width="6" stroke-linecap="round"/></svg>'; }

// ---------- audio ----------
async function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  await ctx.resume();
  src = ctx.createMediaStreamSource(stream);
  ringLen = Math.floor(ctx.sampleRate * 8); ring = new Float32Array(ringLen);
  proc = ctx.createScriptProcessor(2048, 1, 1);
  proc.onaudioprocess = e => onFrame(e.inputBuffer.getChannelData(0));
  const mute = ctx.createGain(); mute.gain.value = 0; src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp);
  reverb = ctx.createConvolver(); reverb.buffer = makeIR(2.6); revSend = ctx.createGain(); revSend.gain.value = 1; revSend.connect(reverb); reverb.connect(comp);
  try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {}
  document.addEventListener("visibilitychange", () => { if (!document.hidden && ctx.state !== "running") ctx.resume(); });
}
function makeIR(sec) { const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) * 0.6; } return b; }
function pad(midis, t, dur, vol = 0.07, out = master) {
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; lp.Q.value = 0.5;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.06); g.gain.setValueAtTime(vol, t + dur - 0.05); g.gain.linearRampToValueAtTime(0, t + dur + 0.25);
  lp.connect(g); g.connect(out);
  midis.forEach(m => [-6, 6].forEach(dt => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + dur + 0.3); }));
  return g;
}
function bass(m, t, dur, vol = 0.18, out = master) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(vol * 0.5, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.1);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.15); }
function kick(t, out = master) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .15); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(out); o.start(t); o.stop(t + .22); }
function chordMidis(root, q) { const r = tonic - 12 + root; const third = q === "m" ? 3 : 4; return [r, r + third, r + 7].map(n => n < tonic - 14 ? n + 12 : n); }
const VOW = { oo: [320, 800, 2400], ah: [750, 1150, 2600], na: [700, 1200, 2600] };
function guide(m, t, dur, syl, vol = 0.22, out = master) {
  const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m);
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.3; lg.gain.value = 0; lg.gain.setValueAtTime(0, t + 0.18); lg.gain.linearRampToValueAtTime(hz(m) * 0.008, t + 0.4);
  lfo.connect(lg); lg.connect(o.frequency);
  const env = ctx.createGain(), sum = ctx.createGain(); const f = VOW[syl] || VOW.ah;
  f.forEach((fr, i) => { const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fr; bp.Q.value = [6, 9, 12][i];
    const g = ctx.createGain(); g.gain.value = [1.4, 0.8, 0.25][i]; o.connect(bp); bp.connect(g); g.connect(sum);
    if (syl === "na" && i > 0) { g.gain.setValueAtTime(0.05, t); g.gain.linearRampToValueAtTime([1.4, 0.8, 0.25][i], t + 0.07); } });
  const a = syl === "na" ? 0.015 : 0.05;
  env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(vol, t + a); env.gain.setValueAtTime(vol, t + Math.max(a, dur - 0.06)); env.gain.linearRampToValueAtTime(0, t + dur);
  sum.connect(env); env.connect(out); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
function bell(m, t, vol = 0.12) { [1, 2, 3.01, 4.2].forEach((r, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(m) * r; g.gain.setValueAtTime(vol / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2 / (i + 1)); o.connect(g); g.connect(master); g.connect(revSend); o.start(t); o.stop(t + 2.5); }); }
function noiseBuf(sec) { const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
function scratch(t) {
  const n = Math.floor(ctx.sampleRate * 0.45), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(x * 40)) * (1 - x); }
  const s = ctx.createBufferSource(); s.buffer = b; const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 3;
  bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(350, t + 0.18); bp.frequency.exponentialRampToValueAtTime(1800, t + 0.3); bp.frequency.exponentialRampToValueAtTime(200, t + 0.45);
  const g = ctx.createGain(); g.gain.value = 0.9; s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
}
function crowd(t, dur, vol) { // soft "room cheer" swell: band-passed noise
  const s = ctx.createBufferSource(); s.buffer = noiseBuf(dur); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1300; bp.Q.value = 0.7;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(bp); bp.connect(g); g.connect(master); g.connect(revSend); s.start(t);
}

// ---------- mic frames ----------
let cal = null;
function onFrame(x) {
  const start = total;
  for (let i = 0; i < x.length; i++) ring[(total + i) % ringLen] = x[i];
  total += x.length;
  let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; const r = Math.sqrt(s / x.length);
  const t = start / ctx.sampleRate;
  if (state === "calNoise") { cal.r.push(r); return; }
  if (state === "calRange" || state === "listen") {
    const fr = seg.analyse(x, ctx.sampleRate); seg.push(fr, t, start);
    if (DEBUG) dbg(fr.voiced ? "hear " + E.nameOf(fr.cents / 100) + " " + fr.f.toFixed(1) + "Hz conf " + fr.conf.toFixed(2) : "quiet/noise " + (20 * Math.log10(Math.max(r, 1e-5))).toFixed(0) + "dB gate " + (20 * Math.log10(seg.gate())).toFixed(0));
    if (state === "calRange") onCalFrame(t); else onListenFrame(t, fr);
  }
}

// ---------- mic + key ----------
async function startMic() {
  if (ctx) return true;
  if (SIH.noMicApi) { SIH.showHelp(SIH.app ? "inapp" : "nomic"); return false; }
  try { await init(); SIH.track("mic", "ok"); return true; }
  catch (e) { SIH.track("mic", "denied"); ctx = null; SIH.showHelp(SIH.app ? "inapp" : "denied"); return false; }
}
function measureRoom(then) {
  state = "calNoise"; cal = { r: [] };
  later(() => { const s = cal.r.sort((a, b) => a - b); noiseFloor = Math.max(0.0005, s[Math.floor(s.length * 0.8)] || 0.002); then(); }, 1000);
}
function startHum() {
  show("s-hum"); clearTimers(); $("btnHumNext").hidden = true; $("range").hidden = true;
  const ringEl = $("humring"); ringEl.classList.remove("on", "full"); ringEl.style.setProperty("--p", "0%");
  $("humH").textContent = "Stay quiet for a second."; $("humP").textContent = "We're listening to your room."; $("humtxt").textContent = "Shh…";
  measureRoom(() => {
    seg = new E.Segmenter(); seg.noiseFloor = noiseFloor; state = "calRange"; cal.t0 = total / ctx.sampleRate;
    $("humH").textContent = "Hum any note that feels easy."; $("humP").textContent = "Two seconds. We'll move every song into your key."; $("humtxt").innerHTML = "Hum<br>now";
  });
}
function onCalFrame(t) {
  const live = seg.live(), best = seg.notes.concat(live ? [live] : []).sort((a, b) => b.frames - a.frames)[0];
  const p = best ? Math.min(1, best.frames / 30) : 0;
  $("humring").classList.toggle("on", !!live); $("humring").style.setProperty("--p", (p * 100).toFixed(0) + "%");
  if (best && best.frames >= 30) return finishCal(best.cents);
  if (t - cal.t0 > 9) { cal.t0 = t; $("humP").textContent = "Didn't catch it. Hum a little louder, closer to the phone."; }
}
function finishCal(c) {
  state = "ready"; const comfy = Math.round(c / 100); tonic = comfy - 2; while (tonic < 45) tonic += 12; while (tonic > 72) tonic -= 12;
  SIH.ls("sih-tonic", tonic); SIH.track("key", "found");
  const r = $("humring"); r.classList.add("full"); r.style.setProperty("--p", "100%"); $("humtxt").textContent = "Got it";
  $("humH").textContent = "That's your key."; $("humP").textContent = "Every line will sit right where you hummed.";
  const zone = comfy < 52 ? 0 : comfy < 62 ? 1 : 2; [...$("range").children].forEach((el, i) => el.classList.toggle("on", i === zone)); $("range").hidden = false;
  $("btnHumNext").hidden = false;
}

// ---------- band layers (grow with the streak) ----------
const LAYERS = ["Keys", "Bass", "Drums", "Choir", "Crowd"];
function bandLevel() { return isHeadliner() ? 5 : Math.min(5, 1 + streak); } // Keys always; each hit in a row adds one
function showBand(popIdx) { [...$("band").children].forEach((el, i) => { el.classList.toggle("on", i < bandLevel()); el.classList.remove("pop"); if (i === popIdx) { void el.offsetWidth; el.classList.add("pop"); } }); }
function hat(t, out, vol = 0.05) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(0.06); const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7000; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(hp); hp.connect(g); g.connect(out); s.start(t); }
function snare(t, out, vol = 0.18) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(0.2); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); s.connect(bp); bp.connect(g); g.connect(out); s.start(t); }
function crash(t, out = master, vol = 0.16) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(1.6); const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 5000; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.5); s.connect(hp); hp.connect(g); g.connect(out); g.connect(revSend); s.start(t); }
function drums(t, beats, out, vol = 1) { for (let b = 0; b < beats; b++) { const tb = t + b * BEAT; if (b % 2 === 0) kick(tb, out); else snare(tb, out, 0.14 * vol); hat(tb, out, 0.04 * vol); hat(tb + BEAT / 2, out, 0.025 * vol); } }
function choir(midis, t, dur, out, vol = 0.035) { midis.forEach((m, i) => guide(m + 12, t + i * 0.02, dur, "oo", vol, out)); }
function bandBed(level, t, chords, out) { // chords: [[root,q,beats]] from t
  let cb = 0; chords.forEach(([r, q, b]) => { const tt = t + cb * BEAT, dur = b * BEAT, ms = chordMidis(r, q);
    pad(ms, tt, dur, 0.06, out);
    if (level >= 2) bass(tonic - 24 + r, tt, dur, 0.16, out);
    if (level >= 3) drums(tt, Math.round(b), out);
    if (level >= 4) choir(ms, tt, dur * 0.95, out);
    cb += b; });
  if (level >= 5) crowd(t, cb * BEAT + 0.4, 0.018);
}

// ---------- a set of 5 lines ----------
let roundDropT = 0, closeRetry = false, encoreCount = 0, goldsEver = 0, best = null;
try { encoreCount = +(SIH.ls("sih-encores") || 0); goldsEver = +(SIH.ls("sih-golds") || 0); } catch (e) {}
function startSet() { setI = 0; res = []; streak = 0; best = null; SIH.track("set", "start-" + (setNo + 1)); show("s-play"); startRound(false); }
function curSet() { return SETS[setNo % SETS.length]; }
function curId() { return curSet()[setI]; }
function isHeadliner() { return setI === curSet().length - 1; }
function tol() { return setNo === 0 && setI === 0 ? 90 : setNo >= 2 ? 50 : 75; } // first line ever is extra generous
function lights(now) { $("lights").innerHTML = curSet().map((_, k) => '<i class="' + (res[k] || (k === setI && now ? "now" : "")) + '"></i>').join(""); $("roundno").textContent = (setI + 1) + "/" + curSet().length; }
function setStage(cls) { const p = $("s-play"); p.classList.remove("turn", "hit", "miss", "close"); if (cls) p.classList.add(cls); }
function startRound(again) {
  clearTimers(); state = "play"; phrase = P[curId()]; roundSeed = (setNo * 7 + setI * 3.3) % 6;
  document.documentElement.style.setProperty("--g", GENRES[phrase.g].c);
  setStage(""); lights(true); showBand(-1); $("stamp").className = "stamp";
  $("pcover").innerHTML = coverSvg(phrase.g); $("pcover").style.background = GENRES[phrase.g].c;
  $("ptitle").textContent = phrase.t;
  $("psub").textContent = (phrase.guide === false ? "Blind · " : GENRES[phrase.g].n + " · ") + (phrase.user === 1 ? "1 note" : phrase.user + " notes");
  const hd = lpt(TH, roundSeed); ["homedot", ...$("rings").children].forEach(el => { el = typeof el === "string" ? $(el) : el; el.setAttribute("cx", hd[0].toFixed(1)); el.setAttribute("cy", hd[1].toFixed(1)); });
  ["gpath", "ypath", "tpath"].forEach(i => setPath(i, ""));
  $("cue").hidden = false; $("verdict").hidden = true; $("pnow").hidden = false; $("pafter").hidden = true; $("btnSkip").hidden = true;
  $("tallytxt").textContent = "Listen"; $("pstatus").textContent = "Don't sing yet";
  SIH.track("round", again ? (closeRetry ? "comeback" : "retry") : "start");
  let lead = 0;
  if (isHeadliner() && !again) { lead = 1900; $("headliner").classList.add("on"); drumRoll(ctx.currentTime + 0.1, 1.6); later(() => $("headliner").classList.remove("on"), 1700); }
  later(() => {
    if (phrase.hook && !again) {
      $("cuetxt").textContent = "Hear the whole hook"; $("syll").textContent = "Remember it. Next time the singer stops early.";
      const ms = schedule(false); drawGuide(ms, TH); later(() => { setPath("gpath", ""); go(); }, ms + 900);
    } else go();
  }, lead);
  function go() {
    $("cuetxt").textContent = phrase.guide === false ? "Listen to the chords" : "Listen to the line";
    $("syll").textContent = phrase.guide === false ? "No singer this time. Feel where it wants to land." : sylText();
    const ms = schedule(true); drawGuide(ms, TC);
    const extra = isHeadliner() ? 350 : 0; // the headliner holds the silence a beat longer
    later(cut, ms); later(turn, ms + extra); later(startListen, ms + 250 + extra);
  }
}
function drumRoll(t, dur) { const n = Math.floor(dur / 0.06); for (let i = 0; i < n; i++) snare(t + i * 0.06, master, 0.03 + 0.12 * i / n); crowd(t, dur + 0.3, 0.03); crash(t + dur, master, 0.12); }
function sylText() { const ns = phrase.notes; return ns.slice(0, ns.length - phrase.user).map((n, i) => n[1] >= 2 ? "oo" : (i % 3 === 2 ? "ah" : "na")).join(" — ") + " — …"; }
function drawGuide(ms, end) { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms); setPath("gpath", lpath(0, Math.max(.05, end * p), roundSeed)); if (p < 1) raf = requestAnimationFrame(f); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(f); }
function schedule(withDrop) {
  const t0 = ctx.currentTime + 0.12, ns = phrase.notes, nPre = withDrop ? ns.length - phrase.user : ns.length;
  let beat = 0; const starts = ns.map(([s, b]) => { const st = beat; beat += b; return st; });
  const dropBeat = withDrop ? starts[nPre] : beat, dropT = t0 + dropBeat * BEAT;
  const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  let cb = 0; const pre = [];
  phrase.chords.forEach(([r, q, b]) => { if (cb < dropBeat - 1e-6) pre.push([r, q, Math.min(b, dropBeat - cb)]); cb += b; });
  bandBed(bandLevel(), t0, pre, bus);
  if (phrase.guide !== false) ns.slice(0, nPre).forEach(([s, b], i) => guide(tonic + s, t0 + starts[i] * BEAT, b * BEAT * 0.95, b >= 2 ? "oo" : (i % 3 === 2 ? "ah" : "na"), 0.22, bus));
  bus.gain.setValueAtTime(1, dropT - 0.005); bus.gain.linearRampToValueAtTime(0, dropT + 0.01); // hard cut, like a pulled plug
  if (withDrop) roundDropT = dropT;
  return (dropT - ctx.currentTime) * 1000;
}
function cut() { setStage("turn"); cancelAnimationFrame(raf); setPath("gpath", lpath(0, TC, roundSeed)); $("tallytxt").textContent = "…"; $("cuetxt").textContent = ""; $("syll").textContent = ""; $("pstatus").textContent = ""; FX.cut(api()); }
function turn() {
  $("tallytxt").textContent = "Your turn · mic on";
  $("cuetxt").textContent = phrase.user === 1 ? "Sing the last note" : "Sing the last " + phrase.user + " notes";
  $("syll").textContent = "Humming counts."; $("pstatus").textContent = "Listening…";
}
function startListen() {
  seg = new E.Segmenter(); seg.noiseFloor = noiseFloor; state = "listen"; listenT0 = total / ctx.sampleRate; voicedFrames = 0;
  target = phrase.notes.slice(-phrase.user).map(([s]) => (tonic + s) * 100);
  later(() => { if (state === "listen") $("btnSkip").hidden = false; }, 4000);
}
function onListenFrame(t, fr) {
  const n = target.length, closed = seg.notes, live = seg.live(), el = t - listenT0;
  if (fr.voiced) { voicedFrames++; setPath("ypath", lpath(TS, TS + (TH - TS) * Math.min(.9, voicedFrames / (n * 16)), roundSeed)); }
  if (closed.length >= n) return finish(E.judge(closed, target, tol()));
  if (closed.length === n - 1 && live) {
    const j = E.judge(closed.concat([live]), target, tol());
    if (j.ok && live.frames >= 7) return finish(j);
    if (!j.ok && live.frames >= 26) return finish(j);
  }
  if (el > n * 1.6 + 2.5) return finish(E.judge(closed.concat(live ? [live] : []), target, tol()));
}
function onBeat(now) { const grid = BEAT / 2, k = Math.ceil((now + 0.03 - roundDropT) / grid); return Math.max(now + 0.03, roundDropT + k * grid); } // band comes in on the next half-beat (≤ 250 ms)
function atAudio(t, fn) { later(fn, Math.max(0, (t - ctx.currentTime) * 1000)); }
function finish(j) {
  state = "done"; clearTimers();
  const notes = seg.notes.concat(seg.live() ? [seg.live()] : []).slice(0, target.length);
  const heard = !!(j.per && notes.length >= target.length);
  const kind = j.ok ? (j.gold ? "g" : "s") : "m";
  const close = !j.ok && heard && !closeRetry && j.worst && Math.abs(j.worst.off) <= tol() + 60 && j.per.every(p => Math.abs(p.off) <= tol() + 60) && notes.every((x, i) => { if (!i) return true; const need = target[i] - target[i - 1], got = x.cents - notes[i - 1].cents; return Math.abs(need) < 1 ? Math.abs(got) < 60 : Math.sign(need) === Math.sign(got) && Math.abs(got) > 40; });
  lastJudge = j; lastNotes = notes;
  logRows.push([curId(), { g: "gold", s: "landed", m: close ? "close" : "miss" }[kind], "tol" + tol(), "key " + E.nameOf(tonic), "sang " + notes.map(x => E.nameOf(x.cents / 100)).join(" "), "off " + (j.per ? j.per.map(p => Math.round(p.off)).join(",") : "-"), "streak " + streak].join(" | "));
  if (DEBUG) dbg(logRows[logRows.length - 1]);
  if (!againFlag || closeRetry) res[setI] = kind;
  SIH.track("result", { g: "gold", s: "landed", m: !heard ? "unheard" : close ? "close" : "miss" }[kind] + (closeRetry ? "-comeback" : ""));
  lights(false);
  $("cue").hidden = true; $("pnow").hidden = true; $("where").hidden = true; $("vstreak").hidden = true; $("btnHear").hidden = false;
  $("btnNext").textContent = isHeadliner() ? "See my night" : "Next line";
  const wasRetry = closeRetry; closeRetry = false; $("btnHear").dataset.mode = ""; $("btnNext").dataset.mode = "";
  if (j.ok) {
    streak++; if (j.gold) { goldsEver++; SIH.ls("sih-golds", goldsEver); }
    const now = ctx.currentTime, tHit = onBeat(now);
    lastVoice = grabVoice(Math.max(notes[0].idx0, total - Math.floor(1.6 * ctx.sampleRate)), 1.6);
    const encore = j.gold && (Math.random() < 1 / 8 || (encoreCount === 0 && goldsEver >= 3));
    const info = { gold: j.gold, streak, level: bandLevel(), phrase, judge: j, t: tHit, encore, sungMidi: target[target.length - 1] / 100 + j.shift / 100 };
    FX.hit(api(), info);
    const score = (j.gold ? 3 : 2) + streak + (isHeadliner() ? 2 : 0);
    if (!best || score >= best.score) best = { score, id: curId(), voice: lastVoice, gold: j.gold, level: bandLevel(), streak };
    atAudio(tHit, () => {
      setPath("ypath", lpath(TS, TH, roundSeed)); setPath("tpath", ""); setStage("hit");
      $("phone").classList.remove("shake"); void $("phone").offsetWidth; $("phone").classList.add("shake");
      if (navigator.vibrate) try { navigator.vibrate([18, 40, 260]); } catch (e) {}
      $("verdict").hidden = false; $("verdict").className = "verdict fly";
      $("vt").textContent = wasRetry ? "Comeback" : j.gold ? "Gold" : "Landed";
      $("vp").textContent = wasRetry ? "Second try, dead on. Streak saved." : j.gold ? "First sound, dead on. No sliding." : "You found it after a little slide. Next time aim straight for it.";
      const joined = bandLevel() - 1; // the layer this hit just added
      if (streak <= 4 && !isHeadliner()) { $("vstreak").hidden = false; $("vstreak").textContent = (streak >= 2 ? streak + " in a row · " : "") + LAYERS[joined] + " joined the band"; }
      else if (streak >= 2) { $("vstreak").hidden = false; $("vstreak").textContent = streak + " in a row"; }
      showBand(joined);
      $("btnAgain").hidden = true; $("btnHear").textContent = "Hear my take"; $("pafter").hidden = false;
    });
    if (encore) { encoreCount++; SIH.ls("sih-encores", encoreCount); SIH.track("encore", "shown"); atAudio(tHit + 2.6, () => { $("stamp").className = "stamp on"; }); }
    if (streak >= 2) FX.streak(api(), { n: streak });
    return;
  }
  // not a hit
  const keep = streak;
  if (!close) streak = 0;
  $("verdict").hidden = false; $("verdict").className = "verdict"; $("pafter").hidden = false;
  if (close) {
    setStage("close"); showBand(-1);
    setPath("ypath", lpath(TS, TS + (TH - TS) * .86, roundSeed)); setPath("tpath", lpath(TS + (TH - TS) * .86, TH, roundSeed));
    const off = j.worst.off;
    $("vt").textContent = "So close"; $("vp").textContent = "Just a hair " + (off > 0 ? "high" : "low") + ". One more go, right now." + (keep ? " Your streak waits." : "");
    $("btnAgain").hidden = true; $("btnHear").hidden = false; $("btnHear").textContent = "Next line"; $("btnHear").dataset.mode = "next"; $("btnNext").textContent = "Try again now";
    $("btnNext").dataset.mode = "close"; SIH.track("round", "close");
    FX.close(api(), { phrase, judge: j, hintMidi: target[j.worst.i] / 100 + j.shift / 100 });
    return;
  }
  setStage("miss"); showBand(-1); $("btnAgain").hidden = false; $("btnHear").textContent = "Hear the difference";
  const frac = heard ? .55 : .25;
  setPath("ypath", lpath(TS, TS + (TH - TS) * frac, roundSeed)); setPath("tpath", lpath(TS + (TH - TS) * frac, TH, roundSeed));
  FX.miss(api(), { phrase, judge: j });
  if (!heard) { $("vt").textContent = "Didn't catch that"; $("vp").textContent = "Sing a bit louder and hold each note for half a second."; $("btnHear").hidden = true; return; }
  const w = j.worst, off = w.off, a = Math.abs(off), how = a < 150 ? "a little" : a < 350 ? "" : "way";
  let txt = (target.length > 1 ? ["The first", "The second", "The third"][w.i] + " note was " : "You were ") + (how ? how + " " : "") + (off > 0 ? "high." : "low.");
  if (target.length > 1 && w.i > 0) { const need = target[w.i] - target[w.i - 1], got = notes[w.i].cents - notes[w.i - 1].cents; if (Math.sign(need) !== Math.sign(got) && Math.abs(got) > 50) txt = "That step goes " + (need > 0 ? "up" : "down") + ", you went " + (got > 0 ? "up" : "down") + "."; }
  $("vt").textContent = "Not quite"; $("vp").textContent = txt + " Here's where it was.";
  const yy = 18 - Math.max(-12, Math.min(12, off / 25));
  $("where").innerHTML = '<div>You<svg viewBox="0 0 200 36"><path d="M2 ' + yy.toFixed(1) + ' H198" stroke="#9b9b9b" stroke-width="4" stroke-linecap="round"/></svg></div><div>The song<svg viewBox="0 0 200 36"><path d="M2 18 H198" stroke="currentColor" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/></svg></div>';
  $("where").hidden = false;
  later(hearDiff, 700);
}
let againFlag = false;
function hearDiff() {
  const j = lastJudge, notes = lastNotes; if (!j || !j.worst || !notes[j.worst.i]) return;
  const i = j.worst.i, mine = grabVoice(notes[i].idx0, 0.9), tt = ctx.currentTime + 0.02;
  const s = ctx.createBufferSource(); s.buffer = mine; const g = ctx.createGain(); g.gain.value = 0.9; s.connect(g); g.connect(master); s.start(tt);
  guide(target[i] / 100 + j.shift / 100, tt + 1.05, 0.9, "ah", 0.24);
}
function grabVoice(fromIdx, sec) {
  const sr = ctx.sampleRate, end = total, start = Math.max(fromIdx, end - ringLen + 1), len = Math.min(end - start, Math.floor(sec * sr));
  const b = ctx.createBuffer(1, Math.max(1, len), sr), d = b.getChannelData(0); let peak = 1e-4;
  for (let i = 0; i < len; i++) { d[i] = ring[(start + i) % ringLen]; peak = Math.max(peak, Math.abs(d[i])); }
  const k = Math.min(8, 0.6 / peak); for (let i = 0; i < len; i++) { const fi = Math.min(1, i / (0.02 * sr), (len - i) / (0.12 * sr)); d[i] *= k * fi; }
  return b;
}
let echoIn = null;
function echo() { if (echoIn) return echoIn; echoIn = ctx.createGain(); const d = ctx.createDelay(2); d.delayTime.value = BEAT * 0.75; const fb = ctx.createGain(); fb.gain.value = 0.38; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
  echoIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master); lp.connect(revSend); return echoIn; }
function voiceCopy(buf, t, rate, g, pan, toEcho) { const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const gg = ctx.createGain(); gg.gain.value = g;
  let node = gg; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; gg.connect(p); node = p; }
  s.connect(gg); node.connect(master); const send = ctx.createGain(); send.gain.value = g * 0.8; gg.connect(send); send.connect(revSend);
  if (toEcho) { const e = ctx.createGain(); e.gain.value = 0.45 * g; gg.connect(e); e.connect(echo()); } s.start(t); }
function playVoice(buf, t, vol = 0.9, gold = false) {
  voiceCopy(buf, t, 1, vol, 0, true); voiceCopy(buf, t + 0.025, Math.pow(2, 12 / 1200), vol * 0.35, -0.6); voiceCopy(buf, t + 0.04, Math.pow(2, -12 / 1200), vol * 0.35, 0.6);
  if (gold) { voiceCopy(buf, t + 0.15, Math.pow(2, 4 / 12), vol * 0.2, -0.35); voiceCopy(buf, t + 0.22, Math.pow(2, 7 / 12), vol * 0.17, 0.35); } // backing vocals: third, then fifth
}
function crowdSings(m, t, times = 1) { // 7 voices sing the player's note back
  for (let k = 0; k < times; k++) for (let v = 0; v < 7; v++) { const g = ctx.createGain(); g.gain.value = 1; let out = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = (v / 3) - 1; g.connect(p); out = p; } out.connect(master); const s = ctx.createGain(); s.gain.value = 0.9; g.connect(s); s.connect(revSend);
    const mm = m + (v % 3 === 0 ? 0 : v % 3 === 1 ? -12 : 0) + (Math.random() - .5) * 0.25; guide(mm, t + k * BEAT * 2 + Math.random() * 0.06, BEAT * 1.6, v % 2 ? "ah" : "oo", 0.05, g); }
  crowd(t, times * BEAT * 2 + 0.5, 0.03);
}
function payoff(info) {
  const t = info.t || ctx.currentTime + 0.05, lvl = info.level, I = chordMidis(0, "M");
  const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  kick(t, bus); crash(t, bus, 0.14); pad(I.concat([tonic + 12]), t, 3.2, 0.09, bus); bass(tonic - 24, t, 3.2, 0.22, bus);
  if (lvl >= 3) drums(t, 6, bus, 0.9);
  if (lvl >= 4) choir(I, t + 0.1, 2.6, bus, 0.04);
  crowd(t + 0.05, 2.6, Math.min(0.08, 0.012 * (info.streak + (isHeadliner() ? 3 : 0))));
  bell(tonic + 12, t, 0.08);
  playVoice(lastVoice, t, 0.9, info.gold);
  if (info.streak >= 3 || isHeadliner()) crowdSings(info.sungMidi, t + 1.3, 1);
  if (info.encore) { bandBed(5, t + 2.6, [[5, "M", 2], [7, "M", 2], [0, "M", 4]], bus); crowdSings(info.sungMidi, t + 2.6 + 4 * BEAT, 3); }
}
function api() { return { ctx, master, revSend, tonic, BEAT, pad, bass, bell, kick, crash, drums, choir, guide, scratch, crowd, crowdSings, payoff, playVoice, voice: () => lastVoice, chordMidis }; }

// ---------- summary + share ----------
function summary() {
  const n = res.length, home = res.filter(r => r !== "m").length, gold = res.filter(r => r === "g").length;
  SIH.track("set", "done-" + home + "of" + n);
  $("sumLbl").textContent = "Night " + (setNo + 1);
  $("sumH").textContent = home + " of " + n + " home";
  $("sumP").textContent = home === n ? "Every line. With no singer to lean on." : home >= 3 ? (gold ? gold + " of them gold. Your ear is better than you think." : "Your ear is better than you think.") : "The first set is the hardest. Your ear warms up fast.";
  $("biglights").innerHTML = res.map(r => '<i class="' + r + '">' + { g: "GOLD", s: "HOME", m: "MISS" }[r] + "</i>").join("");
  $("best").hidden = !best; if (best) $("bestSub").textContent = P[best.id].t + " · " + (best.gold ? "gold" : "landed") + (best.streak >= 2 ? " · " + best.streak + " in a row" : "");
  document.documentElement.style.setProperty("--g", GENRES[best ? P[best.id].g : "pop"].c);
  show("s-sum");
  if (best) later(playBest, 600);
}
function playBest() { // ~6 s: the last bars before the cut, a breath of silence, then your take with the band
  if (!best) return; SIH.track("best", "play"); clearTimers();
  const ph = P[best.id], ns = ph.notes, nPre = ns.length - ph.user; let beat = 0; const starts = ns.map(([s, b]) => { const st = beat; beat += b; return st; });
  const dropBeat = starts[nPre], from = Math.max(0, dropBeat - 6), t0 = ctx.currentTime + 0.1 - from * BEAT;
  const bus = ctx.createGain(); bus.connect(master);
  let cb = 0; const pre = []; ph.chords.forEach(([r, q, b]) => { const s0 = Math.max(cb, from), s1 = Math.min(cb + b, dropBeat); if (s1 > s0) pre.push([r, q, s1 - s0]); cb += b; });
  bandBed(best.level, t0 + from * BEAT, pre, bus);
  if (ph.guide !== false) ns.slice(0, nPre).forEach(([s, b], i) => { if (starts[i] >= from) guide(tonic + s, t0 + starts[i] * BEAT, b * BEAT * 0.95, b >= 2 ? "oo" : "na", 0.22, bus); });
  const dropT = t0 + dropBeat * BEAT; bus.gain.setValueAtTime(1, dropT - 0.005); bus.gain.linearRampToValueAtTime(0, dropT + 0.01);
  const saved = lastVoice; lastVoice = best.voice;
  payoff({ t: dropT + 0.45, level: best.level, gold: best.gold, streak: best.streak, sungMidi: tonic + ns[ns.length - 1][0] });
  lastVoice = saved;
}
$("btnBest").onclick = () => playBest();
$("btnShare").onclick = async () => {
  SIH.track("invite", "click");
  const sq = res.map(r => ({ g: "🟨", s: "🟩", m: "⬛" }[r])).join("");
  const home = res.filter(r => r !== "m").length, url = SIH.home() + "?src=friend";
  const text = "I sang " + home + "/" + res.length + " lines home " + sq + "\nThe singer stops, you finish the line. Bet you can't beat me.";
  if (navigator.share) { try { await navigator.share({ title: "Sing It Home", text, url }); SIH.track("invite", "shared"); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  SIH.copy(text + "\n" + url, "Copied. Send it to a friend."); SIH.track("invite", "copied");
};
$("btnMore").onclick = () => { setNo++; SIH.ls("sih-set", setNo); startSet(); };
$("lnkDone").onclick = () => SIH.track("set", "done-tonight");

// ---------- buttons ----------
$("btnNext").onclick = () => {
  if (state !== "done") return;
  if ($("btnNext").dataset.mode === "close") { $("btnNext").dataset.mode = ""; againFlag = true; closeRetry = true; return startRound(true); }
  againFlag = false; closeRetry = false;
  if (isHeadliner()) return summary();
  setI++; startRound(false);
};
$("btnAgain").onclick = () => { if (state !== "done") return; againFlag = true; closeRetry = false; startRound(true); };
$("btnHear").onclick = () => { if (state !== "done") return;
  if ($("btnHear").dataset.mode === "next") { $("btnHear").dataset.mode = ""; $("btnNext").dataset.mode = ""; streak = 0; SIH.track("round", "close-skip"); againFlag = false; closeRetry = false; if (isHeadliner()) return summary(); setI++; return startRound(false); } if (lastJudge && lastJudge.ok) { if (lastVoice) playVoice(lastVoice, ctx.currentTime + 0.05, 0.9, false); } else hearDiff(); };
$("btnSkip").onclick = () => { if (state !== "listen") return; SIH.track("round", "skip"); finish({ ok: false, per: null }); };

$("btnHumNext").onclick = () => startSet();
$("btnMic").onclick = async () => {
  SIH.track("mic", "tap");
  if (!(await startMic())) return;
  if (!tonic) return startHum();
  show("s-play"); $("cuetxt").textContent = "Stay quiet for a second"; $("syll").textContent = ""; $("tallytxt").textContent = "Getting ready";
  measureRoom(() => { state = "ready"; startSet(); });
};
if (tonic) { $("micH").textContent = "Ready when you are."; $("btnMic").textContent = "Start"; }
SIH.view("play");
if (SIH.app) SIH.showHelp("inapp", () => {});
// test hook
window.__sih = { state: () => state, res: () => res.slice(), log: () => logRows.slice(), sum: () => { res = ["g", "s", "m", "g", "g"]; summary(); } };
})();
