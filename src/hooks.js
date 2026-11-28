// ---------- AI-sung hooks (real voice + backing stems, fixed key, judged octave-equivalent) ----------
// cut: the singer's last sound before the drop (s). tg: target notes [midi, cents, t0, t1] as measured on the vocal stem.
const AH = [
  { id: "h1", f: "01-neon-mile", t: "Neon Mile", g: "pop", w: ["Drive", "me", "down", "the", "neon", "mile"], user: 1, cut: 3.20, dur: 5.3, tg: [[60, -2, 3.28, 4.70]] },
  { id: "h2", f: "02-paper-lanterns", t: "Paper Lanterns", g: "rnb", w: ["Hang", "the", "lanterns", "in", "the", "window", "light"], user: 1, cut: 4.41, dur: 5.9, tg: [[57, -3, 4.49, 5.29]] },
  { id: "h3", f: "03-late-bloom", t: "Late Bloom", g: "pop", w: ["I'm", "a", "late", "bloom,", "all", "the", "way", "home"], user: 1, cut: 6.85, dur: 8.4, tg: [[65, 1, 6.93, 7.80]] },
  { id: "h4", f: "04-dust-road-radio", t: "Dust Road Radio", g: "cty", w: ["Dust", "road", "radio,", "play", "it", "slow"], user: 2, cut: 2.57, dur: 5.2, tg: [[57, 4, 2.65, 3.21], [55, 7, 3.90, 4.56]] },
  { id: "h5", f: "05-hold-the-night", t: "Hold the Night", g: "rock", w: ["We", "were", "made", "to", "hold", "the", "night"], user: 1, cut: 2.67, dur: 4.3, tg: [[64, -4, 2.75, 3.71]] }
];
const AH_SET = ["h1", "h2", "h5", "h4", "h3"]; // the headliner (last) is the easiest landing: a step down from a long note
const AUD = {}; let audioReady = false, audioFailed = false;
AH.forEach(h => { P[h.id] = Object.assign({ audio: h, notes: h.w.map(() => [0, 1]), chords: [[0, "M", 1]] }, h); });
const AUDIO_BASE = (location.pathname.includes("/play") ? "../" : "") + "audio/hooks/";
let rawAudio = null;
function prefetchHooks() { // download early (before Play) so the first round starts at once
  if (rawAudio) return rawAudio;
  rawAudio = Promise.all(AH.map(h => Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + h.f + "-" + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })))))
    .catch(e => { audioFailed = true; return null; });
  return rawAudio;
}
async function decodeHooks() {
  const raw = await prefetchHooks(); if (!raw) return false;
  try {
    await Promise.all(AH.map(async (h, i) => {
      const dec = b => new Promise((ok, no) => ctx.decodeAudioData(b.slice(0), ok, no));
      const [bk, vo] = await Promise.all(raw[i].map(dec));
      AUD[h.id] = { backing: bk, vocal: vo, track: pitchTrack(vo) };
    }));
    audioReady = true; return true;
  } catch (e) { audioFailed = true; return false; }
}
function pitchTrack(buf) { // the AI singer's real pitch, for drawing the line
  const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.round(sr * 0.02), W = 2048, out = [];
  let peak = 0; for (let i = 0; i < d.length; i += 64) peak = Math.max(peak, Math.abs(d[i]));
  for (let s = 0; s + W <= d.length; s += hop) { const fr = d.subarray(s, s + W); let e = 0; for (let i = 0; i < W; i += 4) e += fr[i] * fr[i]; const r = Math.sqrt(e / (W / 4));
    if (r < peak * 0.06) continue; const y = E.yin(fr, sr, 80, 1000, 0.15); if (y.conf < 0.8) continue; out.push({ t: s / sr, m: E.midiOf(y.f) }); }
  const med = out.map((p, i) => E.median(out.slice(Math.max(0, i - 4), i + 5).map(q => q.m))); // smooth: median of 9 frames
  return out.map((p, i) => { let m = p.m; while (m - med[i] > 6) m -= 12; while (med[i] - m > 6) m += 12; return { t: p.t, m: (m + med[i]) / 2 }; }); // fold octave slips
}
function geomAudio(ph) {
  const h = ph.audio, A = AUD[h.id], tr = A ? A.track.filter(p => p.t < h.cut) : [], total = h.dur / BEAT, dropBeat = h.cut / BEAT;
  const all = tr.map(p => p.m).concat(h.tg.map(x => x[0] + x[1] / 100)), ref = Math.round(E.median(all.length ? all : [60]));
  const semis = all.map(m => m - ref), lo = Math.min(...semis, -3) - 1, hi = Math.max(...semis, 3) + 1;
  const xOf = beat => 16 + 340 * beat / total, yOf = semi => 196 - 162 * (semi - lo) / (hi - lo);
  const pitchAt = beat => { const t = beat * BEAT; let v = tr.length ? tr[0].m : ref; for (const p of tr) { if (p.t > t) break; v = p.m; } return v - ref; };
  const nPre = h.w.length - h.user, first = tr.length ? tr[0].t : 0.2, starts = h.w.map((_, i) => i < nPre ? (first + (h.cut - first) * i / nPre) / BEAT : (h.tg[i - nPre] ? h.tg[i - nPre][2] / BEAT : total));
  const last = h.tg[h.tg.length - 1];
  return { ns: [[last[0] + last[1] / 100 - ref, 1]], starts, total, dropBeat, xOf, yOf, pitchAt, blind: false, ref };
}
function scheduleAudio(withDrop) {
  const h = phrase.audio, A = AUD[h.id], t0 = ctx.currentTime + 0.12, stopT = withDrop ? t0 + h.cut : t0 + h.dur;
  const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  [A.backing, A.vocal].forEach(b => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(bus); s.start(t0); s.stop(stopT + 0.05); });
  bus.gain.setValueAtTime(1, stopT - 0.008); bus.gain.linearRampToValueAtTime(0, stopT + 0.004); // everything stops with the singer
  if (withDrop) roundDropT = t0 + h.cut;
  return (stopT - ctx.currentTime) * 1000;
}
function stemFrom(buf, t, from, to, vol, out = master) { const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain(); g.gain.value = vol;
  g.gain.setValueAtTime(vol, t + Math.max(0.05, (to - from) - 0.3)); g.gain.linearRampToValueAtTime(0, t + (to - from)); s.connect(g); g.connect(out); s.start(t, from, to - from + 0.05); return g; }
function payoffAudio(info) {
  const h = (info.phrase || phrase).audio, A = AUD[h.id], t = info.t || ctx.currentTime + 0.03, tail = h.dur - h.cut;
  stemFrom(A.backing, t, h.cut, h.dur, 1.0); // the band comes back exactly where it stopped
  crash(t, master, 0.1); crowd(t + 0.05, tail + 1, Math.min(0.08, 0.012 * (info.streak + (isHeadliner() ? 3 : 0))));
  playVoice(lastVoice, t, 0.95);
  if (info.gold) { const g = stemFrom(A.vocal, t + 0.02, h.cut, h.dur, 0.28); const s = ctx.createGain(); s.gain.value = 0.6; g.connect(s); s.connect(revSend); } // gold: the singer joins you
  if (info.streak >= 3 || isHeadliner()) crowdSings(info.sungMidi, t + Math.min(1.3, tail), 1);
  if (info.encore) { stemFrom(A.backing, t + tail + 0.2, Math.max(0, h.cut - 2), h.dur, 0.9); crowdSings(info.sungMidi, t + tail + 0.4, 3); }
}
function hearDiffAudio(i, mine) { const h = phrase.audio, x = h.tg[i], tt = ctx.currentTime + 0.02;
  const s = ctx.createBufferSource(); s.buffer = mine; s.connect(master); s.start(tt); stemFrom(AUD[h.id].vocal, tt + 1.05, x[2], x[3], 1.0); }
function playBestAudio() { const ph = P[best.id], h = ph.audio, A = AUD[h.id], from = Math.max(0, h.cut - 3), t0 = ctx.currentTime + 0.1;
  const bus = ctx.createGain(); bus.connect(master); [A.backing, A.vocal].forEach(b => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(bus); s.start(t0, from, h.cut - from); });
  const saved = lastVoice; lastVoice = best.voice; payoffAudio({ t: t0 + (h.cut - from) + 0.25, gold: best.gold, streak: best.streak, phrase: ph, sungMidi: h.tg[h.tg.length - 1][0] }); lastVoice = saved; }
