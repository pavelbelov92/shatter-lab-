(() => {
const $ = id => document.getElementById(id), E = DropEngine;
const DEBUG = /[?&]debug/.test(location.search); window.SIH_DEBUG = DEBUG;
const BEAT = 0.42;
const GENRES = { pop: { c: "#2f2bff", on: "#f7f7f5", n: "Pop" }, rnb: { c: "#c8f542", on: "#141414", n: "R&B" }, cty: { c: "#ffb020", on: "#141414", n: "Country" }, rock: { c: "#ff5a36", on: "#141414", n: "Rock" } };
// each song has its own color, like an album cover; GENRES is only the fallback
const W_ = "#f7f7f5", K_ = "#141414";
const SONGC = { "Neon Mile": ["#2f2bff", W_], "Paper Lanterns": ["#c8f542", K_], "Late Bloom": ["#ff7ac0", K_], "Dust Road Radio": ["#ffb020", K_], "Hold the Night": ["#ff5a36", K_],
  "Static Hearts": ["#00c2a8", K_], "Slow Motion": ["#b9a6ff", K_], "Gold Line": ["#ffd60a", K_], "Front Porch": ["#8fd3ff", K_], "Amplifier": ["#e8202a", W_], Finale: ["#5b1fd1", W_],
  "Call Me Home": ["#4fd1ff", K_], "Golden in the Dark": ["#ff9e7a", K_], "Into the Light": ["#ff2f6d", K_], "Say My Name": ["#ff4fd8", K_], "Long Way Home": ["#e2884a", K_],
  "Porch Light": ["#9be37a", K_], "Back Roads": ["#2fb36b", K_], "Happy Birthday": ["#ff8a00", K_], "Louder Than the Storm": ["#00a3ff", K_], "Turn the City Loud": ["#e5ff00", K_], "We Won't Fall Down": ["#00d18f", K_] };
function colOf(g, t) { const s = t && SONGC[t]; return s ? { c: s[0], on: s[1] } : (GENRES[g] || GENRES.pop); }
function setG(g, t) { const G0 = colOf(g, t), r = document.documentElement.style; r.setProperty("--g", G0.c); r.setProperty("--on", G0.on); }
setG("pop");
// Phrases in semitones from the player's tonic (major key). notes: [semitone, beats]; user: how many final notes the player sings.
// w: one sung syllable per note (shown as the lyric; the player's syllables become empty boxes). chords: [root, "M"|"m", beats].
// guide:false = Blind (chords only, no singer). Endings vary on purpose: home (0), the third (4), the fifth (7), or 2 over the V chord.
const P = {
  "1a": { t: "Neon Mile", g: "pop", w: ["I","can","hear","it","call","me","back","home"], notes: [[0,1],[4,1],[2,1],[5,.5],[4,.5],[2,1],[-1,1],[0,2]], user: 1, chords: [[0,"M",3],[5,"M",1.5],[7,"M",1.5],[0,"M",2]] },
  "1b": { t: "Paper Lanterns", g: "rnb", w: ["pa","per","lan","terns","light","up","the","sky"], notes: [[7,1],[5,.5],[4,.5],[5,1],[9,1],[7,1],[2,1],[4,2]], user: 1, chords: [[0,"M",2],[9,"m",2],[7,"M",2],[0,"M",2]] },
  "1c": { t: "Dust Road Radio", g: "cty", w: ["turn","the","ra","di","o","up","let","it","ride"], notes: [[4,.5],[5,.5],[7,1],[9,1],[7,.5],[5,.5],[4,1],[5,1],[7,2]], user: 1, chords: [[0,"M",2],[5,"M",2],[7,"M",2],[0,"M",2]] },
  "2a": { t: "Late Bloom", g: "pop", w: ["I'm","a","late","bloom","just","watch","me","grow"], notes: [[0,1],[2,1],[4,1],[5,1],[4,1],[2,1],[5,1],[4,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[7,"M",3],[0,"M",2]] },
  "2b": { t: "Static Hearts", g: "rock", w: ["sta","tic","hearts","we're","turn","ing","up","the","sound"], notes: [[4,1],[4,.5],[5,.5],[7,1],[5,1],[4,1],[2,1],[9,1],[7,2]], user: 2, chords: [[0,"M",2],[9,"m",2],[5,"M",3],[0,"M",2]] },
  "2c": { t: "Slow Motion", g: "rnb", w: ["fall","ing","in","slow","mo","tion","with","you"], notes: [[7,1],[9,1],[7,1],[4,1],[5,1],[4,1],[4,1],[2,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[9,"m",2],[7,"M",3]] },
  "3a": { t: "Gold Line", g: "pop", hook: true, w: ["sing","it","down","the","gold","line"], notes: [[0,1],[4,1],[7,2],[5,1],[2,1],[0,2]], user: 3, chords: [[0,"M",4],[5,"M",1],[7,"M",1],[0,"M",2]] },
  "3b": { t: "Front Porch", g: "cty", hook: true, w: ["sit","ting","on","the","front","porch"], notes: [[0,1],[0,1],[2,1],[4,1],[5,1],[7,2]], user: 3, chords: [[0,"M",2],[5,"M",2],[0,"M",3]] },
  "3c": { t: "Amplifier", g: "rock", hook: true, w: ["turn","me","up","am","pli","fy"], notes: [[9,1],[7,1],[5,1],[4,1],[2,1],[0,2]], user: 3, chords: [[5,"M",2],[0,"M",1],[9,"m",1],[7,"M",1],[0,"M",2]] },
  "4a": { t: "Blind: Home", g: "rnb", guide: false, w: null, notes: [[0,8],[0,2]], user: 1, chords: [[0,"M",2],[5,"M",2],[7,"M",4],[0,"M",2]] },
  "4b": { t: "Blind: Night Drive", g: "pop", guide: false, w: null, notes: [[0,8],[0,2]], user: 1, chords: [[0,"M",2],[9,"m",2],[5,"M",2],[7,"M",2],[0,"M",2]] },
  "4c": { t: "Blind: Two Steps", g: "rock", guide: false, w: null, notes: [[0,6],[-1,1],[0,2]], user: 2, chords: [[0,"M",2],[5,"M",2],[7,"M",3],[0,"M",2]] }
};
// The last line of every set is the Headliner: full band, and picked so it is likely to land (peak-end).
const SETS = [["1a","1b","2a","2b","1c"], ["2c","3a","2b","4a","1b"], ["3b","2a","3c","4b","1c"], ["4c","3a","2c","3b","1a"]];
// ---------- AI-sung hooks (real voice + backing stems, fixed key, judged octave-equivalent) ----------
// cut: the singer's last sound before the drop (s). tg: target notes [midi, cents, t0, t1] as measured on the vocal stem.
const AH = [
  { id: "h1", f: "01-neon-mile", t: "Neon Mile", g: "pop", w: ["Drive", "me", "down", "the", "neon", "mile"], user: 1, cut: 3.20, dur: 5.3, tg: [[60, -2, 3.28, 4.70]] },
  { id: "h2", f: "02-paper-lanterns", t: "Paper Lanterns", g: "rnb", w: ["Hang", "the", "lanterns", "in", "the", "window", "light"], user: 1, cut: 4.41, dur: 5.9, tg: [[57, -3, 4.49, 5.29]] },
  { id: "h3", f: "03-late-bloom", t: "Late Bloom", g: "pop", w: ["I'm", "a", "late", "bloom,", "all", "the", "way", "home"], user: 1, cut: 6.85, dur: 8.4, tg: [[65, 1, 6.93, 7.80]] },
  { id: "h4", f: "04-dust-road-radio", t: "Dust Road Radio", g: "cty", w: ["Dust", "road", "radio,", "play", "it", "slow"], user: 2, cut: 2.57, dur: 5.2, tg: [[57, 4, 2.65, 3.21], [55, 7, 3.90, 4.56]] },
  { id: "h5", f: "05-hold-the-night", t: "Hold the Night", g: "rock", w: ["We", "were", "made", "to", "hold", "the", "night"], user: 1, cut: 2.67, dur: 4.3, tg: [[64, -4, 2.75, 3.71]] },
  // 29.11: more songs (public-domain + own). The AI voice is left untouched (tuning by code made it sound buzzy); it already sings within ~10 cents
  { id: "h6", f: "08-call-me-home", t: "Call Me Home", g: "pop", w: ["Call", "me", "when", "you're", "home"], user: 1, cut: 2.39, dur: 5.2, tg: [[55, 8, 2.75, 3.66]] },
  { id: "h7", f: "09-golden-dark", t: "Golden in the Dark", g: "pop", w: ["Golden", "in", "the", "dark"], user: 1, cut: 2.67, dur: 6.4, tg: [[62, 8, 2.73, 4.89]] },
  { id: "h8", f: "10-into-the-light", t: "Into the Light", g: "rock", w: ["Run", "into", "the", "light"], user: 1, cut: 1.72, dur: 5.3, tg: [[62, -2, 1.75, 3.7]] },
  { id: "h9", f: "11-say-my-name", t: "Say My Name", g: "rnb", w: ["Say", "my", "name", "tonight"], user: 1, cut: 1.85, dur: 4.6, bpm: 88, tg: [[62, -2, 2.44, 3.07]] },
  { id: "h10", f: "12-long-way-home", t: "Long Way Home", g: "cty", w: ["Take", "the", "long", "way", "home"], user: 1, cut: 2.32, dur: 6.3, bpm: 92, tg: [[55, -2, 2.59, 4.74]] },
  { id: "h11", f: "13-porch-light", t: "Porch Light", g: "cty", w: ["Leave", "the", "porch", "light", "on"], user: 1, cut: 4.88, dur: 8.9, tg: [[62, -2, 4.95, 7.26]] },
  { id: "h12", f: "14-back-roads", t: "Back Roads", g: "cty", w: ["Back", "roads", "and", "starlight"], user: 1, cut: 2.34, dur: 6.8, tg: [[48, -2, 2.55, 5.2]] },
  { id: "h13", f: "15-happy-birthday", t: "Happy Birthday", g: "pop", w: ["Happy", "birthday", "to", "you"], user: 1, cut: 2.16, dur: 5.4, bpm: 90, tg: [[65, 8, 2.2, 3.8]] },
  { id: "h14", f: "17-louder-than-the-storm", t: "Louder Than the Storm", g: "rock", w: ["Louder", "than", "the", "storm"], user: 1, cut: 1.49, dur: 6.0, tg: [[59, -2, 1.63, 4.19]] },
  { id: "h15", f: "18-city-loud", t: "Turn the City Loud", g: "rock", w: ["Turn", "the", "city", "loud"], user: 1, cut: 1.55, dur: 5.0, tg: [[59, -2, 1.64, 3.43]] },
  { id: "h16", f: "19-wont-fall-down", t: "We Won't Fall Down", g: "pop", w: ["We", "won't", "fall", "down"], user: 1, cut: 1.35, dur: 6.5, tg: [[60, 8, 1.5, 4.92]] }
];
// Line drops: the same songs, but the singer stops earlier and you sing the last 2-3 words (two notes, measured with pyin on the vocal stem)
const LH = [
  { id: "l1", base: "h1", user: 2, cut: 2.0, tg: [[62, -2, 2.18, 3.10], [60, -2, 3.28, 4.70]] },   // "neon mile": D4 then C4
  { id: "l2", base: "h10", user: 2, cut: 1.42, tg: [[57, 8, 1.46, 2.12], [55, -2, 2.61, 4.74]] },  // "way home": A3 then G3
  { id: "l3", base: "h5", user: 3, cut: 1.80, tg: [[68, -2, 2.28, 2.66], [64, -2, 2.78, 3.71]] },  // "hold the night": G#4 then E4
  // 1.12: more places to stop in the same recordings, so the songs last longer (notes measured with pyin on each vocal stem, tools/measure.py)
  { id: "l4", base: "h2", user: 2, cut: 3.30, tg: [[64, -2, 3.41, 4.41], [57, -3, 4.49, 5.29]] },  // "window light": E4 then A3
  { id: "l5", base: "h3", user: 4, cut: 4.05, tg: [[67, 8, 4.41, 6.29], [65, 1, 6.93, 7.80]] },   // "all the way home": a long G4, then F4
  { id: "l6", base: "h6", user: 3, cut: 1.36, tg: [[59, -2, 1.39, 1.80], [55, 8, 2.75, 3.66]] },  // "when you're home": B3 then G3
  { id: "l7", base: "h7", user: 3, cut: 1.68, tg: [[64, 8, 1.70, 2.42], [62, 8, 2.73, 4.89]] },   // "in the dark": E4 then D4
  { id: "l8", base: "h8", user: 2, cut: 1.17, tg: [[64, -2, 1.31, 1.72], [62, -2, 1.75, 3.70]] }, // "the light": E4 then D4
  { id: "l9", base: "h12", user: 3, cut: 1.30, tg: [[55, -2, 1.33, 1.79], [48, -2, 2.57, 5.20]] }, // "roads and starlight": G3, down to C3
  { id: "l10", base: "h14", user: 3, cut: 1.06, tg: [[59, -2, 1.10, 1.36], [59, -2, 1.63, 4.19]] }, // "than the storm": B3 twice
  { id: "l11", base: "h15", user: 2, cut: 0.92, tg: [[66, -2, 0.99, 1.30], [59, -2, 1.64, 3.43]] }, // "city loud": F#4, down to B3
  { id: "l12", base: "h16", user: 2, cut: 0.88, tg: [[62, 8, 0.91, 1.11], [60, -2, 1.40, 4.92]] }  // "fall down": D4 then C4
].map(l => Object.assign({}, AH.find(h => h.id === l.base), l, { line: true }));
LH.forEach(l => AH.push(l));
// one-word drops that stop somewhere new in a song you know
[{ id: "q1", base: "h4", user: 1, cut: 3.70, tg: [[55, 7, 3.90, 4.56]] }] // "slow" alone: G3
  .forEach(q => AH.push(Object.assign({}, AH.find(h => h.id === q.base), q)));
const AH_SET = ["h1", "h2", "h5", "h4", "h3"]; // the headliner (last) is the easiest landing: a step down from a long note
// Nights 2+ also use real AI voices (no more synth). Headliner = a long held home note. Synth SETS stay only as a fallback if audio fails.
// ---------- the tour: Garage -> Bar -> Club -> Theater -> Arena ----------
// A set is 3 quick drops (one word), then a line (2-3 words), then the Headliner. Headliner = a long held note, or a chorus where you and
// the singer trade lines (drops: 3 = you take three words, the singer finishes the song; 4 = the last line is all yours).
// The Garage is free forever and ends with the first call-and-response; the paywall comes right after it. alt = hook used if the chorus didn't load.
const TOUR = [
  { id: "garage", n: "Garage", free: true, d: "Where it starts. Free forever.", sets: [
    { quick: ["h1", "h2", "h5"], line: "h4", head: "h3" },
    { quick: ["h6", "h9", "h8"], line: "l1", head: { ch: "c1", drops: 3, alt: "h7" } }] },
  { id: "bar", n: "Bar", d: "Two-word lines and new songs.", sets: [{ quick: ["h15", "h12", "h16"], line: "l2", head: "h11" },
    { quick: ["h14", "q1", "h13"], line: "l11", head: "l5" }] },
  { id: "club", n: "Club", d: "Harder notes, a louder room.", sets: [{ quick: ["l10", "l8", "h10"], line: "l3", head: "h7" },
    { quick: ["l12", "l6", "h13"], line: "l9", head: "h14" }] },
  { id: "theater", n: "Theater", d: "A whole chorus with the singer.", sets: [{ quick: ["l7", "h11", "l4"], line: "h4", head: { ch: "c2", drops: 4, alt: "h12" } }] },
  { id: "arena", n: "Arena", d: "Four drops in one chorus.", sets: [{ quick: ["h16", "l8", "l11"], line: "l1", head: { ch: "c1", drops: 4, alt: "h3" } }] }
];
const FLAT = []; TOUR.forEach((v, vi) => v.sets.forEach((S, si) => FLAT.push({ vi, si, S })));
const TQ = new URLSearchParams(location.search), TOUR_ALL = TQ.has("tour"); // ?tour=all opens every venue (for testing)
function spot(n = setNo) { return FLAT[Math.min(n, FLAT.length - 1)]; }
function venueOf(n = setNo) { return TOUR[spot(n).vi]; }
function unlocked(vi) { return vi === 0 || TOUR_ALL || SIH.ls("sih-pass") === "1"; }
function lastOfVenue(n = setNo) { const p = spot(n); return p.si === TOUR[p.vi].sets.length - 1; }
function savedTourSet() {
  const saved = SIH.ls("sih-set");
  // Older versions saved the next set only when its button was tapped.
  // A scored Garage poster confirms the first set ended. An explicit replay (0) wins.
  if (saved === null && wall().some(poster => poster && poster.v === TOUR[0].n && poster.h)) {
    SIH.ls("sih-set", 1);
    return 1;
  }
  const index = Number(saved);
  return Number.isInteger(index) && FLAT[index] && unlocked(FLAT[index].vi) ? index : 0;
}
function nextPlayableSet() {
  const next = FLAT[setNo + 1];
  return next && unlocked(next.vi) ? setNo + 1 : setNo;
}
function rememberSet(index) {
  resumeSet = index;
  SIH.ls("sih-set", index);
}
const uniqF = list => list.filter((h, i) => list.findIndex(x => x.f === h.f) === i);
const AH_FIRST = uniqF(AH.filter(h => AH_SET.includes(h.id))), AH_MORE = uniqF(AH.filter(h => !AH_FIRST.some(x => x.f === h.f)));
function setAud(f, obj) { AH.forEach(h => { if (h.f === f) AUD[h.id] = obj; }); } // a line drop shares the stems of its song
let moreReady = false, moreP = null;
const AUD = {}; let audioReady = false, audioFailed = false;
AH.forEach(h => { P[h.id] = Object.assign({ audio: h, notes: h.w.map(() => [0, 1]), chords: [[0, "M", 1]] }, h); });
const AUDIO_BASE = (location.pathname.includes("/play") ? "../" : "") + "audio/hooks/";
let rawAudio = null;
function prefetchHooks() { // download early (before Play) so the first round starts at once
  if (rawAudio) return rawAudio;
  rawAudio = Promise.all(AH_FIRST.map(h => Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + h.f + "-" + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })))))
    .catch(e => { audioFailed = true; return null; });
  return rawAudio;
}
async function decodeHooks() {
  const raw = await prefetchHooks(); if (!raw) return false;
  try {
    await Promise.all(AH_FIRST.map(async (h, i) => {
      const dec = b => new Promise((ok, no) => ctx.decodeAudioData(b.slice(0), ok, no));
      const [bk, vo] = await Promise.all(raw[i].map(dec));
      setAud(h.f, { backing: bk, vocal: vo, track: pitchTrack(vo) });
    }));
    audioReady = true; moreHooks(); return true;
  } catch (e) { audioFailed = true; return false; }
}
function moreHooks() { // the songs for night 2+ load in the background while night 1 plays
  if (moreP) return moreP;
  const dec = b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no));
  moreP = Promise.all(AH_MORE.map(h => Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + h.f + "-" + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(dec)))
    .then(([bk, vo]) => { setAud(h.f, { backing: bk, vocal: vo, track: pitchTrack(vo) }); })))
    .then(() => { moreReady = true; return true; }).catch(() => false);
  return moreP;
}
function pitchTrack(buf) { // the AI singer's real pitch, for drawing the line
  const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.round(sr * 0.02), W = 2048, out = [];
  let peak = 0; for (let i = 0; i < d.length; i += 64) peak = Math.max(peak, Math.abs(d[i]));
  for (let s = 0; s + W <= d.length; s += hop) { const fr = d.subarray(s, s + W); let e = 0; for (let i = 0; i < W; i += 4) e += fr[i] * fr[i]; const r = Math.sqrt(e / (W / 4));
    if (r < peak * 0.06) continue; const y = E.yin(fr, sr, 80, 1000, 0.15); if (y.conf < 0.8) continue; out.push({ t: s / sr, m: E.midiOf(y.f) }); }
  const med = out.map((p, i) => E.median(out.slice(Math.max(0, i - 4), i + 5).map(q => q.m))); // smooth: median of 9 frames
  return out.map((p, i) => { let m = p.m; while (m - med[i] > 6) m -= 12; while (med[i] - m > 6) m += 12; return { t: p.t, m: (m + med[i]) / 2 }; }); // fold octave slips
}
// when a line has more words than judged notes ("all the way home" = 2 notes), the words in between share the gap
function userStart(h, k) { const T = h.tg, n = h.user; if (T.length >= n) return T[k][2]; if (k === 0) return T[0][2]; if (k === n - 1) return T[T.length - 1][2];
  const a = T[0][3], b = T[T.length - 1][2]; return a + (b - a) * k / (n - 1); }
function geomAudio(ph) {
  const h = ph.audio, A = AUD[h.id], trAll = A ? A.track : [], tr = A ? A.track.filter(p => p.t < h.cut) : [], total = h.dur / BEAT, dropBeat = h.cut / BEAT;
  const all = tr.map(p => p.m).concat(h.tg.map(x => x[0] + x[1] / 100)), ref = Math.round(E.median(all.length ? all : [60]));
  const semis = all.map(m => m - ref), lo = Math.min(...semis, -3) - 1, hi = Math.max(...semis, 3) + 1;
  const xOf = beat => 16 + 340 * beat / total, yOf = semi => 196 - 162 * (semi - lo) / (hi - lo);
  const pitchAt = beat => { const t = beat * BEAT; let v = tr.length ? tr[0].m : ref; for (const p of trAll) { if (p.t > t) break; v = p.m; } return v - ref; };
  const nPre = h.w.length - h.user, first = tr.length ? tr[0].t : 0.2, starts = h.w.map((_, i) => i < nPre ? (first + (h.cut - first) * i / nPre) / BEAT : userStart(h, i - nPre) / BEAT);
  const last = h.tg[h.tg.length - 1];
  return { ns: [[last[0] + last[1] / 100 - ref, 1]], starts, total, dropBeat, xOf, yOf, pitchAt, blind: false, ref };
}
let lastT0 = 0, nextT0 = 0;
function scheduleAudio(withDrop, from = 0, countInBeats = 0, at = 0, loop = false) { // from > 0: a retry starts a couple of seconds before the cut, not from the top. at: start exactly then. loop: this is the listen-through, the drop pass follows on the beat
  const h = phrase.audio, A = AUD[h.id], tp = grooveFor(h); let t0 = at || ctx.currentTime + 0.12;
  if (countInBeats) { const a = tp.anchor % tp.T; t0 += countInBeats * tp.T + 0.05; for (let k = countInBeats; k >= 1; k--) stick(t0 + a - k * tp.T, k === 1 ? 0.6 : 0.45); entryLog = { countIn: +(countInBeats * tp.T).toFixed(2), T: +tp.T.toFixed(3) }; }
  if (groove.on && from > 0) { const off = tp.anchor - from; t0 = grooveBeat(t0 + off) - off; } // a retry joins the beat that is still playing
  let stopT = withDrop ? t0 + h.cut - from : t0 + h.dur - from; lastT0 = t0;
  if (loop) { const end = h.tg[h.tg.length - 1][3]; nextT0 = t0 + Math.ceil((end + 0.25) / tp.T) * tp.T; stopT = Math.min(stopT, nextT0 + 0.1); } // no dead air between the two passes: the second starts on the first beat after the last sung note
  grooveStop(t0); const bus = ctx.createGain(), vb = ctx.createGain(), vm = ctx.createGain(); bus.gain.value = 1; vb.gain.value = 1; bus.connect(master); vb.connect(vm); vm.connect(master);
  const step = withDrop ? roundStep : 0; // song mastery: 1 = the singer fades out halfway through the line, 2 = from memory, only the band
  if (step >= 2) vm.gain.value = 0;
  else if (step === 1) { const tr = A.track || [], first = tr.length ? tr[0].t : 0.2, mid = t0 + first + (h.cut - first) * 0.5 - from;
    if (mid <= t0 + 0.05) vm.gain.value = 0; else { vm.gain.setValueAtTime(1, mid); vm.gain.linearRampToValueAtTime(0, mid + 0.6); } }
  if (from > 0) { [bus, vb].forEach(g => { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + 0.04); }); }
  [[A.backing, bus], [A.vocal, vb]].forEach(([b, out]) => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(t0, from); s.stop(stopT + 0.12); });
  if (withDrop) { // the hand-off: the notes stop, the singer pulls back with a breath and an echo, the beat keeps going
    bus.gain.setValueAtTime(1, stopT - 0.02); bus.gain.linearRampToValueAtTime(0, stopT + 0.01);
    vb.gain.setValueAtTime(1, stopT - 0.05); vb.gain.linearRampToValueAtTime(0, stopT + 0.03);
    if (!step) { breath(stopT + 0.02); handoffEcho(A.vocal, h.cut, stopT); } // with the singer gone there is no hand-off to hear
    const anchor = t0 + tp.anchor - from; grooveStart(anchor, tp.T, stopT - 0.01);
  } else { const f = loop ? 0.12 : 0.008; [bus, vb].forEach(g => { g.gain.setValueAtTime(1, stopT - f); g.gain.linearRampToValueAtTime(0, stopT + 0.004); }); }
  if (withDrop) roundDropT = t0 + h.cut - from;
  clapLog = null; if (mode === "tour" && streak >= 2 && !isHeadliner()) clapAlong(t0 + tp.anchor - from, tp.T, t0 + 0.2, stopT - 0.08, bus); // also under the first full listen of a line
  return (stopT - ctx.currentTime) * 1000;
}
// a streak you can hear: from two hits in a row the room claps along on the beat while the singer sings. A miss and it is gone.
let clapNoise = null;
function clapAlong(anchor, T, from, to, out) {
  const people = [3, 5, 8, 12, 16][spot().vi] || 5, vol = Math.min(0.12, (0.035 + 0.02 * (streak - 1)) * (0.6 + 0.4 * crowdK())); let n = 0; // louder with the streak and with the room
  for (let k = Math.ceil((from - anchor) / T); anchor + k * T < to; k++) { if (T < 0.45 && (k % 2 + 2) % 2 !== 1) continue; const tb = anchor + k * T; n++; // every beat; only 2 and 4 when the song is fast
    for (let i = 0; i < people; i++) clapOne(tb + Math.random() * 0.04 - 0.012, vol * (0.5 + Math.random() * 0.5) / Math.sqrt(people / 3), out); }
  clapLog = { streak, beats: n, people, vol: +vol.toFixed(3), real: !!roomBuf[roomSize()] }; SIH.track("streak", "claps-" + Math.min(streak, 5)); }
function clapOne(t, v, out) { const tt = Math.max(ctx.currentTime, t), tk = roomTake("clap"), src = ctx.createBufferSource(), g = ctx.createGain(); // a real hand clap, each one pitched a little differently; a noise burst until the takes load
  if (tk) { src.buffer = tk.b; src.playbackRate.value = 0.8 + Math.random() * 0.45; g.gain.value = v * 2.4; src.connect(g); g.connect(out); src.start(tt, tk.at, tk.dur); return; }
  if (!clapNoise) clapNoise = noiseBuf(0.12); src.buffer = clapNoise; const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900 + Math.random() * 1500; bp.Q.value = 1.2;
  g.gain.setValueAtTime(v, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.09); src.connect(bp); bp.connect(g); g.connect(out); src.start(tt); src.stop(tt + 0.12); }
// misses are not all the same: silence gets no sound at all, a near one a kind "ooh" from the room, a far one the record scratch, and a second miss in a row gets the room clapping you back in
let missRow = 0, missLog = "";
function missSound(heard, near, j) { const t = ctx.currentTime + 0.02; let k = !heard ? "quiet" : missRow >= 2 ? "encourage" : near >= 0.4 ? "ooh" : "scratch";
  if (k === "ooh" && !room("ooh", t + 0.05, 0.5 * (0.7 + 0.3 * crowdK()))) k = "scratch";
  if (k === "scratch") FX.miss(api(), { phrase, judge: j }); if (k === "encourage") encourage();
  missLog = k; SIH.track("room", "miss-" + k); }
function encourage() { const T0 = groove.on ? groove.T : BEAT, T = T0 < 0.45 ? T0 * 2 : T0, a = groove.on ? grooveBeat(ctx.currentTime + 0.3) : ctx.currentTime + 0.35, people = [3, 5, 8, 12, 16][mode === "tour" ? spot().vi : 1] || 5;
  for (let k = 0; k < 8; k++) for (let i = 0; i < people; i++) clapOne(a + k * T + Math.random() * 0.04 - 0.012, (0.03 + 0.006 * k) * (0.6 + 0.4 * crowdK()) * (0.5 + Math.random() * 0.5) / Math.sqrt(people / 3), master); }
let clapLog = null, entryLog = null;
function stick(t, v = 0.45) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(2300, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.035);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.002); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.09);
  if (!clapNoise) clapNoise = noiseBuf(0.12); const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = clapNoise; hp.type = "highpass"; hp.frequency.value = 3500;
  ng.gain.setValueAtTime(v * 0.35, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.025); n.connect(hp); hp.connect(ng); ng.connect(master); n.start(t); n.stop(t + 0.04); }
// three dots before your turn go out on the beat, so SING NOW is never a surprise
function runUp(ms, T) { const el = $("pstatus"), n = Math.min(3, Math.floor((ms - 120) / (T * 1000)));
  for (let k = n; k >= 1; k--) later(() => { if (state !== "play") return; el.classList.add("cdn"); $("s-play").classList.add("count"); el.innerHTML = '<span class="cd" aria-label="' + k + '">' + "<i></i>".repeat(k) + "</span>"; }, ms - k * T * 1000); }
function stemFrom(buf, t, from, to, vol, out = master) { const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain(); g.gain.value = vol;
  g.gain.setValueAtTime(vol, t + Math.max(0.05, (to - from) - 0.3)); g.gain.linearRampToValueAtTime(0, t + (to - from)); s.connect(g); g.connect(out); s.start(t, from, to - from + 0.05); return g; }
// ---------- every venue is its own room ----------
// The Garage is close and short; each bigger room rings longer, sends your word back more times and lands the band's hit lower and wider.
// ir: how long the room rings (s) · wet: how much of your voice goes into it · dly: when your voice comes back (under 0.3 = seconds, a slap off a near wall; else beats of the song)
// fb: how many times it comes back · ech: how loud · rep: copies of your word drawn under it · sub: low boom under the hit · slap: the hit coming back off the far wall
const HALL = [
  { ir: 1.0, wet: 0.5, dly: 0.11, fb: 0.1, ech: 0.3, rep: 0, sub: 0, slap: 0 },
  { ir: 1.3, wet: 0.58, dly: 0.15, fb: 0.2, ech: 0.38, rep: 1, sub: 0, slap: 0 },
  { ir: 1.8, wet: 0.68, dly: 0.5, fb: 0.3, ech: 0.45, rep: 2, sub: 0.5, slap: 0 },
  { ir: 2.6, wet: 0.85, dly: 0.75, fb: 0.4, ech: 0.5, rep: 3, sub: 0.75, slap: 0.22 },
  { ir: 4.0, wet: 1.0, dly: 1, fb: 0.5, ech: 0.55, rep: 4, sub: 1, slap: 0.32 }];
let hallForce = -1; // the tour pass lets you hear your best line in the Arena before you get there
function hallNo() { return hallForce >= 0 ? hallForce : mode === "tour" ? spot().vi : -1; }
function hall() { return HALL[hallNo()] || HALL[2]; }
const hallIR = {}; let hallT = 0.5;
function hallDelay() { const p = hall(); return p.dly < 0.3 ? p.dly : Math.min(1.9, p.dly * hallT); }
function setHall() { if (!ctx || !reverb) return; const p = hall(); reverb.buffer = hallIR[p.ir] || (hallIR[p.ir] = makeIR(p.ir)); }
function tom(t, f, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.2);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.28); }
function subBoom(t, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.45);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.75); }
function swell(t0, t1, vol) { const d = Math.max(0.08, t1 - t0), s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(d + 0.05); bp.type = "bandpass"; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(700, t0); bp.frequency.exponentialRampToValueAtTime(5200, t1); g.gain.setValueAtTime(0.001, t0); g.gain.exponentialRampToValueAtTime(vol, t1); g.gain.linearRampToValueAtTime(0, t1 + 0.03);
  s.connect(bp); bp.connect(g); g.connect(master); s.start(t0); s.stop(t1 + 0.05); }
// the band never comes back the same way twice in a row. The slam on the beat is always there; around it: a tom fill into it, a swell into it, or a second landing two beats later.
// Gold rings a bell on your note. A big room adds a low boom, and the hit comes back off the far wall.
let inLast = "", inLog = null;
function bandIn(info, t, T, tail) { const p = hall(), lead = t - ctx.currentTime, ok2 = tail > 2 * T + 0.6;
  const can = (lead >= 0.26 ? ["fill", "swell", "double", "slam"] : ["double", "slam"]).filter(x => x !== inLast && (x !== "double" || ok2)), style = can[Math.floor(Math.random() * can.length)] || "slam"; inLast = style;
  crash(t, master, 0.13); kick(t, master); snare(t, master, 0.12);
  if (style === "fill") { const n = Math.min(4, Math.floor(lead / 0.085)), st = Math.min(T / 4, lead / (n + 0.2)); for (let i = 0; i < n; i++) tom(t - (n - i) * st, 196 - 30 * i, 0.15 + 0.03 * i); }
  if (style === "swell") { swell(Math.max(ctx.currentTime, t - Math.min(lead, 0.7)), t, 0.09); subBoom(t, 0.16); }
  if (style === "double") { kick(t + 2 * T, master); snare(t + 2 * T, master, 0.1); crash(t + 2 * T, master, 0.1); }
  if (p.sub) subBoom(t, 0.16 * p.sub);
  if (p.slap) { const w = ctx.createGain(), lp = ctx.createBiquadFilter(), d = p.slap > 0.3 ? 0.23 : 0.17; w.gain.value = p.slap; lp.type = "lowpass"; lp.frequency.value = 2200; w.connect(lp); lp.connect(master); lp.connect(revSend); snare(t + d, w, 0.22); kick(t + d, w); }
  if (info.gold && isFinite(info.sungMidi)) { bell(info.sungMidi + 12, t, 0.045); bell(info.sungMidi + 24, t + T / 2, 0.028); }
  inLog = { style, lead: +lead.toFixed(2), gold: !!info.gold, hall: hallNo() }; SIH.track("room", "in-" + style); }
function payoffAudio(info) {
  const h = (info.phrase || phrase).audio, A = AUD[h.id], t = info.t || ctx.currentTime + 0.03, tail = h.dur - h.cut, on = info.onBeat ? h.tg[0][2] : h.cut;
  grooveStop(t); stemFrom(A.backing, t, on, h.dur, 1.0); // the band comes back on the beat, full: everything at once
  hallT = grooveFor(h).T; bandIn(info, t, hallT, h.dur - on); roomHit(info, t, tail + 1);
  playVoice(lastVoice, t, 0.95);
  if (info.gold) { const g = stemFrom(A.vocal, t + 0.02, on, h.dur, 0.28); const s = ctx.createGain(); s.gain.value = 0.6; g.connect(s); s.connect(revSend); } // gold: the singer joins you
  if (info.streak >= 3 || isHeadliner() || bigRoom()) crowdSings(info.sungMidi, t + Math.min(1.3, tail), 1);
  if (info.encore) { stemFrom(A.backing, t + tail + 0.2, Math.max(0, h.cut - 2), h.dur, 0.9); crowdSings(info.sungMidi, t + tail + 0.4, 3); }
}
// every hit in a row brings a new thing, not the same thing louder: 1 a cheer, 2 the room claps along on the next line, 3 the crowd sings your note back,
// 4 whistles and shouts (and the lights blink on the beat), 5 / encore the roar. The takes are real and rotate; until they load, the old noise swell stands in.
let hitLog = null;
function roomHit(info, t, dur) { const taste = hallForce >= 0, head = isHeadliner(), n = taste ? 5 : info.streak + (head ? 2 : 0), kind = info.encore || taste ? "roar" : info.streak >= 4 || head ? "whistle" : "cheer"; // the Arena taste on the tour pass gets the whole room
  const real = room(kind, t + 0.04, roomVol(n)); if (!real) crowd(t + 0.05, dur, Math.min(0.15, (0.008 + 0.012 * (info.streak + (head ? 3 : 0))) * crowdK()));
  hitLog = { streak: info.streak, kind, real, take: real ? roomLog[roomLog.length - 1] : "" }; SIH.track("room", kind + (real ? "" : "-noise")); }
function closeAudio() { // so close: the band slips back in quietly under a soft hint, then waits for the second go
  const h = phrase.audio, A = AUD[h.id], t = groove.on ? grooveBeat(ctx.currentTime + 0.03) : ctx.currentTime + 0.05; grooveStop(t + 0.5);
  const g = stemFrom(A.backing, t, h.tg[0][2], Math.min(h.dur, h.tg[0][2] + 2.4), 0.32); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.5);
  if (navigator.vibrate) try { navigator.vibrate([10, 30, 10]); } catch (e) {} }
function playBestAudio() { const ph = P[best.id], h = ph.audio, A = AUD[h.id], from = Math.max(0, h.cut - 3), t0 = ctx.currentTime + 0.1;
  const bus = ctx.createGain(); bus.connect(master); [A.backing, A.vocal].forEach(b => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(bus); s.start(t0, from, h.cut - from); });
  const saved = lastVoice; lastVoice = best.voice; payoffAudio({ t: t0 + (h.cut - from) + 0.25, gold: best.gold, streak: best.streak, phrase: ph, sungMidi: h.tg[h.tg.length - 1][0] }); lastVoice = saved; }



// ---------- Then / Now: your first try on a line, kept on this phone, next to today's ----------
const THEN_SR = 12000;
function offWords(j) { if (!j || !j.per) return "not heard"; const w = j.per.reduce((m, p) => Math.abs(p.off) > Math.abs(m.off) ? p : m), a = Math.abs(w.off);
  return a < 30 ? "dead on" : a < 80 ? "close" : (a < 150 ? "a bit " : a < 350 ? "" : "way ") + (w.off > 0 ? "high" : "low"); }
function packTake(buf) { const d = buf.getChannelData(0), k = buf.sampleRate / THEN_SR, n = Math.floor(d.length / k), b = new Uint8Array(n);
  for (let i = 0; i < n; i++) b[i] = Math.max(0, Math.min(255, Math.round(d[Math.floor(i * k)] * 127 + 128))); let str = ""; for (let i = 0; i < n; i += 4096) str += String.fromCharCode.apply(null, b.subarray(i, i + 4096)); return btoa(str); }
function unpackTake(b64) { const str = atob(b64), n = str.length, buf = ctx.createBuffer(1, n, THEN_SR), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (str.charCodeAt(i) - 128) / 127; return buf; }
let attemptNo = 0, nowTake = null;
function thenNow(id, j, voice) { // keep the first take of each line; on any later take show both
  attemptNo++; nowTake = voice; let then = null; try { then = JSON.parse(SIH.ls("sih-then-" + id) || "null"); } catch (e) {}
  if (!then && voice) { try { SIH.ls("sih-then-" + id, JSON.stringify({ a: packTake(voice), w: offWords(j), t: Date.now(), n: attemptNo })); } catch (e) {} $("thennow").hidden = true; return; }
  if (!then || !voice || then.n === attemptNo) { $("thennow").hidden = true; return; }
  const days = Math.floor((Date.now() - then.t) / 864e5);
  $("thenTxt").textContent = "First try" + (days >= 1 ? " (" + days + (days === 1 ? " day" : " days") + " ago)" : "") + ": " + then.w + ". Now: " + offWords(j) + ".";
  $("btnThen").onclick = () => { grooveStop(); SIH.track("thennow", "play"); const a = unpackTake(then.a), t = ctx.currentTime + 0.05;
    const s1 = ctx.createBufferSource(); s1.buffer = a; s1.connect(studio()); s1.start(t); const s2 = ctx.createBufferSource(); s2.buffer = nowTake; s2.connect(studio()); s2.start(t + a.duration + 0.5); };
  $("thennow").hidden = false; SIH.track("thennow", "shown");
}


// ---------- challenge a friend: the link carries your line, your result and the shape of your notes (no audio leaves the phone) ----------
const RANK = { g: 3, s: 2, m: 1 };
const VS = (() => { const q = new URLSearchParams(location.search); if (!q.get("vs")) return null;
  const k = (q.get("k") || "m").slice(0, 1), o = (q.get("o") || "").split(",").map(Number).filter(x => isFinite(x)).slice(0, 3);
  return { k: RANK[k] ? k : "m", o, sh: +q.get("sh") || 0, done: false }; })();
function worstOf(o) { return o.length ? Math.max(...o.map(Math.abs)) : 999; }
function challengeUrl(id, kind, offs, shift) { const ph = P[id];
  return SIH.home() + "?src=friend&vs=1&song=" + slug(ph.f ? ph.f.replace(/^\d+-/, "") : ph.t) + "&k=" + kind + "&o=" + offs.map(x => Math.round(x)).join(",") + "&sh=" + Math.round(shift || 0); }
function vsWords(k, o) { return k === "m" ? "missed it" : (k === "g" ? "gold" : "landed") + ", " + (worstOf(o) < 30 ? "dead on" : Math.round(worstOf(o)) + " cents off"); }
function showVs(j, kind, voice) { // the friend's line is the first one of the set
  if (!VS || VS.done || setI !== 0 || !SONGS.includes(curId())) { $("vs").hidden = true; return; } VS.done = true;
  const mine = j.per ? j.per.map(p => p.off) : [], a = RANK[kind] * 1000 - worstOf(mine), b = RANK[VS.k] * 1000 - worstOf(VS.o);
  $("vsT").textContent = a > b + 5 ? "You beat your friend." : a < b - 5 ? "Your friend wins this one." : "Dead heat.";
  $("vsP").textContent = "You: " + vsWords(kind, mine) + ". Friend: " + vsWords(VS.k, VS.o) + ".";
  $("btnDuet").onclick = () => duet(voice, j); $("btnDuet").hidden = !voice;
  $("btnBack").onclick = () => shareLink(challengeUrl(curId(), kind, mine, j.shift), "I took your line: " + vsWords(kind, mine) + ". Your move.");
  $("vs").hidden = false; SIH.track("vs", a > b ? "win" : a < b ? "lose" : "tie");
}
function duet(voice, j) { // your real voice with your friend's notes hummed beside it, over the band
  grooveStop(); SIH.track("vs", "duet"); const ph = phrase, t = ctx.currentTime + 0.1;
  if (voice) { const s1 = ctx.createBufferSource(); s1.buffer = voice; s1.connect(studio()); s1.start(t + 0.05); }
  const sh = (j && j.shift ? j.shift : 0) / 100;
  if (ph.audio) { const h = ph.audio, t0 = h.tg[0][2]; stemFrom(AUD[h.id].backing, t, t0, Math.min(h.dur, t0 + 2.4), 0.5);
    h.tg.forEach((x, i) => guide(x[0] + x[1] / 100 + sh + (VS.o[i] || 0) / 100, t + 0.05 + x[2] - t0, Math.min(1.4, x[3] - x[2]), "oo", 0.13, revSend)); }
  else { const n = ph.notes.slice(-ph.user); let tt = t + 0.05; n.forEach(([s0, b], i) => { guide(tonic + s0 + sh + (VS.o[i] || 0) / 100, tt, b * BEAT * 0.95, "oo", 0.13, revSend); tt += b * BEAT; }); }
}
async function shareLink(url, text) {
  if (navigator.share) { try { await navigator.share({ title: "Sing It Home", text, url }); SIH.track("invite", "shared"); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  SIH.copy(text + "\n" + url, "Copied. Send it to a friend."); SIH.track("invite", "copied");
}

// ---------- one-tap clip: 6 s, 9:16, your best moment (colour, the drop, your word grows, colour burst), with sound ----------
function shareRecorderType() {
  const types = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
  return types.find(type => MediaRecorder.isTypeSupported(type)) || "";
}
function clipSupported() { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && ctx && ctx.createMediaStreamDestination); }
async function makeClip() {
  if (!best || !P[best.id].audio || !clipSupported()) return; const btn = $("btnClip"); btn.disabled = true; btn.textContent = "Recording… 6 s";
  SIH.track("clip", "start"); grooveStop(); clearTimers();
  const ph = P[best.id], h = ph.audio, A = AUD[h.id], W = 720, H = 1280, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  const css = getComputedStyle(document.documentElement), col = colOf(ph.g, ph.t).c, sil = (css.getPropertyValue("--silence") || "#262626").trim() || "#262626";
  const font = getComputedStyle($("lyric")).fontFamily || "sans-serif", words = ph.w.slice(0, ph.w.length - ph.user).join(" "), last = ph.w.slice(-ph.user).join(" ");
  const dest = ctx.createMediaStreamDestination(), rg = ctx.createDynamicsCompressor(); rg.threshold.value = -14; rg.ratio.value = 4; const rv = ctx.createGain(); rv.gain.value = 0.7; master.connect(rg); revSend.connect(rg); rg.connect(rv); rv.connect(dest);
  const type = shareRecorderType();
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]), rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 3e6 } : {}), parts = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  // sound: the last ~2.6 s of the line, the drop, your take alone, then the band slams back
  const from = Math.max(0, h.cut - 2.6), t0 = ctx.currentTime + 0.25, drop = t0 + (h.cut - from), mine = drop + 0.25, burst = mine + Math.min(1.1, best.voice.duration * 0.6), end = t0 + 6;
  const bus = ctx.createGain(); bus.connect(master); [A.backing, A.vocal].forEach(b => { const s0 = ctx.createBufferSource(); s0.buffer = b; s0.connect(bus); s0.start(t0, from, h.cut - from); });
  breath(drop + 0.02); const sv = ctx.createBufferSource(); sv.buffer = best.voice; sv.connect(studio()); sv.start(mine);
  stemFrom(A.backing, burst, h.tg[0][2], Math.min(h.dur, h.tg[0][2] + (end - burst)), 1.0); crash(burst, master, 0.13); kick(burst, master);
  if (best.gold) { const gg = stemFrom(A.vocal, burst + 0.02, h.tg[0][2], Math.min(h.dur, h.tg[0][2] + (end - burst)), 0.25); gg.connect(revSend); }
  const env = (() => { const d = best.voice.getChannelData(0), sr = best.voice.sampleRate, hop = Math.floor(sr / 30), out = []; let pk = 1e-4;
    for (let i = 0; i + hop <= d.length; i += hop) { let e = 0; for (let k = i; k < i + hop; k++) e += d[k] * d[k]; const r = Math.sqrt(e / hop); out.push(r); pk = Math.max(pk, r); } return out.map(r => r / pk); })();
  const wrap = (text, size, maxW) => { g.font = "800 " + size + "px " + font; const out = []; let line = ""; text.split(" ").forEach(w => { const tt = line ? line + " " + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }); if (line) out.push(line); return out; };
  const frame = () => { const now = ctx.currentTime; if (now > end) return;
    const pre = now < drop, after = now >= burst; g.fillStyle = pre ? col : after ? col : sil; g.fillRect(0, 0, W, H);
    if (after) { const k = Math.min(1, (now - burst) / 0.35); g.fillStyle = sil; g.globalAlpha = 1 - k; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); g.arc(W / 2, H * 0.62, k * H * 1.2, 0, 7); g.fill(); }
    g.fillStyle = pre || after ? "#111" : "#f4f2ee"; g.textBaseline = "alphabetic"; g.textAlign = "left";
    g.font = "700 30px " + font; g.fillText(ph.t.toUpperCase(), 56, 110);
    const lines = wrap(words.toUpperCase(), 84, W - 112); lines.forEach((l, i) => { g.font = "800 84px " + font; g.globalAlpha = pre || after ? 1 : 0.55; g.fillText(l, 56, 300 + i * 92); }); g.globalAlpha = 1;
    const y = 300 + lines.length * 92 + 110, sung = now >= mine && !after ? env[Math.min(env.length - 1, Math.floor((now - mine) * 30))] || 0 : after ? 1 : 0;
    const size = 96 + 90 * sung; g.font = "900 " + size + "px " + font; const tw = g.measureText(last.toUpperCase()).width;
    if (after) { g.fillStyle = "#111"; g.fillRect(48, y - size * 0.86, tw + 32, size * 1.05); g.fillStyle = col; g.fillText(last.toUpperCase(), 64, y); }
    else { g.strokeStyle = pre ? "#111" : "#f4f2ee"; g.lineWidth = 6; g.setLineDash(pre ? [18, 12] : []); g.strokeRect(48, y - size * 0.86, tw + 32, size * 1.05); g.setLineDash([]); g.fillStyle = pre ? "rgba(0,0,0,.35)" : "#f4f2ee"; g.fillText(last.toUpperCase(), 64, y); }
    if (!pre && !after) { g.font = "700 30px " + font; g.fillStyle = "#f4f2ee"; g.fillText("THE SINGER STOPS. I SING IT HOME.", 56, H - 260); }
    if (after) { g.font = "900 170px " + font; g.fillStyle = "#111"; g.fillText(best.gold ? "GOLD" : "HOME", 56, H - 300); }
    g.font = "700 30px " + font; g.fillStyle = pre || after ? "#111" : "#f4f2ee"; g.fillText("SING IT HOME", 56, H - 110); g.font = "400 26px " + font; g.fillText("Can you finish the line?", 56, H - 70);
    requestAnimationFrame(frame); };
  rec.start(); frame();
  await new Promise(r => setTimeout(r, (end - ctx.currentTime) * 1000 + 250)); rec.stop(); await new Promise(r => rec.onstop = r);
  try { master.disconnect(rg); revSend.disconnect(rg); } catch (e) {}
  const mt = (type || "video/webm").split(";")[0], blob = new Blob(parts, { type: mt }), file = new File([blob], "sing-it-home-" + slug(ph.t) + (mt.includes("mp4") ? ".mp4" : ".webm"), { type: mt });
  window.__clip = blob; btn.disabled = false; btn.textContent = "Make clip"; SIH.track("clip", "made");
  const url = challengeUrl(best.id, best.gold ? "g" : "s", best.per || [], best.shift), text = "The singer stops. I sing it home. Can you?";
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text, url }); SIH.track("clip", "shared"); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); SIH.track("clip", "saved"); SIH.toast("Clip saved. Post it and tag a friend.");
}

// ---------- soft drop: the beat keeps going (only unpitched drums, so the mic doesn't mistake it for a voice) ----------
function tempoOf(buf, anchor) { // beat period of a backing stem: onset strength, autocorrelation over 70-160 BPM
  const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.round(sr * 0.01), env = [];
  for (let i = 0; i + hop <= d.length; i += hop) { let e = 0; for (let k = i; k < i + hop; k += 2) e += d[k] * d[k]; env.push(Math.sqrt(e / (hop / 2))); }
  const on = env.map((v, i) => Math.max(0, v - (env[i - 1] || 0))); let best = 0, lag = 50;
  for (let L = 37; L <= 86; L++) { let c = 0; for (let i = L; i < on.length; i++) c += on[i] * on[i - L]; c *= 1 - Math.abs(L - 55) / 200; if (c > best) { best = c; lag = L; } }
  return { T: lag / 100, anchor };
}
const groove = { on: false, T: BEAT, a: 0, next: 0, timer: 0, bus: null, n: 0 };
function grooveBeat(t) { const g = groove, k = Math.ceil((t - g.a) / g.T - 1e-3); return g.a + k * g.T; } // first beat at or after t
function grooveStart(anchor, T, from) { // anchor: a beat in ctx time; plays from 'from' on: hats on the 8ths, a soft snare on 2 and 4
  grooveStop(); const g = groove; g.on = true; g.T = T; g.a = anchor; g.next = grooveBeat(from); g.n = Math.round((g.next - anchor) / T);
  g.bus = ctx.createGain(); g.bus.gain.value = FX.grooveVol; g.bus.connect(master);
  const tick = () => { if (!g.on) return; while (g.next < ctx.currentTime + 0.25) { const t = g.next;
      hat(t, g.bus, 0.05); hat(t + T / 2, g.bus, 0.03); if (g.n % 2 === 1) snare(t, g.bus, 0.07);
      if (navigator.vibrate && state === "listen") setTimeout(() => { try { if (state === "listen") navigator.vibrate(12); } catch (e) {} }, Math.max(0, (t - ctx.currentTime) * 1000)); // a light tap on every beat (Android; iPhone browsers have no vibration)
      g.n++; g.next += T; } };
  tick(); g.timer = setInterval(tick, 60);
}
function grooveStop(at) { const g = groove; if (!g.on) return; g.on = false; clearInterval(g.timer); const b = g.bus, t = Math.max(ctx.currentTime, at || 0);
  b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + 0.06); setTimeout(() => b.disconnect(), (t - ctx.currentTime) * 1000 + 300); }
const TEMPO = {};
function grooveFor(h) { const A = AUD[h.id]; if (!TEMPO[h.id]) { const T = h.bpm ? 60 / h.bpm : (A.T || (A.T = tempoOf(A.backing, 0).T)); TEMPO[h.id] = { T, anchor: h.tg[0][2] }; } return TEMPO[h.id]; } // bpm: set where the auto guess is wrong
function breath(t, out = master) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(0.35); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.08); g.gain.linearRampToValueAtTime(0, t + 0.32); s.connect(bp); bp.connect(g); g.connect(out); s.start(t); }
function handoffEcho(buf, songT, t) { // the singer's last syllable, twice more and fading, while they step back from the mic
  [[0.2, 0.16], [0.4, 0.07]].forEach(([dt, v]) => { const s = ctx.createBufferSource(); s.buffer = buf; const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 350;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t + dt); g.gain.linearRampToValueAtTime(0, t + dt + 0.22); s.connect(hp); hp.connect(g); g.connect(revSend); s.start(t + dt, Math.max(0, songT - 0.22), 0.24); }); }
function turnFlash() { const p = $("s-play"); p.classList.remove("flash"); void p.offsetWidth; p.classList.add("flash"); later(() => p.classList.remove("flash"), 500); }

// ---- dopamine hooks (filled in later; defaults below) ----
// window.SIH_FX can override any of these. Called with (api, info). api gives ctx, instruments and the player's voice.
const FX = Object.assign({
  grooveVol: 1,
  cut(api) { if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} },
  hit(api, info) { api.payoff(info); },
  close(api, info) { const t = api.ctx.currentTime + 0.05; api.pad(api.chordMidis(0, "M"), t, 1.6, 0.035); api.guide(info.hintMidi, t + 0.2, 0.7, "oo", 0.07); if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} },
  miss(api, info) { api.scratch(api.ctx.currentTime + 0.02); },
  streak(api, info) {}
}, window.SIH_FX || {});

let ctx, master, revSend, reverb, comp, runId = 0;
let micInput = null, micStart = null, micVersion = 0;
let ring, ringLen, total = 0, noiseFloor = 0.002;
let tonic = null, state = "idle", seg = null, listenT0 = 0, target = [], phrase = null, timers = [], raf = 0;
let setNo = 0, setI = 0, res = [], streak = 0, lastVoice = null, lastJudge = null, comparisonVoice = null, voicedFrames = 0, roundSeed = 0, tries = 0, logRows = [];
const retryHits = new Map();
try { const t = +SIH.ls("sih-tonic"); if (t > 30 && t < 90) tonic = t; } catch (e) {}
setNo = savedTourSet();
let mode = "tour"; // Tour, Daily Drop, or yesterday's line
{ const vq = new URLSearchParams(location.search).get("venue"); const vi = TOUR_ALL && vq ? TOUR.findIndex(v => v.id === vq) : -1; if (vi >= 0) setNo = FLAT.findIndex(x => x.vi === vi); }
// The result and poster use setNo until the player leaves the finished set.
let resumeSet = setNo;
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const show = id => {
  if (id !== "s-play" && id !== "s-hum") stopMic();
  ["s-land", "s-hum", "s-play", "s-sum", "s-pay", "s-daily", "s-check", "s-end"].forEach(s => $(s).hidden = s !== id);
};
const dbg = t => { if (DEBUG) { $("dbg").hidden = false; $("dbgT").textContent = t; } };
if (DEBUG) { $("dbg").innerHTML = '<div id="dbgT">debug</div><button id="dbgCopy">Copy log</button>'; $("dbg").hidden = false;
  $("dbgCopy").onclick = () => SIH.copy("Sing It Home debug · " + new Date().toLocaleString() + " · " + navigator.userAgent + "\n" + logRows.join("\n"), "Log copied"); }

// ---------- the line (F1): it follows the real melody (height = pitch), with a small loop on every beat ----------
let G = null; // geometry of the current phrase
function geom(ph) {
  const ns = ph.notes, starts = []; let b = 0; ns.forEach(([, d]) => { starts.push(b); b += d; });
  const total = b, dropBeat = starts[ns.length - ph.user];
  const steps = ph.guide === false ? [0] : ns.map(n => n[0]);
  const lo = Math.min(...steps, -3) - 1, hi = Math.max(...steps, 4) + 1;
  const xOf = beat => 16 + 340 * beat / total, yOf = semi => 196 - 162 * (semi - lo) / (hi - lo);
  const pitchAt = beat => { // pitch with a short glide into each note
    let i = 0; while (i + 1 < ns.length && starts[i + 1] <= beat) i++;
    const into = beat - starts[i], prev = i ? ns[i - 1][0] : ns[0][0], gl = Math.min(0.32, ns[i][1] * 0.5);
    return into < gl ? prev + (ns[i][0] - prev) * (0.5 - 0.5 * Math.cos(Math.PI * into / gl)) : ns[i][0]; };
  return { ns, starts, total, dropBeat, xOf, yOf, pitchAt, blind: ph.guide === false };
}
const LOOP = 12;
function melPath(b0, b1) { // the melody from beat b0 to b1
  if (!G || b1 <= b0) return ""; let d = "";
  for (let b = b0; ; b += 0.04) { const t = Math.min(b, b1), s = G.blind ? 0 : G.pitchAt(t);
    const x = G.xOf(t) - LOOP * Math.sin(2 * Math.PI * t), y = G.yOf(s) - LOOP * (1 - Math.cos(2 * Math.PI * t)) * 0.9;
    d += (d ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1); if (t >= b1) break; }
  return d;
}
function trackPath(pts) { // the player's real pitch: [{beat, semi}], lightly smoothed, no loops
  if (pts.length < 2) return ""; let d = "";
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)].semi, c = pts[Math.min(pts.length - 1, i + 1)].semi, s = [a, p.semi, c].sort((u, v) => u - v)[1];
    const y = Math.max(14, Math.min(214, G.yOf(s))); d += (i ? " L" : "M") + G.xOf(Math.min(G.total, p.beat)).toFixed(1) + " " + y.toFixed(1); });
  return d;
}
function homeAt(i) { const n = G.ns.length - 1; return [G.xOf(G.total), G.yOf(G.blind ? 0 : G.ns[n][0])]; }
const setPath = (id, d) => $(id).setAttribute("d", d);
function coverSvg(g) { return '<svg viewBox="0 0 100 50"><path d="M2 40 C18 40 20 10 34 14 C48 18 34 44 50 36 C62 30 54 8 68 8 C80 8 80 30 72 30" fill="none" stroke="#141414" stroke-width="6" stroke-linecap="round"/></svg>'; }

// ---------- audio ----------
function initOutput() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp);
  reverb = ctx.createConvolver(); reverb.buffer = makeIR(2.6); revSend = ctx.createGain(); revSend.gain.value = 1; revSend.connect(reverb); reverb.connect(comp);
  try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {}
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

// ---------- the room: real crowd takes in three room sizes (audio/crowd/s|m|l.mp3, each one file of takes) ----------
// A take is never played twice in a row, and every play is pitched a hair differently, so no two hits sound the same.
const ROOM = {s:{cheer:[[0.18,1.413],[1.773,3.0],[4.953,3.0],[8.133,3.0]],whistle:[[11.313,2.967],[14.46,3.0]],roar:[[17.64,4.367],[22.187,4.995]],ooh:[[27.363,2.0]],clap:[[29.543,0.22],[29.943,0.22],[30.343,0.22]]},m:{cheer:[[0.18,2.632],[2.992,3.0],[6.172,2.885]],whistle:[[9.237,3.0],[12.417,3.0]],roar:[[15.597,5.0],[20.777,5.0]],ooh:[[25.957,2.0],[28.137,1.938]],clap:[[30.255,0.22],[30.655,0.22],[31.055,0.22]]},l:{cheer:[[0.18,3.0],[3.36,2.855],[6.395,3.0]],whistle:[[9.575,3.0],[12.755,3.0]],roar:[[15.935,5.0],[21.115,5.0]],ooh:[[26.295,2.0],[28.475,1.567]],clap:[[30.222,0.22],[30.622,0.22],[31.022,0.22]]}};
const ROOM_BASE = (location.pathname.includes("/play") ? "../" : "") + "audio/crowd/", roomRaw = {}, roomBuf = {}, roomDec = {}, roomLast = {}; let roomLog = [];
function roomSize() { return "smmll"[hallNo()] || "m"; } // Garage / Bar, Club / Theater, Arena
function prefetchRoom(k = roomSize()) { return roomRaw[k] || (roomRaw[k] = fetch(ROOM_BASE + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { roomRaw[k] = null; return null; })); }
function loadRoom(k = roomSize()) { if (!ctx) return prefetchRoom(k);
  return roomDec[k] || (roomDec[k] = prefetchRoom(k).then(b => b ? new Promise((ok, no) => ctx.decodeAudioData(b.slice(0), ok, no)) : null).then(b => { if (b) roomBuf[k] = b; else roomDec[k] = null; return !!b; }).catch(() => { roomDec[k] = null; return false; })); }
function roomTake(kind, k = roomSize()) { const list = ROOM[k] && ROOM[k][kind], b = roomBuf[k]; if (!list || !b) { loadRoom(k); return null; }
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === roomLast[k + kind]) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length; roomLast[k + kind] = i; return { b, at: list[i][0], dur: list[i][1], i, k }; }
function room(kind, t, vol, o = {}) { // false when the takes are not loaded (yet): the caller falls back to the old noise swell
  const tk = roomTake(kind, o.size); if (!tk) return false;
  const len = Math.min(tk.dur, o.max || tk.dur), tt = Math.max(ctx.currentTime + 0.005, t), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tk.b; s.playbackRate.value = 0.97 + Math.random() * 0.06;
  g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(vol, tt + 0.03); if (len < tk.dur - 0.05) { g.gain.setValueAtTime(vol, tt + Math.max(0.05, len - 0.35)); g.gain.linearRampToValueAtTime(0, tt + len); }
  s.connect(g); g.connect(o.out || master); s.start(tt, tk.at, len); roomLog.push(kind + "-" + tk.k + (tk.i + 1) + "@" + vol.toFixed(2)); if (roomLog.length > 40) roomLog.shift(); return true; }
function roomVol(n) { return Math.min(1, (0.38 + 0.08 * Math.min(6, n)) * (0.7 + 0.3 * crowdK())); } // louder with the streak and with the venue

// ---------- mic frames ----------
let cal = null;
function onFrame(x) {
  const start = total;
  if (state === "listen" || (state === "chorusListen" || state === "chorus") && ch?.activeTake) {
    for (let i = 0; i < x.length; i++) ring[(total + i) % ringLen] = x[i];
  } else if (state !== "calNoise" && state !== "calRange" && state !== "warm" && state !== "warmGap") return;
  total += x.length;
  let rms = 0;
  if (state === "calNoise" || DEBUG) {
    let sum = 0; for (const sample of x) sum += sample * sample;
    rms = Math.sqrt(sum / x.length);
    if (state === "calNoise") { cal.r.push(rms); return; }
  }
  const t = start / ctx.sampleRate;
  if (state === "calRange" || state === "listen") {
    const fr = seg.analyse(x, ctx.sampleRate); seg.push(fr, t, start);
    if (DEBUG) dbg(fr.voiced ? "hear " + E.nameOf(fr.cents / 100) + " " + fr.f.toFixed(1) + "Hz conf " + fr.conf.toFixed(2) : "quiet/noise " + (20 * Math.log10(Math.max(rms, 1e-5))).toFixed(0) + "dB gate " + (20 * Math.log10(seg.gate())).toFixed(0));
    if (state === "calRange") onCalFrame(t); else onListenFrame(t, fr);
  }
  if (state === "warm") { const fr = seg.analyse(x, ctx.sampleRate); seg.push(fr, t, start); onWarmFrame(t, fr); }
  if (state === "chorusListen") { const fr = seg.analyse(x, ctx.sampleRate); seg.push(fr, t, start); if (DEBUG) dbg(fr.voiced ? "hear " + E.nameOf(fr.cents / 100) : "quiet"); if (ch && !ch.judged) voiceType(fr, ch.target); onChorusFrame(); }
}

// ---------- mic + key ----------
function stopMic() {
  micVersion++;
  if (micStart) {
    micStart = null;
    document.dispatchEvent(new Event("sih-mic-cancel"));
  }
  if (micInput) {
    micInput.processor.onaudioprocess = null;
    micInput.stream.getTracks().forEach(track => track.stop());
    micInput.source.disconnect(); micInput.processor.disconnect(); micInput.mute.disconnect();
    micInput = null;
  }
  ring = null;
}

async function startMic() {
  if (micStart) return micStart;
  if (micInput?.stream.active) return true;
  stopMic();
  if (SIH.noMicApi) { SIH.showHelp(SIH.app ? "inapp" : "nomic"); return false; }
  const version = micVersion;
  const pending = open();
  micStart = pending;
  try { return await pending; }
  finally { if (micStart === pending) micStart = null; }
  async function open() {
    let input;
    try {
      initOutput();
      // Start both in the tap. A permission dialog can outlive the screen that requested it.
      ctx.resume().catch(() => {});
      input = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (version !== micVersion) return false;
      const source = ctx.createMediaStreamSource(input), processor = ctx.createScriptProcessor(2048, 1, 1), mute = ctx.createGain();
      micInput = { stream: input, source, processor, mute };
      input.getAudioTracks().forEach(track => track.addEventListener("ended", () => {
        if (version !== micVersion) return;
        quitToHome();
        SIH.showHelp("unavailable");
      }, { once: true }));
      ringLen = Math.floor(ctx.sampleRate * 8); ring = new Float32Array(ringLen);
      processor.onaudioprocess = e => { if (version === micVersion) onFrame(e.inputBuffer.getChannelData(0)); };
      mute.gain.value = 0; source.connect(processor); processor.connect(mute); mute.connect(ctx.destination);
      await ctx.resume();
      if (version !== micVersion) return false;
      SIH.track("mic", "ok");
      return true;
    } catch (error) {
      if (version === micVersion) {
        quitToHome();
        const reason = error.name === "NotAllowedError" || error.name === "SecurityError" ? "denied" : "unavailable";
        SIH.track("mic", reason);
        SIH.showHelp(SIH.app ? "inapp" : reason);
      }
      return false;
    } finally {
      if (input && micInput?.stream !== input) input.getTracks().forEach(track => track.stop());
    }
  }
}
function measureRoom(then, ms = 1000) {
  state = "calNoise"; cal = { r: [] };
  later(() => { const s = cal.r.sort((a, b) => a - b); noiseFloor = Math.max(0.0005, s[Math.floor(s.length * 0.8)] || 0.002); then(); }, ms);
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
  stopMic();
  state = "ready"; const comfy = Math.round(c / 100); tonic = comfy - 2; while (tonic < 45) tonic += 12; while (tonic > 72) tonic -= 12;
  SIH.ls("sih-tonic", tonic); SIH.track("key", "found");
  const r = $("humring"); r.classList.add("full"); r.style.setProperty("--p", "100%"); $("humtxt").textContent = "Got it";
  $("humH").textContent = "That's your key."; $("humP").textContent = "Every line will sit right where you hummed.";
  const zone = comfy < 52 ? 0 : comfy < 62 ? 1 : 2; [...$("range").children].forEach((el, i) => el.classList.toggle("on", i === zone)); $("range").hidden = false;
  $("btnHumNext").hidden = false;
}

// Optional warm-up from home: hum and hold, slide up, then slide back down.
let warm = null;
const WARM = [
  { h: "Hum one easy note. Hold it.", p: "Your voice wakes up first.", ring: "Hum" },
  { h: "Now slide up slowly.", p: "Like a siren, low to high. Don't push.", ring: "Up" },
  { h: "And slide back down.", p: "High to low, soft and smooth.", ring: "Down" }];
async function startWarm() {
  const run = ++runId;
  if (!(await startMic()) || run !== runId) return;
  SIH.track("warm", "start");
  warm = { step: -1, t0: 0, all: 0 }; show("s-hum"); clearTimers(); $("btnHumNext").hidden = true; $("range").hidden = true; $("btnWarmSkip").hidden = false;
  $("humLbl").textContent = "Warm up · 20 s"; const r = $("humring"); r.classList.remove("on", "full"); r.style.setProperty("--p", "0%");
  $("humH").textContent = "Stay quiet for a second."; $("humP").textContent = "Then a 20-second warm-up."; $("humtxt").textContent = "Shh…";
  measureRoom(() => { seg = new E.Segmenter(); seg.noiseFloor = noiseFloor; warm.all = total / ctx.sampleRate; warmStep(0); }, 700);
}
function warmStep(i) { warm.step = i; warm.t0 = total / ctx.sampleRate; warm.lo = null; warm.hi = null; warm.held = 0; warm.hint = false; state = "warm";
  const s = WARM[i]; $("humH").textContent = s.h; $("humP").textContent = s.p; $("humtxt").textContent = s.ring; $("humring").style.setProperty("--p", "0%"); $("humring").classList.remove("full"); }
function onWarmFrame(t, fr) {
  const w = warm, r = $("humring"); r.classList.toggle("on", !!fr.voiced); let p = 0;
  const dt = w.lt ? Math.min(0.1, t - w.lt) : 0; w.lt = t;
  if (w.step === 0) { if (fr.voiced) w.held += dt; p = Math.min(1, w.held / 1.1); } // about a second of humming
  else if (fr.voiced) { const c = fr.cents; // the slide: how far the voice travelled in the asked direction from its lowest (or highest) point so far
    if (w.step === 1) { if (w.lo === null || c < w.lo) { w.lo = c; w.hi = c; } if (c > w.hi) w.hi = c; p = Math.min(1, (w.hi - w.lo) / 600); }
    else { if (w.hi === null || c > w.hi) { w.hi = c; w.lo = c; } if (c < w.lo) w.lo = c; p = Math.min(1, (w.hi - w.lo) / 600); } }
  w.p = Math.max(w.p && w.step === w.ps ? w.p : 0, p); w.ps = w.step; r.style.setProperty("--p", (w.p * 100).toFixed(0) + "%");
  if (w.p >= 1) { state = "warmGap"; r.classList.add("full"); SIH.track("warm", "step-" + (w.step + 1)); return later(() => w.step < 2 ? warmStep(w.step + 1) : warmDone(true), 450); }
  if (!w.hint && t - w.t0 > 8) { w.hint = true; $("humP").textContent = fr.voiced || w.held ? "A little longer. Keep it smooth." : "Can't hear you yet. Hum louder, closer to the phone."; }
  if (t - w.all > 30) warmDone(false); // never longer than half a minute
}
function warmDone(ok) { if (!warm) return; warm = null; clearTimers(); state = "ready"; $("btnWarmSkip").hidden = true;
  stopMic();
  SIH.track("warm", ok ? "done" : "timeout");
  if (!ok) return landing();
  $("humring").classList.add("full"); $("humtxt").textContent = "Ready"; $("humH").textContent = "Voice awake."; $("humP").textContent = "You're ready to sing.";
  later(landing, 1100); }
$("btnWarm").onclick = () => { if (SIH.app) return SIH.showHelp("inapp", startWarm); startWarm(); };
$("btnWarmSkip").onclick = () => { if (!warm) return; SIH.track("warm", "skip"); clearTimers(); warm = null; state = "ready"; $("btnWarmSkip").hidden = true; landing(); };

// ---------- band layers (grow with the streak) ----------
const LAYERS = ["Keys", "Bass", "Drums", "Choir", "Crowd"];
// the crowd grows with the venue: a few friends in the Garage, a stadium in the Arena
function crowdK() { return [0.45, 0.75, 1, 1.35, 1.8][hallNo()] || 1; }
function bigRoom() { return hallNo() >= 3; }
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
const EARLY = 0.15; // the singer stops this much before your beat, so the speaker is quiet and the mic is already listening on the beat
let roundDropT = 0, closeRetry = false, encoreCount = 0, goldsEver = 0, best = null, track = [], provisional = false;
try { encoreCount = +(SIH.ls("sih-encores") || 0); goldsEver = +(SIH.ls("sih-golds") || 0); } catch (e) {}
function startSet() { mode = "tour"; setNo = Math.min(setNo, FLAT.length - 1); if (!unlocked(spot().vi)) setNo = 0; // a locked venue sends you back to the Garage
  retryHits.clear();
  setList = pickSet(); setI = 0; res = []; shapes = []; pendingRare = null; zalReset(); streak = 0; missRow = 0; best = null; chClip = null; loadRoom(); setHall(); glow(false); setVenue(venueOf().id); nightsMark(); tonightFans = 0; rareThisSet = false; wallTok++; SIH.track("set", "start-" + venueOf().id + "-" + (spot().si + 1)); { const a = skillAdj(); if (a) SIH.track("diff", a > 0 ? "easier-" + a : "harder"); } if (goldNews()) setTimeout(() => SIH.toast("Gold just got stricter. You sing closer to the note now."), 2300); if (setNo === 0) SIH.track("funnel", "start"); show("s-play"); replayed = false;
  if (setNo === 0) return startRound(false);
  const p = spot(), V = venueOf(); setG(P[setList[0]] ? P[setList[0]].g : "pop", P[setList[0]] ? P[setList[0]].t : null); setStage(""); $("cue").hidden = true; $("verdict").hidden = true; $("pafter").hidden = true; $("pnow").hidden = true; lights(false);
  $("band").hidden = true; $("ptitle").textContent = P[setList[0]] ? P[setList[0]].t : ""; $("psub").textContent = V.n; // the first song's name, not a leftover
  titleCard((bandName() ? bandName() + " · " : "") + (p.si === 0 ? "Next stop" : "Set " + (p.si + 1)), "The " + V.n, 1800); loadRoom().then(() => { if (!room("cheer", ctx.currentTime + 0.05, 0.3 * (0.7 + 0.3 * crowdK()), { max: 2.2 })) crowd(ctx.currentTime + 0.05, 2.2, 0.05 * crowdK()); }); // a new venue gets its own entrance
  later(() => { $("cue").hidden = false; $("pnow").hidden = false; startRound(false); }, 2000); }
function titleCard(label, big, ms = 1700) { const h = $("headliner"); h.querySelector(".label").textContent = label; h.querySelector(".disp").textContent = big; h.classList.add("on"); later(() => h.classList.remove("on"), ms); }
// ?song=neon-mile (or h1, or a title like paper-lanterns): a TikTok link opens that same song as the first line
const slug = t => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const SONGQ = slug(new URLSearchParams(location.search).get("song"));
const SONGS = SONGQ ? Object.keys(P).filter(id => slug(id) === SONGQ || slug(P[id].t) === SONGQ || (P[id].f && slug(P[id].f.replace(/^\d+-/, "")) === SONGQ)) : [];
function songFirst(set) { if (!SONGS.length || setNo !== 0) return set; // prefer the matching line of this set (the AI-sung one when it loaded)
  const id = SONGS.find(x => set.includes(x)) || SONGS.find(x => !P[x].audio || AUD[x]); return id ? [id].concat(set.filter(x => x !== id)).slice(0, set.length) : set; }
let setList = null; // fixed when a night starts, so a night never mixes synth and AI lines
function headId(h) { return typeof h === "string" ? h : "c:" + h.ch + ":" + h.drops; } // a chorus that hasn't loaded by its turn falls back to h.alt
function pickSet() { const S = spot().S;
  if (audioReady && (setNo === 0 || moreReady)) return songFirst(withRedo(S.quick.concat([S.line, headId(S.head)]), setNo > 0 && moreReady));
  return SETS[setNo % SETS.length]; } // the browser synth, only if the songs failed to load
function curSet() { return setList || pickSet(); }
function curId() { return curSet()[setI]; }
function isHeadliner() { return mode === "tour" && setI === curSet().length - 1; }
function landed(result) { return result === "g" || result === "s"; }
function perfectSet() { return curSet().every((_, k) => landed(res[k]) && !retryHits.get(k)); }
let firstEver = !SIH.ls("sih-landed"); // never landed a line on this phone yet
// Existing players can already have a gold in the tour log or a gold from memory.
let hasTourGold = !!SIH.ls("sih-tour-gold-pause") || Object.values(mgLoad()).includes(1) ||
  Object.values(tourLog()).some(night => typeof night?.r === "string" && night.r.includes("g"));
function isOpeningLine() { return firstEver && !VS && mode === "tour" && setNo === 0 && setI === 0; }
function tol() { if (mode === "check") return 75; if (mode === "mic") return Math.max(45, Math.min(115, 75 + skillAdj())); if (mode !== "tour") return 90; if (setNo === 0 && setI === 0) return isOpeningLine() ? 250 : 90; return Math.max(45, Math.min(115, (setNo >= 2 ? 60 : 75) + skillAdj())); }
// the room fits the player: the last 12 judged lines decide. Struggling (under 40% landed) gets more room, a sure ear (85%+ landed, close to the note) gets less. Nobody is told; the songs just feel fair.
function skillAdj() { if ((mode !== "tour" && mode !== "mic") || VS) return 0; const R = earLoad().r.slice(-12); if (R.length < 6) return 0;
  const hit = R.filter(x => x.ok).length / R.length, m = med(R.map(x => Math.abs(x.o)));
  return hit < 0.4 ? 25 : hit < 0.55 ? 12 : hit >= 0.85 && m < 25 ? -15 : 0; }
function chTol() { return Math.max(55, Math.min(100, 75 + skillAdj())); }
function lights(now) { $("lights").innerHTML = curSet().map((_, k) => '<i class="' + (res[k] || (k === setI && now ? "now" : "")) + '"' + (res[k] === "g" || res[k] === "s" ? ' style="--lc:' + gc(k) + '"' : "") + '></i>').join(""); $("roundno").textContent = (setI + 1) + "/" + curSet().length;  strips(); }
function gc(k) { const ph = P[curSet()[k]] || (String(curSet()[k]).startsWith("c:") ? { g: "pop", t: "Finale" } : null); return ph ? colOf(ph.g, ph.t).c : GENRES.pop.c; }
// one color strip per finished line at the left edge (visual v2); a miss stays grey
function strips() { const el = $("slv"); if (!el) return; el.innerHTML = res.map((r, k) => r ? '<i class="' + r + '" style="background:' + gc(k) + '"></i>' : "").join(""); }
function setStage(cls) { const p = $("s-play");
  if (cls === "hit") { try { const bx = [...p.querySelectorAll("#vlyr .box, #lyric .box")].find(x => x.offsetWidth), d = bx ? bx.getBoundingClientRect() : { width: 0 }, b = p.getBoundingClientRect(); if (d.width) { p.style.setProperty("--fx", (d.left + d.width / 2 - b.left) + "px"); p.style.setProperty("--fy", (d.top + d.height / 2 - b.top) + "px"); } } catch (e) {} } // color floods out from the end of your line
  p.classList.remove("turn", "hit", "miss", "close", "hot", "count"); if (cls) p.classList.add(cls); if (cls !== "hit" && $("wecho")) $("wecho").textContent = ""; if (cls !== "hit") crowdRise(0); strips(); if (cls === "hit") venueHit(); }
// the room answers on the screen too: your word comes back under itself, in time with the echo of your voice. None in the Garage, four in the Arena; each copy flatter and fainter.
function wordEcho() { const host = $("wecho"), p = hall(); host.textContent = ""; if (!p.rep || mode !== "tour") return; const dly = hallDelay();
  requestAnimationFrame(() => requestAnimationFrame(() => { const S = $("s-play"); if (!S.classList.contains("hit") || $("verdict").hidden) return;
    const box = [...$("vlyr").querySelectorAll(".box")].pop(); if (!box || !box.offsetWidth) return;
    const sr = S.getBoundingClientRect(), v = $("verdict").getBoundingClientRect(), kids = [...$("pafter").children].filter(x => x.offsetHeight), a0 = kids.length ? Math.min(...kids.map(x => x.getBoundingClientRect().top)) : sr.bottom, fpr = $("fanpop").getBoundingClientRect(), a = fpr.height ? Math.min(a0, fpr.top) : a0; // never under the fans line
    const top = v.bottom + 14, gap = a - top - 16 - crowdH, h0 = box.offsetHeight, H = h0 * (parseFloat(box.style.getPropertyValue("--sy")) || 1), cs = getComputedStyle(box), SP = 7;
    let n = p.rep, hs = []; for (; n > 0; n--) { hs = [0.3, 0.2, 0.135, 0.09].slice(0, n).map(x => x * H); const sum = hs.reduce((q, x) => q + x, 0), f = Math.min(1, (gap - SP * n) / sum); hs = hs.map(x => x * f); if (hs[0] >= 24 && hs[n - 1] >= 10) break; } // a tight gap gets fewer copies, never thin smears
    if (!n) return;
    host.style.top = (top - sr.top + S.scrollTop) + "px"; host.style.fontSize = cs.fontSize; host.style.fontFamily = cs.fontFamily; host.style.fontVariationSettings = cs.fontVariationSettings; host.style.letterSpacing = cs.letterSpacing; host.style.lineHeight = cs.lineHeight;
    hs.forEach((h, i) => { const d = document.createElement("div"), sp = document.createElement("span"); sp.textContent = box.textContent; sp.style.transform = "scaleY(" + (h / h0).toFixed(3) + ")";
      d.style.height = h.toFixed(1) + "px"; d.style.marginTop = SP + "px"; d.style.setProperty("--o", [0.5, 0.34, 0.22, 0.14][i]); d.style.setProperty("--d", ((i + 1) * dly).toFixed(2) + "s"); d.appendChild(sp); host.appendChild(d); });
  })); }
// one surprise per set: on the Headliner the room lights up. A handful of lights in the Garage, a sea of them in the Arena.
// They sway while the singer sings, dim on the count, go dark while you sing, and jump with the band when you land it.
let glowT = 0;
function glow(on) { const el = $("glow"); if (!el) return; if (!on) { el.classList.remove("on", "lit"); clearTimeout(glowT); return; } if (el.classList.contains("on")) return;
  const n = [9, 16, 26, 42, 64][spot().vi] || 16; let h = "";
  for (let i = 0; i < n; i++) { const y = 1 - Math.pow(Math.random(), 1.3), near = 1 - y; // nearer the stage: lower, bigger, brighter; the back rows are many and small
    h += '<i style="left:' + (2 + Math.random() * 96).toFixed(1) + "%;bottom:" + (y * 92).toFixed(1) + "%;--s:" + (2.5 + 4.5 * near * (0.6 + 0.4 * Math.random())).toFixed(1) + "px;--o:" + (0.28 + 0.62 * near).toFixed(2) + ";--d:" + (Math.random() * 2.4).toFixed(2) + "s;--w:" + (1.8 + Math.random() * 1.6).toFixed(2) + 's"></i>'; }
  el.innerHTML = h; el.classList.add("on"); glowT = setTimeout(() => el.classList.add("lit"), 3300); SIH.track("room", "lights-" + n); } // once every light is on, it stays on: a hit only changes how they move
// lyric: one span per sung syllable; the player's syllables are empty boxes until they land
// Elastic, big: the word you sing is as wide as the screen at its heaviest, and stretched to take the height that is left.
// A drop of several words (the last line of a chorus) is broken into lines here, so it never runs off the screen.
const MAXV = '"wght" 1000, "wdth" 151, "opsz" 144', STRETCH = 2.8;
function fitWords(root) { requestAnimationFrame(() => {
  const boxes = [...root.querySelectorAll(".box")], avail = root.clientWidth, stage = root.closest(".stagearea"), holder = root.parentElement;
  if (!avail || !boxes.length || !stage) return;
  boxes.forEach(b => { b.style.fontSize = ""; b.style.marginBottom = ""; b.style.setProperty("--sy", 1); });
  const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;transition:none;font-variation-settings:" + MAXV;
  boxes[0].appendChild(probe); const w100 = t => { probe.textContent = t; return probe.offsetWidth; };
  const data = boxes.map(b => { const words = String(b.dataset.w || "").trim().split(/\s+/); return { b, words, w: words.map(w100) }; });
  const space = Math.max(0, w100("a b") - w100("a") - w100("b")); probe.remove();
  const widest = Math.max(1, ...data.map(d => Math.max(...d.w)));
  const lay = px => data.forEach(d => { d.b.style.fontSize = px + "px"; if (d.words.length < 2) return;
    const lines = [[]]; let x = 0; d.words.forEach((wd, i) => { const ww = d.w[i] * px / 100, sp = space * px / 100; if (x && x + sp + ww > avail) { lines.push([]); x = 0; } x += (x ? sp : 0) + ww; lines[lines.length - 1].push(wd); });
    d.b.classList.add("multi"); d.b.textContent = lines.map(l => l.join(" ")).join("\n"); });
  const boxH = () => data.reduce((sum, d) => sum + d.b.offsetHeight + parseFloat(getComputedStyle(d.b).marginTop), 0);
  root.classList.add("fitmax"); // measure with the words before yours at their widest, so your word is never pushed off the stage
  const syll = holder.querySelector(".syll"), slack = (syll ? Math.max(0, 30 - syll.offsetHeight) : 56) + 10; // room for the small line under the word / a late sentence
  const room = () => stage.clientHeight - parseFloat(getComputedStyle(holder).marginTop) - (holder.offsetHeight - boxH()) - slack;
  let px = Math.floor(avail * 0.985 / widest * 100); lay(px);
  for (let i = 0; i < 5 && boxH() > room() && px > 24; i++) { px = Math.floor(px * Math.max(0.5, Math.min(0.96, room() / boxH()))); lay(px); }
  const k = Math.max(1, Math.min(STRETCH, room() / Math.max(1, boxH())));
  data.forEach(d => { const h = d.b.offsetHeight; d.b.style.setProperty("--sy", k.toFixed(3)); d.b.style.marginBottom = ((k - 1) * h).toFixed(1) + "px"; });
  root.classList.add("notrans"); root.classList.remove("fitmax"); void root.offsetWidth; root.classList.remove("notrans");
  boxes.forEach(b => { b.dataset.t = b.textContent; }); // the fill layer of the open word copies the laid-out text
}); }
function renderLyric() {
  const L = $("lyric"); L.textContent = ""; L.classList.add("pre"); L.classList.remove("open"); L.style.setProperty("--fill", 0); const ns = phrase.notes, nPre = ns.length - phrase.user; $("cue").classList.toggle("first", firstEver && mode === "tour");
  const slot = () => { const g = document.createElement("span"); g.className = "slot"; g.setAttribute("aria-label", "your word goes here"); return g; }; // while the singer sings, your word is a blinking gap at the end of the line
  if (!phrase.w) { const b = document.createElement("span"); b.className = "box"; b.dataset.w = "home"; b.textContent = "home"; L.appendChild(slot()); L.appendChild(b); fitWords(L); return; }
  phrase.w.forEach((w, i) => { const s = document.createElement("span");
    if (i === nPre && firstEver && mode === "tour") { const y = document.createElement("span"); y.className = "yours"; y.textContent = "Your word"; L.appendChild(y); } // until the first line ever lands, the word you sing is named
    if (i === nPre) L.appendChild(slot());
    if (i >= nPre) { s.className = "box"; s.dataset.w = w; s.textContent = w; /* the word is shown: we test the note, not memory of the lyric */ } else { s.className = "w"; s.textContent = w; }
    const next = phrase.w[i + 1]; L.appendChild(s); if (next !== undefined && !(isPart(w, next))) L.appendChild(document.createTextNode(" ")); });
  fitWords(L);
}
const SPLIT = { pa: "per", lan: "terns", sta: "tic", turn: "ing", fall: "ing", mo: "tion", ra: "di", di: "o", sit: "ting", am: "pli", pli: "fy" };
function isPart(w, next) { return SPLIT[w] === next; } // "pa-per" stays one word on screen
function lightWord(i) { [...$("lyric").querySelectorAll(".w")].forEach((el, k) => el.classList.toggle("on", k <= i)); }
function beatVars() { const st = $("s-play").style, T = phrase && phrase.audio && AUD[phrase.audio.id] ? grooveFor(phrase.audio).T : BEAT; // after a hit the word rocks on the beat, a little harder with every hit in a row
  st.setProperty("--beat", T.toFixed(3) + "s"); st.setProperty("--bk", (1.018 + 0.008 * Math.min(4, streak)).toFixed(3)); }
function fillBoxes(on) { vType = 0; unlean(); if (on) $("lyric").classList.remove("pre", "open"); $("s-play").style.setProperty("--lit", on ? 1 : 0.5); if ($("vmeter")) $("vmeter").style.transform = "scaleX(0)"; $("lyric").querySelectorAll(".box").forEach(b => { if (!b.classList.contains("multi")) b.textContent = b.dataset.w; b.style.fontVariationSettings = ""; b.classList.toggle("fill", on); }); }
function slotKind() { if (mode === "daily") return "Daily Drop"; if (mode === "practice") return "Yesterday's line"; if (isHeadliner()) return "Headliner"; const S = spot().S, id = curId(); return id === S.line ? "Line" : "Quick drop"; }
// ---------- song mastery: every song in three steps. The goal of the game is to sing without a guide, so the guide steps back as you land it ----------
// stored per song: how many steps you have landed (0..3). Step 0: the singer sings the line, you finish it. 1: the singer fades out halfway. 2: from memory, only the band. 3 = done.
const MAST_N = ["With the singer", "Singer fades out", "From memory"];
let roundStep = 0, stepId = null, mastF = null, mastNews = [];
function mastLoad() { try { return JSON.parse(SIH.ls("sih-mast") || "{}") || {}; } catch (e) { return {}; } }
function mastOf(f) { return Math.max(0, Math.min(3, +(mastLoad()[f] || 0) || 0)); }
function mastCount() { const M = mastLoad(); return Object.keys(M).filter(f => M[f] >= 3).length; }
function mastFor(ph, opening) { return (mode === "tour" || mode === "mic") && !VS && !opening && ph && ph.audio && !ph.line ? ph.audio.f : null; }
function mastUp() { if (!mastF) return null; const M = mastLoad(), was = Math.max(0, Math.min(3, +(M[mastF] || 0) || 0)); if (roundStep !== Math.min(2, was) || was >= 3) return null;
  M[mastF] = was + 1; SIH.ls("sih-mast", JSON.stringify(M)); SIH.track("mast", "up-" + (was + 1));
  const t = phrase.t, msg = was + 1 >= 3 ? t + ": you sing it from memory now." : "Next time the singer " + (was + 1 === 1 ? "fades out halfway." : "stays quiet. From memory.");
  mastNews.push({ t, n: was + 1 }); return msg; }
// gold by heart: a gold landing with no singer at all (step 3). Kept per song; each venue counts how many of its songs you have done it on
function mgLoad() { try { return JSON.parse(SIH.ls("sih-mgold") || "{}") || {}; } catch (e) { return {}; } }
function mgMark() { if (!mastF || roundStep !== 2) return false; const M = mgLoad(); if (M[mastF]) return false; M[mastF] = 1; SIH.ls("sih-mgold", JSON.stringify(M)); SIH.track("mast", "gold-heart"); return true; }
function venueSongs(v) { const out = []; v.sets.forEach(S => S.quick.concat([S.line, S.head]).forEach(id => { const h = typeof id === "string" && P[id]; if (h && h.audio && !h.line && !out.includes(h.audio.f)) out.push(h.audio.f); })); return out; }
function venueHeart(v) { const L = venueSongs(v), M = mgLoad(); return { n: L.filter(f => M[f]).length, of: L.length }; }
function mastPips(n) { return '<span class="pips" aria-label="' + n + ' of 3">' + [0, 1, 2].map(i => '<i class="' + (i < n ? "on" : "") + '"></i>').join("") + "</span>"; }
async function startRound(again) {
  if (!micInput?.stream.active) {
    const run = runId;
    state = "startingMic";
    if (!(await startMic()) || run !== runId) return;
  }
  if (!again) { againFlag = false; closeRetry = false; missesThisLine = 0; }
  const cid = curId();
  if (String(cid).startsWith("c:")) { // the Headliner is a chorus: you and the singer take turns
    clearTimers(); grooveStop(); state = "play"; const [, c, n] = cid.split(":"); lights(true); setG("pop", "Finale");
    titleCard("Last line of the night", "Headliner"); drumRoll(ctx.currentTime + 0.1, 1.6); later(() => glow(true), 1500);
    const ready = chReady ? Promise.resolve(true) : Promise.race([decodeChoruses(), new Promise(r => setTimeout(() => r(false), 4000))]);
    const run = runId;
    return later(async () => { const loaded = await ready; if (run !== runId) return;
      if (loaded) return startChorus(CH.find(x => x.id === c), { drops: +n, inSet: true });
      setList[setI] = spot().S.head.alt; startRound(false); }, 1900);
  }
  clearTimers(); stopAuto(); if (!again || !phrase || !phrase.audio) grooveStop(); state = "play"; phrase = P[cid]; G = phrase.audio ? geomAudio(phrase) : geom(phrase); $("band").hidden = !!phrase.audio;
  setG(phrase.g, phrase.t); $("s-play").dataset.g = phrase.g || "";
  const opening = isOpeningLine(), repeatOpening = opening && again && !againFlag;
  openingTake = opening && !again; heardExample = false;
  { mastF = mastFor(phrase, opening); const st = mastF ? Math.min(2, mastOf(mastF)) : 0;
    roundStep = again && stepId === cid ? (closeRetry ? roundStep : Math.max(0, roundStep - 1)) : st; stepId = cid; } // after a miss the singer helps one step more; "so close" keeps the step
  setStage(""); lights(true); showBand(-1); $("stamp").className = "stamp";
  $("pcover").innerHTML = coverSvg(phrase.g); $("pcover").style.background = GENRES[phrase.g].c;
  $("ptitle").textContent = phrase.t;
  $("psub").textContent = phrase.guide === false ? "Blind" : phrase.audio ? (mode === "daily" ? "Daily Drop #" + dayNo() : mode === "practice" ? "Yesterday's line" : mode === "check" ? "Ear check · one try" : (mode === "mic" ? "Open Mic" : venueOf().n) + (cid === redoId ? " · Back again" : "") + (roundStep ? " · " + MAST_N[roundStep] : "")) : GENRES[phrase.g].n + " · " + (phrase.user === 1 ? "1 note" : phrase.user + " notes");
  $("btnMoveOn").textContent = mode === "daily" ? (dailyState().tries.length ? "Stop for today" : "Back home") : mode === "practice" ? "Back home" : "Next line";
  $("homedot").style.visibility = "hidden";
  ["gpath", "ypath", "tpath"].forEach(i => setPath(i, ""));
  $("cue").hidden = false; $("verdict").hidden = true; $("pnow").hidden = false; $("pafter").hidden = true;
  $("btnSkip").textContent = mode === "tour" ? "Skip this line" : "Back home";
  $("btnSkip").hidden = false;
  $("tallytxt").textContent = "Listen"; $("pstatus").textContent = "Don't sing yet"; $("pstatus").classList.remove("cdn"); renderLyric(); lightWord(-1);
  SIH.track("round", again ? (closeRetry ? "comeback" : "retry") : "start");
  let lead = 0;
  if (isHeadliner() && !again) { lead = 1900; titleCard("Last line of the night", "Headliner"); drumRoll(ctx.currentTime + 0.1, 1.6); later(() => glow(true), 1500); } else if (!isHeadliner()) glow(false);
  later(() => {
    const heardKey = "sih-heard-" + (phrase.audio ? phrase.audio.f : ""), heard = phrase.audio && SIH.ls(heardKey) === "1" && !phrase.line && mode !== "daily";
    const showExample = repeatOpening || (!again && (opening || !heard));
    if (phrase.audio && mode !== "practice" && showExample) {
      $("syll").textContent = again ? "Listen once more. Then it's your turn." : "Listen first. Then finish the line.";
      const countInBeats = !again && setI === 0 && mode === "tour" ? (openingTake ? 1 : 4) : 0;
      scheduleAudio(false, 0, countInBeats, 0, true); drawGuide((lastT0 + phrase.audio.cut - ctx.currentTime) * 1000, G.total);
      const t1 = nextT0; later(() => { heardExample = true; SIH.ls(heardKey, "1"); setPath("gpath", ""); lightWord(-1); go(t1); }, (t1 - ctx.currentTime) * 1000 - 180);
    } else if (!phrase.audio && phrase.guide !== false && (openingTake || repeatOpening || (phrase.hook && !again))) {
      $("syll").textContent = "Listen first. Then finish the line.";
      fillBoxes(true); const ms = schedule(false); drawGuide(ms, G.total); later(() => { heardExample = true; setPath("gpath", ""); fillBoxes(false); lightWord(-1); go(); }, ms + 900);
    } else go();
  }, lead);
  function go(at = 0) {
    if (phrase.audio) { $("syll").textContent = roundStep === 2 ? "From memory. Just the band." : roundStep === 1 ? "The singer fades out. Keep the line going." : ""; const from = again && !at ? Math.max(0, phrase.audio.cut - 2.5) : 0, T = grooveFor(phrase.audio).T;
      const countIn = !again && setI === 0 && mode === "tour" && !from && !at; // the first line of a set that goes straight to your turn gets a count-in, so nobody is thrown in cold
      const ms = scheduleAudio(true, from, countIn ? 4 : 0, at && at > ctx.currentTime + 0.03 ? at : 0); drawGuide(ms, G.dropBeat, from / BEAT); runUp(ms, T); later(cut, ms); later(startListen, ms + 60);
      if (countIn) { $("tallytxt").textContent = "Get ready"; later(() => { if (state === "play") $("tallytxt").textContent = "Listen"; }, 4 * T * 1000); }
      return; }
    $("syll").textContent = phrase.guide === false ? "No singer this time." : "";
    const ms = schedule(true); drawGuide(ms, G.dropBeat - EARLY / BEAT); runUp(ms - EARLY * 1000, BEAT);
    later(cut, ms - EARLY * 1000); later(startListen, ms);
  }
}
function drumRoll(t, dur) { const n = Math.floor(dur / 0.06); for (let i = 0; i < n; i++) snare(t + i * 0.06, master, 0.03 + 0.12 * i / n); crowd(t, dur + 0.3, 0.03); crash(t + dur, master, 0.12); }
function drawGuide(ms, endBeat, fromBeat = 0) { const t0 = performance.now(), dur = (endBeat - fromBeat) * BEAT * 1000, lead = ms - ((G.dropBeat - fromBeat) * BEAT * 1000);
  const f = now => { const el = now - t0 - Math.max(0, lead), b = Math.max(0.02, Math.min(endBeat, fromBeat + el / (BEAT * 1000))); setPath("gpath", melPath(0, b));
    if (phrase.w) { let i = 0; while (i + 1 < G.starts.length && G.starts[i + 1] <= b) i++; lightWord(now - t0 < lead - 60 ? -1 : i); } // nothing lights up during the count-in
    if (el < dur) raf = requestAnimationFrame(f); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(f); }
function schedule(withDrop) {
  const t0 = ctx.currentTime + 0.12, ns = phrase.notes, nPre = withDrop ? ns.length - phrase.user : ns.length;
  const starts = G.starts, dropBeat = withDrop ? G.dropBeat : G.total, dropT = t0 + dropBeat * BEAT, stopT = withDrop ? dropT - EARLY : dropT;
  const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  let cb = 0; const pre = [];
  phrase.chords.forEach(([r, q, b]) => { if (cb < dropBeat - 1e-6) pre.push([r, q, Math.min(b, dropBeat - cb)]); cb += b; });
  bandBed(bandLevel(), t0, pre, bus);
  if (phrase.guide !== false) ns.slice(0, nPre).forEach(([s, b], i) => { const st = t0 + starts[i] * BEAT, d = Math.min(b * BEAT * 0.95, stopT - st - 0.01); if (d > 0.04) guide(tonic + s, st, d, b >= 2 ? "oo" : (i % 3 === 2 ? "ah" : "na"), 0.22, bus); });
  bus.gain.setValueAtTime(1, stopT - 0.005); bus.gain.linearRampToValueAtTime(0, stopT + 0.01); // hard cut, like a pulled plug, a moment before your beat
  if (withDrop) { roundDropT = dropT; breath(stopT + 0.02); grooveStart(dropT, BEAT, stopT); } // the beat keeps going under your turn
  return (dropT - ctx.currentTime) * 1000;
}
function showSingCue() {
  const lyric = $("lyric"), box = lyric.querySelector(".box");
  const label = lyric.querySelector(".yours") || document.createElement("span");
  label.className = "yours sing-now";
  label.textContent = "Your turn";
  if (!label.isConnected) lyric.insertBefore(label, box);
  $("pstatus").classList.remove("cdn");
  $("pstatus").textContent = "";
  fitWords(lyric);
}
// at the cut the gap opens into your word, outlined and huge; your voice pours into it from the bottom (closer to the note = fuller)
function openWord() { const L = $("lyric"); L.classList.remove("pre"); L.style.setProperty("--fill", 0); L.querySelectorAll(".box").forEach(b => { b.dataset.t = b.textContent; }); L.classList.add("open"); }
function cut() {
  setStage("turn"); cancelAnimationFrame(raf); setPath("gpath", melPath(0, G.dropBeat - (phrase.audio ? 0 : EARLY / BEAT))); lightWord(99); openWord();
  $("tallytxt").textContent = "Your turn · mic on"; $("syll").textContent = "Sing it or hum it."; showSingCue();
  turnFlash(); FX.cut(api());
}
function startListen() {
  seg = new E.Segmenter(); seg.noiseFloor = noiseFloor; state = "listen"; listenT0 = total / ctx.sampleRate; voicedFrames = 0; track = []; vtrace = [];
  target = phrase.audio ? phrase.audio.tg.map(x => x[0] * 100 + x[1]) : phrase.notes.slice(-phrase.user).map(([s]) => (tonic + s) * 100);
}
// Elastic: the word you sing gets heavier and wider as your voice settles on the note (presentation only; judging is untouched)
let vType = 0;
function voiceType(fr, tgs) {
  let v = 0, dd = null; tgs = tgs || target;
  if (fr && fr.voiced && tgs && tgs.length) { const tg = tgs[Math.min(tgs.length - 1, seg.notes.length)], d = ((((fr.cents - tg) % 1200) + 1800) % 1200) - 600; dd = d; v = 0.35 + 0.65 * Math.max(0, 1 - Math.abs(d) / 300); }
  leanWord(dd);
  vType += (v - vType) * (v > vType ? 0.22 : 0.06);
  const w = Math.round(220 + 780 * vType), wd = Math.round(30 + 121 * vType);
  $("lyric").querySelectorAll(".box").forEach(b => { b.style.fontVariationSettings = '"wght" ' + w + ', "wdth" ' + wd + ', "opsz" 144'; });
  $("lyric").style.setProperty("--fill", vType.toFixed(3));
  const vm = $("vmeter"); if (vm) vm.style.transform = "scaleX(" + vType.toFixed(3) + ")"; $("s-play").style.setProperty("--lit", vType.toFixed(3));
  if (state === "listen" && vtrace.length < 1200) vtrace.push(vType);
}
function onListenFrame(t, fr) {
  const n = target.length, closed = seg.notes, live = seg.live(), el = t - listenT0;
  voiceType(fr);
  if (fr.voiced) { voicedFrames++; track.push({ t: el, c: fr.cents }); if (groove.on && voicedFrames === 2) groove.bus.gain.setTargetAtTime(0.45, ctx.currentTime, 0.05); } // you're singing: the beat steps back
  const cand = closed.concat(live ? [live] : []);
  if (cand.length >= n) {
    const j = E.judge(cand, target, tol(), goldTol());
    if (j.ok && (!live || live.frames >= 7)) return finish(j, cand);
    if (!j.ok && live && live.frames >= 26 && cand.length >= n) return finish(j, cand); // held a wrong note long enough
    if (!j.ok && !live && closed.length >= n + 3) return finish(j, cand);
  }
  if (el > n * 1.6 + 2.5) return finish(E.judge(cand, target, tol(), goldTol()), cand);
}
function onBeat(now) { const grid = BEAT / 2, k = Math.ceil((now + 0.03 - roundDropT) / grid); return Math.max(now + 0.03, roundDropT + k * grid); } // the band comes in on the next half-beat (≤ 250 ms)
function atAudio(t, fn) { later(fn, Math.max(0, (t - ctx.currentTime) * 1000)); }
function drawAttempt(j) { // the player's real pitch, drawn only after the attempt, plus the true melody when it missed
  const userBeats = G.total - G.dropBeat, sec = userBeats * BEAT, shift = j && j.shift ? j.shift : 0;
  const first = track.length ? track[0].t : 0, dur = track.length ? track[track.length - 1].t - first : 0, span = j && j.ok ? Math.max(0.05, dur) : Math.max(sec, dur); // a hit reaches home
  const pts = track.map(p => ({ beat: G.dropBeat + userBeats * (p.t - first) / span, semi: (p.c - shift) / 100 - (G.ref !== undefined ? G.ref : tonic) }));
  setPath("ypath", trackPath(pts));
  const [hx, hy] = homeAt(); const hd = $("homedot"); [hd, ...$("rings").children].forEach(el => { el.setAttribute("cx", hx.toFixed(1)); el.setAttribute("cy", hy.toFixed(1)); }); hd.style.visibility = "visible";
}
let lastKind = "m", lastHeard = false, openingTake = false, heardExample = false, missesThisLine = 0, targetHintTimer;
function finish(j, cand) { try { finishRound(j, cand); } finally { stopMic(); } if (mode === "daily") dailyAfter(lastKind, lastHeard); }
function finishRound(j, cand) {
  $("btnSkip").hidden = true;
  state = "done"; clearTimers();
  const all = cand || seg.notes.concat(seg.live() ? [seg.live()] : []), notes = all.slice(-target.length);
  const heard = !!(j.per && all.length >= target.length);
  const kind = j.ok ? (j.gold ? "g" : "s") : "m";
  const almost = !j.ok && heard && j.worst && j.per.every(p => Math.abs(p.off) <= tol() + 60) && notes.every((x, i) => { if (!i) return true; const need = target[i] - target[i - 1], got = x.cents - notes[i - 1].cents; return Math.abs(need) < 1 ? Math.abs(got) < 60 : Math.sign(need) === Math.sign(got) && Math.abs(got) > 40; });
  const close = almost && !closeRetry && mode !== "check" && (missesThisLine === 0 || mode === "daily");
  if (mode === "check" && heard && j.per) checkOffs.push(Math.min(EAR_CAP, Math.abs(j.per[j.per.length - 1].off)));
  if (heard) { markSung(curId()); if (mode === "tour" || mode === "mic") redoNote(curId(), j.ok); }
  if (heard && !j.ok) missesThisLine++;
  lastJudge = j; lastKind = close ? "c" : kind; lastHeard = heard;
  comparisonVoice = heard && !j.ok ? grabVoice(notes[j.worst.i].idx0, 0.9) : null;
  logRows.push([curId(), { g: "gold", s: "landed", m: close ? "close" : "miss" }[kind], "tol" + tol(), "key " + E.nameOf(tonic), "sang " + notes.map(x => E.nameOf(x.cents / 100)).join(" "), "need " + target.map(c => E.nameOf(c / 100)).join(" "), "off " + (j.per ? j.per.map(p => Math.round(p.off)).join(",") : "-"), "streak " + streak].join(" | "));
  if (DEBUG) dbg(logRows[logRows.length - 1]);
  if (!againFlag || j.ok) { res[setI] = kind; shapes[setI] = shapeOf(vtrace); }
  if (j.ok && isHeadliner()) rememberSet(nextPlayableSet());
  if (mode === "tour" && againFlag && j.ok) retryHits.set(setI, !closeRetry);
  if (heard && mode !== "practice") recordEar(j, notes, target);
  const resultKey = { g: "gold", s: "landed", m: !heard ? "unheard" : close ? "close" : "miss" }[kind];
  SIH.track(mode === "practice" ? "practice" : "result", resultKey + (closeRetry ? "-comeback" : ""),
    mode === "practice" ? { day: dayNo(), phrase: curId() } : undefined);
  if (!againFlag && heard && mode === "tour" && !VS) {
    SIH.track("learn", "first-take", { day: dayNo(), phrase: curId(), notes: target.length, guide: roundStep, example: heardExample, error: Math.round(Math.abs(j.worst.off)) });
  }
  if (openingTake) SIH.track("first", "intro-" + (j.ok ? "landed" : heard ? "miss" : "unheard"));
  if (openingTake && !heard && !j.ok) { // give a silent first try one more listen without a miss
    res[setI] = undefined; setStage(""); $("tallytxt").textContent = "No rush"; $("syll").textContent = "Hear it once more. Then sing the last word."; $("pstatus").textContent = "Don't sing yet"; $("pstatus").classList.remove("cdn");
    SIH.track("first", "calm-repeat"); later(() => { againFlag = false; startRound(true); }, 1500); return; }
  if (provisional && heard) retune(j, notes);
  lights(false);
  if (!j.ok) $("cue").hidden = true; $("pnow").hidden = true; $("where").hidden = true; $("vstreak").hidden = true; // a hit keeps your word on screen until the band lands
  $("btnHear").hidden = false; $("btnMoveOn").hidden = true; $("btnAgain").hidden = true;
  $("btnNext").textContent = nextLabel();
  const wasRetry = closeRetry; closeRetry = false; $("btnNext").dataset.mode = "";
  drawAttempt(heard ? j : null);
  const take = heard ? grabVoice(Math.max(notes[0].idx0, total - Math.floor(1.6 * ctx.sampleRate)), 1.6) : null;
  showVs(j, kind, take);
  if (take) thenNow(curId(), j, take); else $("thennow").hidden = true;
  if (phrase.audio && !VS) rememberPracticeResult(j.ok, almost && Math.abs(j.worst.off) <= 150);
  if (j.ok) {
    streak++; missRow = 0; if (j.gold && mode !== "practice") { goldsEver++; SIH.ls("sih-golds", goldsEver); } if (firstEver) { firstEver = false; SIH.ls("sih-landed", "1"); }
    const now = ctx.currentTime, tHit = groove.on ? grooveBeat(now + 0.03) : onBeat(now); grooveStop(tHit);
    lastVoice = take;
    const encore = isHeadliner() && (j.gold || perfectSet());
    const info = { gold: j.gold, streak, level: bandLevel(), phrase, judge: j, t: tHit, encore, onBeat: !!phrase.audio, sungMidi: target[target.length - 1] / 100 + j.shift / 100 };
    FX.hit(api(), info);
    const fg = mode === "practice" ? 0 : addFans(fansFor(j.gold, streak, isHeadliner())), rr = rollRare(info), rareMs = 0, mastUp0 = mastUp(), mastMsg = j.gold && mgMark() ? "Gold by heart: no singer, right on the note." : mode === "tour" ? "" : mastUp0; // in the tour the next line says it itself; the hit screen stays word, verdict, room
    const score = (j.gold ? 3 : 2) + streak + (isHeadliner() ? 2 : 0);
    if (!best || score >= best.score) best = { score, id: curId(), voice: lastVoice, gold: j.gold, level: bandLevel(), streak, per: j.per.map(p => p.off), shift: j.shift };
    atAudio(tHit, () => {
      beatVars(); fillBoxes(true); $("vlyr").innerHTML = $("lyric").innerHTML; $("cue").hidden = true; fitWords($("vlyr"));
      $("phone").classList.remove("shake"); void $("phone").offsetWidth; $("phone").classList.add("shake");
      if (navigator.vibrate) try { navigator.vibrate([18, 40, 260]); } catch (e) {}
      $("verdict").hidden = false; $("verdict").className = "verdict fly";
      setStage("hit"); $("s-play").classList.toggle("hot", streak >= 4 || encore); // the song's color floods out from your word; from four in a row the lights blink on the beat
      $("vt").textContent = wasRetry ? "Comeback" : j.gold ? "Gold" : "Landed";
      $("vp").textContent = mode === "practice" ? "You got yesterday's line." : wasRetry ? "Streak saved." : mastMsg || "";
      const joined = bandLevel() - 1;
      if (rr) { rareThisSet = true; pendingRare = { rr, id: curId(), g: phrase.g }; } // a rare moment waits for the set result, so it never covers the room at its loudest
      if (streak >= 2) { $("vstreak").hidden = false; $("vstreak").textContent = streak + " in a row"; }
      showBand(joined);
      $("btnHear").textContent = "Hear my take"; $("pafter").hidden = false;
      if (j.gold && mode === "tour" && !VS && !hasTourGold) {
        hasTourGold = true;
        SIH.ls("sih-tour-gold-pause", "1");
      } else if (mode !== "daily" && $("vs").hidden) { const h = phrase.audio, tail = h ? (h.dur - h.tg[0][2]) * 1000 : 2600; autoNext((encore ? 5600 : Math.min(4800, Math.max(2600, tail + 400))) + rareMs); }
      crowdRise(1);
      requestAnimationFrame(() => requestAnimationFrame(() => shatter([...$("vlyr").querySelectorAll(".box")].pop()))); later(() => fanPop(fg), 420);
    });
    if (encore) { encoreCount++; SIH.ls("sih-encores", encoreCount); SIH.track("encore", "shown"); atAudio(tHit + 2.6, () => { $("stamp").className = "stamp on"; $("vp").textContent = j.gold ? "Gold on the headliner. The room wants more." : "Five for five. One more, just for you."; }); }
    if (streak >= 2) FX.streak(api(), { n: streak });
    return;
  }
  const keep = streak; if (!close) streak = 0;
  if (heard && !close) targetHintTimer = later(() => { // you hear your note, then the right one: one second each, no new screen
    grooveStop();
    if (comparisonVoice) hearDiff(); else playTarget(j.worst.i, j.shift, ctx.currentTime + 0.05);
    SIH.track("round", missesThisLine === 2 ? "target-hint" : "mine-then-right");
  }, 700);
  $("verdict").hidden = false; $("verdict").className = "verdict"; $("pafter").hidden = false;
  setPath("tpath", melPath(G.dropBeat, G.total)); fillBoxes(true); $("vlyr").innerHTML = $("lyric").innerHTML; fitWords($("vlyr"));
  const near = heard && j.worst ? Math.max(0, Math.min(1, 1 - (Math.abs(j.worst.off) - 60) / 340)) : 0, vst = $("vlyr").style; // how close you were: a near miss is drawn thicker, a far one stays thin
  vst.setProperty("--nw", Math.round(220 + 520 * near)); vst.setProperty("--nd", Math.round(30 + 62 * near)); vst.setProperty("--no", (0.45 + 0.5 * near).toFixed(2));
  if (close) {
    setStage("close"); showBand(-1);
    const off = j.worst.off;
    $("vlyr").style.setProperty("--mt", (off > 0 ? -3 : 3) + "deg"); $("vt").textContent = "So close"; $("vp").textContent = "Just a hair " + (off > 0 ? "high" : "low") + ". One more go, right now." + (keep ? " Your streak waits." : "");
    $("btnHear").hidden = true; $("btnMoveOn").hidden = false; $("btnNext").textContent = "Try again now"; $("btnNext").dataset.mode = "close";
    SIH.track("round", "close");
    room("ooh", ctx.currentTime + 0.25, 0.4 * (0.7 + 0.3 * crowdK())); // so close: the room feels it with you
    if (phrase.audio) closeAudio(); else { FX.close(api(), { phrase, judge: j, hintMidi: target[j.worst.i] / 100 + j.shift / 100 }); grooveStop(ctx.currentTime + 1.6); }
    if (mode !== "daily") autoNext(3000); // no tap needed: the second go comes by itself
    return;
  }
  setStage("miss"); showBand(-1); $("btnAgain").hidden = false; $("btnHear").textContent = "Hear the difference";
  if (heard) missRow++; missSound(heard, near, j); if (groove.on) later(() => grooveStop(), 9000); // the beat keeps going: "Try again" joins it in time
  const second = againFlag, hands = () => { if (mode === "daily") { $("btnNext").textContent = "Try again"; $("btnNext").dataset.mode = "again"; $("btnAgain").hidden = true; return; } // hands-free: after a first miss the line comes round again by itself; after a second one the set moves on by itself. Any other tap stops that.
    if (second || (mode === "check" && heard)) { $("btnNext").textContent = nextLabel(); $("btnNext").dataset.mode = ""; $("btnAgain").hidden = mode === "check"; $("btnMoveOn").hidden = true; }
    else { $("btnNext").textContent = "Try again"; $("btnNext").dataset.mode = "again"; $("btnAgain").hidden = true; $("btnMoveOn").hidden = false; }
    if (mode !== "practice" || !second) autoNext(second ? 3400 : 3800); };
  if (!heard) { $("vt").textContent = "Didn't catch that"; $("vp").textContent = "Sing a bit louder and hold each note for half a second."; $("btnHear").hidden = true; hands(); return; }
  const w = j.worst, off = w.off, a = Math.abs(off), how = a < 150 ? "a little" : a < 350 ? "" : "way";
  const fix = off > 0 ? (a < 150 ? "Bring it down a touch." : a < 350 ? "Bring it down." : "Bring it down a lot.") : (a < 150 ? "Go a little higher." : a < 350 ? "Go higher." : "Go much higher.");
  const dir = off > 0 ? "high" : "low", amt = a < 150 ? "a bit " : a < 350 ? "" : "way ";
  let txt = target.length > 1 ? ["The first", "The second", "The third"][w.i] + " note was " + amt + dir + ". " + fix : (amt ? amt[0].toUpperCase() + amt.slice(1) + dir : dir[0].toUpperCase() + dir.slice(1)) + ". " + fix;
  if (target.length > 1 && w.i > 0) { const need = target[w.i] - target[w.i - 1], got = notes[w.i].cents - notes[w.i - 1].cents; if (Math.sign(need) !== Math.sign(got) && Math.abs(got) > 50) txt = "That step goes " + (need > 0 ? "up" : "down") + ", you went " + (got > 0 ? "up" : "down") + "."; }
  $("vt").textContent = "Not quite"; $("vp").textContent = target.length > 1 ? txt : ""; // one note: the big arrow already says it, no second sentence
  $("vlyr").style.setProperty("--mt", ((off > 0 ? -1 : 1) * Math.min(10, 3 + a / 60)).toFixed(1) + "deg"); // the word shows where you were: tipped up when high, sagging when low
  $("vt").textContent = (off > 0 ? "↓ " : "↑ ") + (target.length > 1 ? "Not quite" : (a < 150 ? "A bit " : a < 350 ? "" : "Way ") + (a >= 150 && a < 350 ? (off > 0 ? "Lower" : "Higher") : (off > 0 ? "lower" : "higher")));
  $("btnNext").textContent = "Try again"; $("btnNext").dataset.mode = "again"; $("btnAgain").hidden = true; $("btnMoveOn").hidden = false; // the retry comes first, no shame
  hands(); if (mode === "check") $("btnAgain").hidden = true; // the ear check is one honest try per line

}
// after a hit the game moves on by itself once the band has played it out; any other tap on the screen stops that
function autoNext(ms) { const b = $("btnNext"); b.classList.remove("auto"); void b.offsetWidth; b.style.setProperty("--auto", ms + "ms"); b.classList.add("auto");
  later(() => { if (state === "done" && b.classList.contains("auto") && !$("s-play").hidden) { b.classList.remove("auto"); b.click(); } }, ms); } // the button's own action: next line, or one more go after a miss
function stopAuto() { $("btnNext").classList.remove("auto"); }
$("pafter").addEventListener("click", e => { if (!e.target.closest("#btnNext")) stopAuto(); }, true);
function retune(j, notes) { // first round with a guessed key: move every song to where this voice actually sits
  provisional = false; const last = notes[notes.length - 1].cents / 100, step = phrase.audio ? null : phrase.notes[phrase.notes.length - 1][0];
  let t = j.ok && step !== null ? Math.round(last) - step : Math.round(last) - 2; while (t < 45) t += 12; while (t > 72) t -= 12;
  tonic = t; SIH.ls("sih-tonic", tonic); SIH.track("key", j.ok ? "from-hit" : "from-voice");
}
let againFlag = false;
function hearDiff() {
  const j = lastJudge; if (!j?.worst || !comparisonVoice) return;
  const i = j.worst.i, mine = comparisonVoice, tt = ctx.currentTime + 0.02;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = mine; g.gain.value = phrase.audio ? 1 : 0.9; s.connect(g); g.connect(master); s.start(tt);
  playTarget(i, j.shift, tt + 1.05);
}
function playTarget(i, shift, at) {
  if (phrase.audio) {
    const h = phrase.audio, [, , from, to] = h.tg[i];
    stemFrom(AUD[h.id].vocal, at, from, Math.min(to, from + 1.2), 1);
  } else guide((target[i] + shift) / 100, at, 0.9, "ah", 0.24);
}
function grabVoice(fromIdx, sec) {
  const sr = ctx.sampleRate, end = total, start = Math.max(fromIdx, end - ringLen + 1), len = Math.min(end - start, Math.floor(sec * sr));
  const b = ctx.createBuffer(1, Math.max(1, len), sr), d = b.getChannelData(0); let peak = 1e-4;
  for (let i = 0; i < len; i++) { d[i] = ring[(start + i) % ringLen]; peak = Math.max(peak, Math.abs(d[i])); }
  const k = Math.min(8, 0.6 / peak); for (let i = 0; i < len; i++) { const fi = Math.min(1, i / (0.02 * sr), (len - i) / (0.12 * sr)); d[i] *= k * fi; }
  return b;
}
let echoIn = null, echoD = null, echoFb = null;
function echo() { if (!echoIn) { echoIn = ctx.createGain(); const d = ctx.createDelay(2), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
    echoIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master); lp.connect(revSend); echoD = d; echoFb = fb; }
  echoD.delayTime.value = hallDelay(); echoFb.gain.value = hall().fb; return echoIn; } // the room decides when your voice comes back and how many times
let polish = null;
function studio() { // gentle "studio" chain for the player's voice: low cut, a little warmth, a compressor
  if (polish) return polish; const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 110;
  const warm = ctx.createBiquadFilter(); warm.type = "peaking"; warm.frequency.value = 220; warm.gain.value = 2.5; warm.Q.value = 0.8;
  const air = ctx.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 6000; air.gain.value = 3;
  const c = ctx.createDynamicsCompressor(); c.threshold.value = -24; c.ratio.value = 3.5; c.attack.value = 0.005; c.release.value = 0.15;
  hp.connect(warm); warm.connect(air); air.connect(c); c.connect(master); polish = hp; return polish; }
// every copy plays at the original speed, so the pitch never changes (no "chipmunk")
function voiceCopy(buf, t, g, pan, toEcho) { const s = ctx.createBufferSource(); s.buffer = buf; const gg = ctx.createGain(); gg.gain.value = g;
  let node = gg; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; gg.connect(p); node = p; }
  s.connect(gg); node.connect(studio()); const send = ctx.createGain(); send.gain.value = g * hall().wet; gg.connect(send); send.connect(revSend);
  if (toEcho) { const e = ctx.createGain(); e.gain.value = hall().ech * g; gg.connect(e); e.connect(echo()); } s.start(t); }
function playVoice(buf, t, vol = 0.9) { voiceCopy(buf, t, vol, 0, true); voiceCopy(buf, t + 0.019, vol * 0.3, -0.7); voiceCopy(buf, t + 0.033, vol * 0.3, 0.7); } // a double-track: same voice, a few ms late, left and right
function backing(m, t, ch) { // gold: two backing singers on the chord tones just above your note, third then fifth
  const pcs = ch.map(x => ((x % 12) + 12) % 12), up = []; for (let k = 1; k <= 12 && up.length < 2; k++) if (pcs.includes(((Math.round(m) + k) % 12 + 12) % 12)) up.push(Math.round(m) + k);
  up.forEach((u, i) => { const g = ctx.createGain(); g.gain.value = 1; g.connect(master); const s = ctx.createGain(); s.gain.value = 0.9; g.connect(s); s.connect(revSend);
    guide(u, t + 0.15 + i * 0.07, 1.6, "oo", 0.07, g); guide(u + 0.08, t + 0.17 + i * 0.07, 1.55, "oo", 0.04, g); });
}
function crowdSings(m, t, times = 1) { // 7 voices sing the player's note back
  for (let k = 0; k < times; k++) for (let v = 0; v < 7; v++) { const g = ctx.createGain(); g.gain.value = 1; let out = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = (v / 3) - 1; g.connect(p); out = p; } out.connect(master); const s = ctx.createGain(); s.gain.value = 0.9; g.connect(s); s.connect(revSend);
    const mm = m + (v % 3 === 1 ? -12 : 0) + (Math.random() - .5) * 0.25; guide(mm, t + k * BEAT * 2 + Math.random() * 0.06, BEAT * 1.6, v % 2 ? "ah" : "oo", 0.05, g); }
  crowd(t, times * BEAT * 2 + 0.5, 0.03);
}
function payoff(info) {
  if ((info.phrase || phrase).audio) return payoffAudio(info);
  const t = info.t || ctx.currentTime + 0.05, lvl = info.level, ph = info.phrase || phrase, lc = ph.chords[ph.chords.length - 1], ch = chordMidis(lc[0], lc[1]);
  const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  kick(t, bus); crash(t, bus, 0.14); pad(ch.concat([ch[0] + 12]), t, 3.2, 0.09, bus); bass(tonic - 24 + lc[0], t, 3.2, 0.22, bus);
  if (lvl >= 3) drums(t, 6, bus, 0.9);
  if (lvl >= 4) choir(ch, t + 0.1, 2.6, bus, 0.04);
  roomHit(info, t, 2.6); hallT = BEAT;
  bell(info.sungMidi + 12, t, 0.07);
  playVoice(lastVoice, t, 0.9);
  if (info.gold) backing(info.sungMidi, t, ch);
  if (info.streak >= 3 || isHeadliner() || bigRoom()) crowdSings(info.sungMidi, t + 1.3, 1);
  if (info.encore) { bandBed(5, t + 2.6, [[5, "M", 2], [7, "M", 2], [0, "M", 4]], bus); crowdSings(info.sungMidi, t + 2.6 + 4 * BEAT, 3); }
}
function api() { return { ctx, master, revSend, tonic, BEAT, pad, bass, bell, kick, crash, drums, choir, guide, scratch, crowd, room, crowdSings, backing, payoff, playVoice, voice: () => lastVoice, chordMidis }; }

// ---------- your ear: real progress over days, one honest tip, a short warm-up ----------
// Each judged line keeps how far your home note (the last one) was from the note, in cents (octave folded, capped).
// Only the home note counts, so a long line and a one-word drop weigh the same, and stricter venues don't change the number:
// the tolerance decides hit or miss, the distance is measured the same way everywhere.
const EAR_CAP = 400;
function earLoad() { let e = null; try { e = JSON.parse(SIH.ls("sih-ear") || "null"); } catch (x) {} return e && e.d ? e : { d: {}, r: [] }; }
function earSave(e) { try { SIH.ls("sih-ear", JSON.stringify(e)); } catch (x) {} }
function recordEar(j, notes, tg) {
  if (!j || !j.per || !j.per.length || !notes || notes.length < tg.length) return;
  const k = j.per.length - 1, off = Math.max(-EAR_CAP, Math.min(EAR_CAP, j.per[k].off)), err = Math.round(Math.abs(off));
  const e = earLoad(), day = dayNo(); (e.d[day] = e.d[day] || []).push(err); if (e.d[day].length > 60) e.d[day].shift();
  const days = Object.keys(e.d).map(Number).sort((a, b) => a - b); while (days.length > 21) delete e.d[days.shift()];
  let st = 0; // 1 = the last step went the right way, -1 = the wrong way, 0 = one-note line
  if (tg.length > 1) { const need = tg[k] - tg[k - 1], got = notes[k].cents - notes[k - 1].cents; if (Math.abs(need) >= 100) st = Math.sign(need) === Math.sign(got) && Math.abs(got) > 40 ? 1 : -1; }
  e.r.push({ o: Math.round(off), ok: j.ok ? 1 : 0, p: Math.round(notes[k].cents - j.shift), st }); if (e.r.length > 30) e.r.shift();
  earSave(e);
}
function med(a) { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
// days with at least 4 judged lines count. Your first two such days are the baseline; the last three after them are "now".
function earTrend() {
  const e = earLoad(), days = Object.keys(e.d).map(Number).sort((a, b) => a - b).filter(d => e.d[d].length >= 4), today = dayNo();
  const bars = days.slice(-7).map(d => ({ d, v: med(e.d[d]) }));
  if (days.length < 2) return { ready: false, n: days.length, bars, today: !!e.d[today] };
  const base = days.slice(0, Math.min(2, days.length - 1)), now = days.slice(base.length).slice(-3);
  const b = med(base.flatMap(d => e.d[d])), r = med(now.flatMap(d => e.d[d]));
  return { ready: true, pct: Math.round((b - r) / Math.max(b, 20) * 100), b, r, bars, n: days.length };
}
// one tip, only when a mistake repeats. No tip beats a wrong tip.
function earTip() {
  const R = earLoad().r.slice(-24); if (R.length < 8) return null;
  const S = R.filter(x => x.st); if (S.length >= 6) { const bad = S.filter(x => x.st < 0).length; if (bad >= 3 && bad / S.length >= 0.34) return { k: "step", t: "Before you sing, listen: does the last word go up or down from the one before?" }; }
  const miss = R.filter(x => Math.abs(x.o) >= 40), m = miss.length ? miss.reduce((s, x) => s + x.o, 0) / miss.length : 0, same = miss.filter(x => Math.sign(x.o) === Math.sign(m)).length;
  if (miss.length >= 6 && Math.abs(m) >= 35 && same / miss.length >= 0.7) return m < 0 ? { k: "low", t: "You often land a touch low. Aim a little higher than feels right." } : { k: "high", t: "You often land a touch high. Relax and aim a little lower." };
  const mid = med(R.map(x => x.p)), hi = R.filter(x => x.p >= mid + 400), lo = R.filter(x => x.p <= mid - 400), rest = R.filter(x => x.p < mid + 400 && x.p > mid - 400);
  const rate = a => a.filter(x => !x.ok).length / a.length, base = rest.length ? rate(rest) : 0;
  if (hi.length >= 3 && rate(hi) - base >= 0.3) return { k: "hiword", t: "High words are your tricky spot. Breathe in before them and sing lighter, not louder." };
  if (lo.length >= 3 && rate(lo) - base >= 0.3) return { k: "loword", t: "Low words are your tricky spot. Don't push. Let them come out quiet." };
  return null;
}
// today: your first lines against your last ones, so the first night already shows the ear moving
function earToday() { const L = (earLoad().d[dayNo()] || []); if (L.length < 4) return { ready: false, n: L.length };
  const k = L.length >= 8 ? 3 : 2, a = med(L.slice(0, k)), b = med(L.slice(-k));
  return { ready: true, pct: Math.round((a - b) / Math.max(a, 20) * 100), bars: L.slice(-10).map(v => ({ v })) }; }
function earBars(bars) { if (bars.length < 2) return ""; const w = bars.map(x => Math.max(0.12, Math.min(1, 1 - x.v / 260)));
  return '<span class="earbars" aria-hidden="true">' + w.map((v, i) => '<i style="height:' + Math.round(6 + 22 * v) + 'px"' + (i === w.length - 1 ? ' class="now"' : "") + '></i>').join("") + "</span>"; }
function earLine(t) { // one plain sentence, no music words
  if (!t.ready) return t.n ? "Come back tomorrow to see your ear change." : "";
  if (t.pct >= 8) return t.pct + "% closer to the note than on your first days.";
  if (t.pct > -8) return "Steady. As close to the note as on your first days.";
  return "A tougher night than usual. That happens. Your ear is still there.";
}
function earBlock() { const t = earTrend(), tip = earTip(), d = earToday(), el = $("ear"); if (!el) return false;
  const today = d.ready && d.pct >= 8 && !(t.ready && t.pct >= 8); let line = today ? "Tonight your last lines were " + d.pct + "% closer to the note than your first ones." : earLine(t);
  const top = mastNews.reduce((m, x) => Math.max(m, x.n), 0), same = mastNews.filter(x => x.n === top), mn = same[same.length - 1];
  const mline = mn ? mastPips(top) + "<span>" + esc(top >= 3 ? (same.length > 1 ? same.length + " songs" : mn.t) + " from memory. " + (mastCount() > 1 ? mastCount() + " songs you know by heart." : "Your first song by heart.")
    : (same.length > 1 ? same.length + " songs moved up. Next time " : mn.t + ": next time ") + (top === 1 ? "the singer fades out halfway." : "you sing them from memory.".replace("them", same.length > 1 ? "them" : "it"))) + "</span>" : "";
  mastNews = [];
  $("earMast").innerHTML = mline; $("earMast").hidden = !mline;
  if (!line && !tip && !mline) { el.hidden = true; return false; }
  const wait = !today && !t.ready; // two lines at most: "come back tomorrow" only when there is nothing else to say, the tip only when there is room
  if (wait && (mline || tip)) line = ""; const tipOn = !!tip && !(line && mline);
  $("earLine").innerHTML = line ? earBars(today ? d.bars : t.bars) + "<span>" + line + "</span>" : ""; $("earLine").hidden = !line;
  if (today) SIH.track("ear", "tonight-closer");
  $("earTip").textContent = tipOn ? tip.t : ""; $("earTip").hidden = !tipOn; el.hidden = false;
  if (t.ready && !today) SIH.track("ear", t.pct >= 8 ? "closer" : t.pct > -8 ? "steady" : "tougher"); if (tipOn) SIH.track("tip", tip.k); return !!(today || mline); }

// ---------- summary + share ----------
function summary() {
  if (mode === "tour") rememberSet(nextPlayableSet());
  const n = res.length, home = res.filter(landed).length, gold = res.filter(r => r === "g").length;
  const V = venueOf(), p = spot(), venueDone = mode === "tour" && lastOfVenue(), nextV = TOUR[p.vi + 1];
  SIH.track("set", "done-" + home + "of" + n, { venue: V.id, set: p.si + 1 });
  $("sumLbl").textContent = (V.sets.length > 1 ? V.n + " · Set " + (p.si + 1) + " of " + V.sets.length : V.n) + " · " + posterDate(); $("bandName").value = bandName(); fitBand();
  $("sumScore").textContent = home + " of " + n;
  $("sumDetails").open = false;
  $("sumDetails").hidden = false;
  $("finaleSummary").hidden = true;
  const skipped = res.filter(r => r === "x").length;
  $("sumSkipped").hidden = !skipped;
  $("sumSkipped").textContent = skipped + (skipped === 1 ? " line skipped." : " lines skipped.");
  const retries = retryHits.size;
  $("sumRetry").hidden = !retries;
  $("sumRetry").textContent = retries === 1 ? "1 line landed on a retry." : retries + " lines landed on retries.";
  setPoster = wallFromSet(); $("sumFans").hidden = mode !== "tour" || !tonightFans; $("sumFans").textContent = "+" + fmt(tonightFans) + " fans this set · " + fmt(fansAll()) + " total";
  $("sumP").textContent = home === n ? "Every line brought the band back." : home >= 3 ? (gold ? gold + " of them gold. Your ear is better than you think." : "Your ear is better than you think.") : "The first set is the hardest. Your ear warms up fast.";
  $("sumLive").textContent = mode === "tour" ? "Live at the" : "Live"; $("sumVenue").textContent = mode === "tour" ? V.n : "Tonight";
  const marks = $("biglights");
  marks.className = "biglights marks";
  marks.setAttribute("role", "list");
  marks.setAttribute("aria-label", "Line results");
  marks.innerHTML = res.map((r, k) => {
    const label = { g: "Gold", s: "Home", m: "Miss", x: "Skipped" }[r] + (retryHits.has(k) ? " on a retry" : "");
    return '<i class="' + r + '" role="listitem" aria-label="Line ' + (k + 1) + ', ' + label + '" title="' + label + '"></i>';
  }).join("");
  sumRibbons();
  $("btnHearSum").hidden = !best; $("btnHearSum").textContent = "▶ Hear it"; hearN = 0; $("sumShare").hidden = true; $("btnShareMore").hidden = false; $("btnShareMore").setAttribute("aria-expanded", "false");
  $("best").hidden = !best; if (best) $("bestSub").textContent = P[best.id].t + " · " + (best.gold ? "gold" : "landed") + (best.streak >= 2 ? " · " + best.streak + " in a row" : "");
  setG(best ? P[best.id].g : "pop", best ? P[best.id].t : null);
  $("sumP").hidden = !(mode === "tour" && setNo === 0); // one warm sentence after the very first set; later the words say it
  if ($("sumP").hidden) earBlock(); else { const d = earToday(); if ((d.ready && d.pct >= 8 || mastNews.length) && earBlock()) $("sumP").hidden = true; else $("ear").hidden = true; } // the first set too, when tonight already shows you getting closer
  show("s-sum"); PosterWall.reward(setPoster);
  if (pendingRare) { const pr = pendingRare; pendingRare = null; $("s-sum").appendChild($("rare")); setTimeout(() => { if (!$("s-sum").hidden && ctx) showRare(pr.rr, ctx.currentTime - 0.9, pr.id, pr.g); }, 1600); } $("btnPoster").hidden = !setPoster; finaleBtn(); $("btnClip").hidden = !(chClip || chRec || (best && P[best.id].audio && clipSupported())); $("btnClip").textContent = chClip || chRec ? "Chorus video" : "Make clip"; // a set with a chorus hands you the whole chorus as a video
  if (best && !replayed) { setBestMode(true); later(() => playBest(true), 600); }
  // what's next: the next set, the next venue, or (after the Garage) the tour pass
  const more = $("btnMore"), locked = venueDone && nextV && !unlocked(p.vi + 1);
  more.textContent = !venueDone ? "Next set" : nextV ? "On to the " + nextV.n : "See the whole tour"; more.dataset.pay = locked ? "1" : ""; more.dataset.end = venueDone && !nextV ? "1" : ""; more.dataset.home = ""; more.dataset.replay = "";
  if (mode === "tour" && p.vi === 0) SIH.ls("sih-g" + p.si, home); // each Garage set's score, so the end of the Garage knows how the whole night went
  const gHome = venueDone && p.vi === 0 ? TOUR[0].sets.reduce((a, _, i) => a + (+(SIH.ls("sih-g" + i) || 0) || 0), 0) : 99, gLines = TOUR[0].sets.length * 5, gWas = !!SIH.ls("sih-gdone"), hard = locked && p.vi === 0 && gHome < gLines / 2;
  if (hard) { more.textContent = "Play the Garage again"; more.dataset.pay = ""; more.dataset.replay = "1"; SIH.ls("sih-paylater", "1"); SIH.track("pay", "held-hard-garage"); } // after a rough first night the pass waits: the songs get easier on the second go
  $("btnDuel").hidden = !(best && best.gold && mode !== "check"); if (best) $("btnDuel").textContent = "Challenge a friend on " + P[best.id].t;
  if (venueDone) tourNote(V.id, res.map(r => r || "m").join(""));
  $("lnkReplay").hidden = !locked; $("lnkReplay").textContent = hard ? "On to the " + nextV.n : "Play the Garage again"; $("lnkReplay").dataset.pay = hard ? "1" : ""; tourStrip($("sumTour")); $("sumTour").hidden = !venueDone; // the tour map only when a venue is done
  if (venueDone && p.vi === 0) {
    if (!SIH.ls("sih-gdone")) { SIH.ls("sih-gdone", "1"); SIH.track("funnel", "garage-done"); if (locked && !hard) payTimer = setTimeout(() => { if (!$("s-sum").hidden) openPay("garage-done"); }, best && !replayed ? 7000 : 6000); } } // first time: the tour pass comes up after your best moment plays
  if (locked && !hard && gWas && SIH.ls("sih-paylater") && home >= 3) { SIH.ls("sih-paylater", ""); SIH.track("pay", "back-good-night"); payTimer = setTimeout(() => { if (!$("s-sum").hidden) openPay("garage-better"); }, best && !replayed ? 7000 : 6000); } // the pass comes back on a good night
  $("s-sum").scrollTop = 0;
  $("sumH").focus({ preventScroll: true });
}
$("btnShareMore").onclick = () => { $("btnShareMore").hidden = true; $("btnShareMore").setAttribute("aria-expanded", "true"); $("sumShare").hidden = false; SIH.track("set", "share-open"); }; // the share options wait behind one tap, so the summary shows one thing at a time
let payTimer = 0; $("s-sum").addEventListener("click", () => clearTimeout(payTimer), true); // any tap on the summary cancels the automatic tour pass
function tourStrip(el) { if (!el) return; const p = spot(); el.innerHTML = TOUR.map((v, i) => '<span class="' + (i < p.vi || (i === p.vi && mode === "tour" && lastOfVenue() && state === "done") ? "done" : i === p.vi ? "now" : unlocked(i) ? "" : "lock") + '">' + v.n + "</span>").join(""); }
let bestSolo = false;
function playBest(band) { // ~6 s: the last bars before the cut, a breath of silence, then your take (with the band, or just you)
  if (!best) return; SIH.track("best", band ? "band" : "solo"); clearTimers();
  if (P[best.id].audio) { if (band) return playBestAudio(); const s = ctx.createBufferSource(); s.buffer = best.voice; s.connect(studio()); s.start(ctx.currentTime + 0.05); return; }
  const ph = P[best.id], g = geom(ph), ns = ph.notes, nPre = ns.length - ph.user;
  const from = Math.max(0, g.dropBeat - 6), t0 = ctx.currentTime + 0.1 - from * BEAT;
  const bus = ctx.createGain(); bus.connect(master);
  let cb = 0; const pre = []; ph.chords.forEach(([r, q, b]) => { const s0 = Math.max(cb, from), s1 = Math.min(cb + b, g.dropBeat); if (s1 > s0) pre.push([r, q, s1 - s0]); cb += b; });
  bandBed(best.level, t0 + from * BEAT, pre, bus);
  if (ph.guide !== false) ns.slice(0, nPre).forEach(([s, b], i) => { if (g.starts[i] >= from) guide(tonic + s, t0 + g.starts[i] * BEAT, b * BEAT * 0.95, b >= 2 ? "oo" : "na", 0.22, bus); });
  const dropT = t0 + g.dropBeat * BEAT; bus.gain.setValueAtTime(1, dropT - EARLY - 0.005); bus.gain.linearRampToValueAtTime(0, dropT - EARLY + 0.01);
  if (!band) { const s = ctx.createBufferSource(); s.buffer = best.voice; s.connect(studio()); s.start(dropT); return; }
  const saved = lastVoice; lastVoice = best.voice;
  payoff({ t: dropT, level: best.level, gold: best.gold, streak: best.streak, phrase: ph, sungMidi: tonic + ns[ns.length - 1][0] });
  lastVoice = saved;
}
let bestBand = true; // "Just me / With band" switch: the play button plays the chosen version
function setBestMode(band) { bestBand = band; document.querySelectorAll("#bestMode button").forEach(b => b.classList.toggle("on", (b.dataset.m === "band") === band)); }
$("btnBest").onclick = () => playBest(bestBand);
let hearN = 0; $("btnHearSum").onclick = () => { const band = hearN++ % 2 === 0; setBestMode(band); playBest(band); $("btnHearSum").textContent = band ? "▶ Just me" : "▶ With band"; }; // one link: hear it with the band, then just you, and back
document.querySelectorAll("#bestMode button").forEach(b => b.onclick = () => { setBestMode(b.dataset.m === "band"); playBest(bestBand); });
// ---------- your band's name and the gig poster ----------
function bandName() { return (SIH.ls("sih-band") || "").trim(); }
function posterDate() { return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
function renameSetPoster() {
  if (!setPoster || setPoster.band === bandName()) return;
  setPoster.band = bandName();
  if (setPoster.id) {
    const saved = wall();
    const item = saved.find(p => p.id === setPoster.id);
    if (item) { item.band = setPoster.band; SIH.ls("sih-wall", JSON.stringify(saved)); }
  }
  if (!$("earnedPoster").hidden) PosterWall.reward(setPoster, false);
}
function fitBand() { const el = $("bandName"); el.style.fontSize = Math.max(16, Math.min(24, Math.floor(400 / Math.max(1, el.value.length)))) + "px"; } // a long name gets smaller type, not cut off
$("bandName").value = bandName(); fitBand();
$("bandName").oninput = e => { SIH.ls("sih-band", e.target.value.replace(/\s+/g, " ").slice(0, 22).trim()); fitBand(); };
$("bandName").onchange = () => { renameSetPoster(); if (bandName()) SIH.track("band", "named"); }; // the name itself stays on the phone
$("bandName").onkeydown = e => { if (e.key === "Enter") e.target.blur(); };
function makePoster() {
  SIH.track("poster", "click");
  return PosterWall.save(setPoster);
}
$("btnPoster").onclick = makePoster;
$("btnShare").onclick = async () => {
  SIH.track("invite", "click");
  const sq = res.map(r => ({ g: "🟨", s: "🟩", m: "⬛", x: "➖" }[r])).join("");
  const home = res.filter(landed).length, url = best ? challengeUrl(best.id, best.gold ? "g" : "s", best.per || [], best.shift) : SIH.home() + "?src=friend";
  const text = "I sang " + home + "/" + res.length + " lines home " + sq + (best ? "\nBeat me on " + P[best.id].t + ": same line, same song." : "\nThe singer stops, you finish the line. Bet you can't beat me.");
  shareLink(url, text);
};
// ---------- the end of the tour: every venue you played, with its date and its lines, like the back of a tour shirt ----------
function tourLog() { try { return JSON.parse(SIH.ls("sih-tourlog") || "{}") || {}; } catch (e) { return {}; } }
function tourNote(id, r) { const L = tourLog(), sc = x => x.split("").reduce((q, c) => q + (c === "g" ? 101 : c === "s" ? 100 : 0), 0); // each venue keeps its best night
  if (!L[id] || sc(r) >= sc(L[id].r)) { L[id] = { d: posterDate(), r }; SIH.ls("sih-tourlog", JSON.stringify(L)); } }
function tourTotals() { const L = tourLog(); let lines = 0, home = 0, gold = 0; TOUR.forEach(v => { const e = L[v.id]; if (e) { lines += e.r.length; home += e.r.split("").filter(landed).length; gold += e.r.replace(/[^g]/g, "").length; } }); return { L, lines, home, gold }; }
function openEnd() { clearTimers(); grooveStop(); const T = tourTotals();
  $("endRows").innerHTML = TOUR.map((v, vi) => { const e = T.L[v.id], hz = venueHeart(v), full = hz.of && hz.n >= hz.of, go = e && unlocked(vi);
    return "<li" + (go ? ' class="go" data-vi="' + vi + '" role="button" tabindex="0" aria-label="Play the ' + v.n + " again. " + hz.n + " of " + hz.of + ' songs gold by heart"' : "") + "><b>" + v.n + '</b><span class="em">' + (e ? e.r.split("").map(c => '<i class="' + c + '"></i>').join("") : "") + "</span><small>" + (e ? (hz.of ? (full ? "★ " : "") + hz.n + "/" + hz.of : e.d) : "not played") + "</small></li>"; }).join("");
  $("endHint").hidden = !Object.keys(T.L).length; $("endRows").querySelectorAll("li.go").forEach(li => { const go = () => replayVenue(+li.dataset.vi); li.onclick = go; li.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });
  $("endH").textContent = TOUR.every(v => T.L[v.id]) ? "You played them all." : "The tour so far.";
  $("endBand").textContent = (bandName() || "Your band") + " · The first tour"; $("endP").textContent = T.lines + " lines. " + T.home + " home. " + T.gold + " gold.";
  setG("pop", "Finale"); show("s-end"); $("s-end").scrollTop = 0; SIH.track("tour", "end-view"); if (!SIH.ls("sih-tourend")) { SIH.ls("sih-tourend", "1"); SIH.track("funnel", "tour-end"); }
  if (ctx) loadRoom("l").then(() => { if (!$("s-end").hidden && !room("roar", ctx.currentTime + 0.1, 0.9, { size: "l" })) crowd(ctx.currentTime + 0.1, 3, 0.06); }); } // the biggest room, one last time
function replayVenue(vi) { const k = FLAT.findIndex(x => x.vi === vi); if (k < 0 || !unlocked(vi)) return; SIH.track("set", "replay-" + TOUR[vi].id); mode = "tour"; setNo = k; rememberSet(k); if (ctx) return startSet(); $("btnPlay").click(); } // no audio yet (a fresh page): the usual way in, which starts the set it was pointed at
async function makeTourPoster() { // the whole tour as a 9:16 poster: band, five venues, their dates and lines
  SIH.track("poster", "tour-click"); const W = 1080, H = 1920, M = 84, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), T = tourTotals();
  const K = colOf("pop", "Finale"), disp = '"Roboto Flex", system-ui, sans-serif', mono = getComputedStyle($("endBand")).fontFamily || "monospace";
  try { await Promise.all(["1000", "900"].map(w => document.fonts.load(w + ' 100px "Roboto Flex"'))); } catch (e) {}
  const setF = (weight, stretch, px) => { g.font = weight + " " + px + "px " + disp; g.font = weight + " " + stretch + " " + px + "px " + disp; };
  const fit = (text, weight, stretch, maxW, maxPx) => { setF(weight, stretch, maxPx); const w = g.measureText(text).width, px = w > maxW ? Math.floor(maxPx * maxW / w) : maxPx; setF(weight, stretch, px); return px; };
  const small = (text, x, y, align = "left", px = 30) => { g.font = "500 " + px + "px " + mono; g.textAlign = align; g.fillText(text.toUpperCase(), x, y); g.textAlign = "left"; };
  g.fillStyle = K.c; g.fillRect(0, 0, W, H); g.fillStyle = K.on; g.textBaseline = "alphabetic";
  small("Sing It Home", M, M + 36); small(String(new Date().getFullYear()), W - M, M + 36, "right");
  let y = 200; const name = bandName().toUpperCase(); if (name) { const px = fit(name, 900, "expanded", W - 2 * M, 110); y += px * 0.86; g.fillText(name, M, y); y += 40; }
  const hp = fit("THE FIRST TOUR", 1000, "extra-expanded", W - 2 * M, 190); y += hp * 0.8; g.fillText("THE FIRST TOUR", M, y); y += 70;
  const rowH = Math.min(232, (H - 330 - y) / TOUR.length);
  TOUR.forEach(v => { const e = T.L[v.id]; g.fillRect(M, y, W - 2 * M, 4); setF(1000, "expanded", Math.round(rowH * 0.42)); g.fillText(v.n.toUpperCase(), M, y + rowH * 0.5); small(e ? e.d : "—", W - M, y + rowH * 0.5, "right", 34);
    if (e) { let x = M; const my = y + rowH * 0.62, mh = rowH * 0.22; e.r.split("").forEach(c => { const w = c === "g" ? 64 : c === "s" ? 24 : 5; g.globalAlpha = landed(c) ? 1 : 0.6; g.fillRect(x, my, w, mh); x += w + 22; }); g.globalAlpha = 1; } y += rowH; });
  g.fillRect(M, y, W - 2 * M, 4);
  const tot = T.home + " OF " + T.lines + " HOME · " + T.gold + " GOLD"; fit(tot, 950, "expanded", W - 2 * M, 72); g.fillText(tot, M, y + 110);
  small("The singer stops. I sing it home.", M, H - 170); small(SIH.home().replace(/^https?:\/\//, "").replace(/\/$/, ""), M, H - 118, "left", 26);
  const blob = await new Promise(r => cv.toBlob(r, "image/png")); if (!blob) return; window.__tourposter = blob; SIH.track("poster", "tour-made");
  const file = new File([blob], "sing-it-home-tour.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); SIH.track("poster", "tour-shared"); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); SIH.track("poster", "tour-saved"); SIH.toast("Poster saved.");
}
$("btnEndPoster").onclick = makeTourPoster; $("lnkEndX").onclick = e => { e.preventDefault(); landing(); };
$("btnEndAgain").onclick = () => { SIH.track("set", "replay-arena"); mode = "tour"; startSet(); }; $("btnEndDaily").onclick = () => $("btnDaily").click();
$("btnMore").onclick = () => { if ($("s-sum").hidden) return; clearTimeout(payTimer); if ($("btnMore").dataset.home) return landing(); if ($("btnMore").dataset.replay) return replayGarage(); if ($("btnMore").dataset.pay) return openPay("next-venue"); if ($("btnMore").dataset.end) return openEnd();
  setNo = nextPlayableSet(); rememberSet(setNo); startSet(); };
function replayGarage() { clearTimeout(payTimer); SIH.track("set", "replay-garage"); setNo = 0; rememberSet(0); startSet(); }
$("lnkReplay").onclick = () => { if ($("lnkReplay").dataset.pay) { clearTimeout(payTimer); return openPay("next-venue"); } replayGarage(); };
$("btnDuel").onclick = () => { SIH.track("invite", "duel-gold"); $("btnShare").onclick(); };
$("lnkDone").onclick = e => { e.preventDefault(); clearTimeout(payTimer); SIH.track("set", "done-tonight"); landing(); };

// ---------- buttons ----------
function listMode() { return mode === "mic" || mode === "check"; }
function lastInList() { return listMode() && setI >= setList.length - 1; }
function nextLabel() { return mode === "practice" ? "Back home" : lastInList() ? (mode === "check" ? "See your ear" : "See the set") : isHeadliner() ? "See the set" : "Next line"; }
function nextLine() { grooveStop(); if (mode === "daily") return showDaily(); if (mode === "practice") return quitToHome();
  if (lastInList()) return mode === "check" ? showCheck() : micEnd(); if (isHeadliner()) return summary(); setI++; startRound(false); }
$("btnNext").onclick = () => {
  if (state !== "done") return; stopAuto();
  if ($("btnNext").dataset.mode === "daily") return showDaily();
  if ($("btnNext").dataset.mode === "again") { $("btnNext").dataset.mode = ""; againFlag = true; closeRetry = false; return startRound(true); }
  if ($("btnNext").dataset.mode === "close") { $("btnNext").dataset.mode = ""; againFlag = true; closeRetry = true; return startRound(true); }
  nextLine();
};
$("btnMoveOn").onclick = () => { if (state !== "done") return; streak = 0; SIH.track("round", mode === "daily" ? "daily-giveup" : "close-skip"); nextLine(); };
$("btnAgain").onclick = () => { if (state !== "done") return; againFlag = true; closeRetry = false; startRound(true); };
$("btnHear").onclick = () => { if (state !== "done") return; clearTimeout(targetHintTimer); grooveStop(); if (lastJudge && lastJudge.ok) { if (lastVoice) playVoice(lastVoice, ctx.currentTime + 0.05, 0.9); } else hearDiff(); };
$("btnSkip").onclick = () => {
  if ($("btnSkip").hidden) return;
  if (state === "replay") { SIH.track("replay", "skip"); return endReplay(); }
  if (state !== "play" && state !== "listen") return;
  $("btnSkip").hidden = true;
  if (mode !== "tour") return quitToHome();
  state = "done";
  clearTimers();
  stopMic();
  silenceRound();
  res[setI] = "x";
  retryHits.delete(setI);
  streak = 0;
  SIH.track("round", "skip");
  nextLine();
};

// ---------- start: one tap on Play, music in about a second ----------
$("btnPlay").onclick = () => {
  SIH.track("play", "click"); SIH.track("funnel", "play-tap");
  if (TQ.has("daily") && !dailyState().done) return $("btnDaily").click();
  if (SIH.app) return SIH.showHelp("inapp", () => go());
  go();
  async function go() {
    const run = ++runId;
    if (!(await startMic()) || run !== runId) return;
    if (!tonic) { tonic = 55; provisional = true; } // a guess; the first line is any-octave, and the key is set from how you sing it
    playOn(); }
  function playOn() {
    show("s-play"); setStage(""); $("cue").hidden = false; $("verdict").hidden = true; $("lyric").textContent = ""; $("syll").textContent = "Sound on. Get ready…"; $("tallytxt").textContent = "Starting";
    ["gpath", "ypath", "tpath"].forEach(i => setPath(i, "")); $("homedot").style.visibility = "hidden"; $("pafter").hidden = true; $("pnow").hidden = false; $("pstatus").textContent = "Don't sing yet";
    const needMore = setNo > 0 || SONGS.some(x => AH_MORE.some(h => h.id === x)); // night 2+ or a ?song= link to a newer song
    const dec = Promise.race([decodeHooks().then(ok => ok && needMore ? moreHooks() : ok), new Promise(r => setTimeout(r, needMore ? 8000 : 5000))]); dec.then(() => decodeChoruses());
    const run = runId; measureRoom(async () => { await dec; if (run !== runId) return; state = "ready"; const fc = SONGQ && CH.find(c => slug(c.f.replace(/^\d+-/, "")) === SONGQ || slug(c.t) === SONGQ);
      const chorusReady = fc && await Promise.race([decodeChoruses(), new Promise(r => setTimeout(() => r(false), 5000))]);
      if (run !== runId) return;
      if (chorusReady) return startChorus(fc); startSet(); }, 500);
  }
};
// The close cross on the game and the set summary: back to the start screen of the game, not off the site.
// Everything that was going to play is cut: the old output buses are unplugged and fresh ones take their place.
function silenceRound() {
  $("btnSkip").hidden = true;
  if (!ctx || !master) return;
  grooveStop();
  master.disconnect(); revSend.disconnect();
  polish = echoIn = echoD = echoFb = null;
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp);
  revSend = ctx.createGain(); revSend.gain.value = 1; revSend.connect(reverb);
  $("headliner").classList.remove("on");
}
function quitToHome() { runId++; clearTimers(); clearTimeout(payTimer); state = "idle"; try { chorusRecStop(false); } catch (e) {}
  silenceRound(); landing(); }
document.querySelectorAll('a.x[href="../"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); SIH.track("play", "quit"); quitToHome(); }));
function suspendGame() {
  if (micStart || micInput || !$("s-play").hidden || !$("s-hum").hidden) quitToHome();
}
document.addEventListener("visibilitychange", () => { if (document.hidden) suspendGame(); });
window.addEventListener("pagehide", suspendGame);
SIH.view(location.pathname.includes("/play") ? "play" : "landing");
if (VS) { const l = document.querySelector("#s-land .lead"); if (l) l.textContent = "A friend sang one line and dares you to beat it. Same song, same line. Then hear your voices together."; SIH.track("vs", "open"); }
setTimeout(prefetchHooks, 300); setTimeout(prefetchChoruses, 1500); setTimeout(() => prefetchRoom(), 2500);
// ---------- Finale: one continuous chorus, the singer and you take turns (4 drops, the band never stops) ----------
// d: [line, dropWords, cut, resume|null, targets [[midi,cents,t0,t1]]]. Drop 4 is the whole last line: judged on its last note.
const CH = [
  { id: "c1", f: "06-lights-up", t: "Lights Up", g: "pop", dur: 21.5, lines: ["Turn the lights up to the sky", "We were never meant to hide", "Hold my hand and feel it rise", "Sing it all the way tonight"],
    d: [[0, "sky", 2.55, 5.2, [[64, 3, 2.63, 3.86]]], [1, "hide", 7.06, 10.0, [[60, 1, 7.14, 8.0]]], [2, "rise", 12.13, null, [[64, 4, 12.21, 13.53]]],
        [3, "Sing it all the way tonight", 14.7, null, [[62, 2, 15.32, 15.89], [64, -1, 15.9, 16.19], [62, 10, 16.2, 16.38], [60, 9, 16.5, 17.22]]]] },
  { id: "c2", f: "07-river-road", t: "River Road", g: "cty", dur: 21.5, lines: ["Down the river road", "Where the summer goes", "Every light we know", "Carry me back home"],
    d: [[0, "road", 2.37, 5.8, [[62, 0, 2.45, 4.47]]], [1, "goes", 6.78, 11.1, [[55, 0, 7.24, 8.13]]], [2, "know", 12.8, null, [[62, 0, 12.88, 14.08]]],
        [3, "Carry me back home", 16.1, null, [[59, 0, 16.45, 16.66], [57, 0, 16.67, 17.4], [55, 0, 17.44, 19.25]]]] } // re-measured 29.11
];
const CAUD = {}; let chRaw = null, chReady = false, chorusDone = false, ch = null;
function prefetchChoruses() {
  if (chRaw) return chRaw;
  chRaw = Promise.all(CH.map(c => Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + c.f + "-" + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })))))
    .catch(() => null);
  return chRaw;
}
async function decodeChoruses(raw) {
  if (chReady) return true; raw = raw || await prefetchChoruses(); if (!raw) return false;
  try { await Promise.all(CH.map(async (c, i) => { const dec = b => new Promise((ok, no) => ctx.decodeAudioData(b.slice(0), ok, no)); const [bk, vo] = await Promise.all(raw[i].map(dec)); CAUD[c.id] = { backing: bk, vocal: vo }; })); chReady = true; }
  catch (e) { chReady = false; }
  finaleBtn(); return chReady;
}
function chorusLyric(k) { const L = $("lyric"); L.textContent = ""; L.classList.remove("pre", "open"); if (k < 0) return; const [li, dw] = ch.d[k], line = ch.lines[li], cutAt = line.length - dw.length;
  line.slice(0, cutAt).trim().split(" ").forEach(w => { const s = document.createElement("span"); s.className = "w on"; s.textContent = w; L.appendChild(s); L.appendChild(document.createTextNode(" ")); });
  const b = document.createElement("span"); b.className = "box"; b.dataset.w = dw; b.textContent = dw; L.appendChild(b); fitWords(L); }
function chorusLights(k) { $("lights").innerHTML = ch.d.map((_, i) => '<i class="' + (ch.res[i] || (i === k ? "now" : "")) + '"></i>').join(""); $("roundno").textContent = Math.max(1, k + 1) + "/" + ch.d.length; }
async function startChorus(c, opt = {}) {
  if (!micInput?.stream.active) {
    const run = runId;
    state = "startingMic";
    if (!(await startMic()) || run !== runId) return;
  }
  // opt.drops < 4: you take the first drops, then the singer comes back and finishes the song (a call-and-response)
  const n = Math.min(opt.drops || c.d.length, c.d.length), d = c.d.slice(0, n).map(x => x.slice());
  if (n < c.d.length && d[n - 1][3] === null) d[n - 1][3] = c.d[n][2] - 0.1;
  clearTimers(); ch = Object.assign({}, c, { res: [], k: -1, d, inSet: !!opt.inSet }); state = "chorus"; const A = CAUD[c.id]; SIH.track("finale", "start-" + c.id + "-" + n);
  phrase = { t: c.t, g: c.g, w: null, user: 1, notes: [[0, 1]] }; // so shared helpers stay quiet
  show("s-play"); setStage(""); setG(c.g, "Finale");
  $("pcover").innerHTML = coverSvg(c.g); $("pcover").style.background = GENRES[c.g].c; $("ptitle").textContent = c.t; $("psub").textContent = ch.inSet ? venueOf().n + " · Headliner" : "Finale";
  ["gpath", "ypath", "tpath"].forEach(i => setPath(i, "")); $("homedot").style.visibility = "hidden"; $("band").hidden = true;
  $("cue").hidden = false; $("verdict").hidden = true; $("pnow").hidden = false; $("pafter").hidden = true; $("btnSkip").hidden = true; $("stamp").className = "stamp";
  $("tallytxt").textContent = "Finale"; $("pstatus").textContent = "Don't sing yet"; $("syll").textContent = ["", "One turn", "Two turns", "Three turns", "Four turns"][d.length] + ". The band never stops."; chorusLyric(0); chorusLights(0);
  const t0 = ctx.currentTime + 0.25; ch.t0 = t0; const cT = c.bpm ? 60 / c.bpm : (A.T || (A.T = tempoOf(A.backing, 0).T));
  const bus = ctx.createGain(); bus.connect(master); ch.bus = bus;
  const bk = ctx.createBufferSource(); bk.buffer = A.backing; bk.connect(bus); bk.start(t0);
  const vg = ctx.createGain(); vg.connect(bus); const vo = ctx.createBufferSource(); vo.buffer = A.vocal; vo.connect(vg); vo.start(t0); ch.vg = vg; ch.srcs = [bk, vo];
  vg.gain.setValueAtTime(1, t0);
  ch.d.forEach(([li, dw, cut, resume], k) => {
    vg.gain.setValueAtTime(1, t0 + cut - 0.05); vg.gain.linearRampToValueAtTime(0, t0 + cut + 0.03); // the singer hands off: steps back with a breath and an echo, the band plays on
    breath(t0 + cut + 0.02); handoffEcho(A.vocal, cut, t0 + cut);
    if (resume !== null) { vg.gain.setValueAtTime(0, t0 + resume - 0.03); vg.gain.linearRampToValueAtTime(1, t0 + resume); }
    atAudio(t0 + cut, () => chorusDrop(k));
    [3, 2, 1].forEach(n => { if (cut - n * cT > 0.3) atAudio(t0 + cut - n * cT, () => { if (state !== "chorus" || ch.k >= k) return; const el = $("pstatus"); el.classList.add("cdn"); $("s-play").classList.add("count"); el.innerHTML = '<span class="cd" aria-label="' + n + '">' + "<i></i>".repeat(n) + "</span>"; }); });
  });
  atAudio(t0 + c.dur + 0.2, chorusEnd);
}
function chorusDrop(k) {
  if (state === "chorusListen") chorusJudge(true);
  const [li, dw, cut, resume, tg] = ch.d[k], last = dw.includes(" "); ch.k = k; // last: the whole last line is yours
  chorusLyric(k); chorusLights(k); setStage("turn");
  $("tallytxt").textContent = "Your turn · mic on"; $("syll").textContent = last ? "The last line is all yours." : "Sing it or hum it."; showSingCue();
  ch.bus.gain.setTargetAtTime(0.65, ctx.currentTime, 0.05); // the band a little lower while you sing
  seg = new E.Segmenter(); seg.noiseFloor = noiseFloor; state = "chorusListen"; listenT0 = total / ctx.sampleRate;
  ch.target = (last ? tg.slice(-1) : tg).map(x => x[0] * 100 + x[1]); ch.waitAll = last;
  const next = ch.d[k + 1], endT = Math.min(tg[tg.length - 1][3] + 0.9, next ? next[2] - 0.25 : ch.dur, resume !== null ? resume : 1e9);
  ch.judged = false; atAudio(ch.t0 + endT, () => chorusJudge(true));
  // keep your take for "Your chorus": from the hand-off to the end of your turn (late: how late this timer fired against the audio clock)
  const tk = (ch.takes = ch.takes || [])[k] = { idx0: total, late: Math.max(0, Math.min(0.2, ctx.currentTime - (ch.t0 + cut))) };
  ch.activeTake = tk;
  atAudio(ch.t0 + endT, () => {
    if (total > tk.idx0) tk.buf = grabVoice(tk.idx0, (total - tk.idx0) / ctx.sampleRate);
    ch.activeTake = null;
    if (k === ch.d.length - 1) stopMic();
  });
}
function onChorusFrame() {
  if (ch.judged || ch.waitAll) return; const live = seg.live(), cand = seg.notes.concat(live ? [live] : []);
  if (cand.length) { const j = E.judge(cand, ch.target, chTol()); if (j.ok && (!live || live.frames >= 7)) chorusJudge(false); }
}
function chorusJudge(timeUp) {
  if (!ch || ch.judged) return; ch.judged = true; state = "chorus";
  const cand = seg.notes.concat(seg.live() ? [seg.live()] : []), j = cand.length ? E.judge(cand, ch.target, chTol()) : { ok: false };
  const kind = j.ok ? (j.gold ? "g" : "s") : "m"; ch.res[ch.k] = kind; if (j.per && cand.length >= ch.target.length) recordEar(j, cand.slice(-ch.target.length), ch.target);
  logRows.push([ch.id + "." + (ch.k + 1), { g: "gold", s: "landed", m: "miss" }[kind], "sang " + cand.slice(-ch.target.length).map(x => E.nameOf(x.cents / 100)).join(" "), "need " + ch.target.map(c => E.nameOf(c / 100)).join(" "), "off " + (j.per ? j.per.map(p => Math.round(p.off)).join(",") : "-")].join(" | "));
  if (DEBUG) dbg(logRows[logRows.length - 1]);
  ch.bus.gain.setTargetAtTime(1, ctx.currentTime, 0.08); chorusLights(ch.k); fillBoxes(j.ok);
  $("tallytxt").textContent = j.ok ? (j.gold ? "Gold" : "Home") : "Missed it"; $("pstatus").classList.remove("cdn"); $("pstatus").textContent = j.ok ? (j.gold ? "Gold" : "Home") : "Keep going";
  $("syll").textContent = j.ok ? (ch.k === ch.d.length - 1 ? (ch.d[ch.k][1].includes(" ") ? "You finished the song." : "Now the singer brings it home with you.") : "The singer takes it back. Get ready.") : "Shake it off. The next one is coming.";
  if (j.ok) { setStage("hit"); crash(ctx.currentTime + 0.02, master, 0.08); const nh = ch.res.filter(landed).length; if (!room(nh >= 3 ? "whistle" : "cheer", ctx.currentTime + 0.05, roomVol(nh + 1), { max: 1.8 })) crowd(ctx.currentTime + 0.05, 1.6, (0.03 + 0.01 * nh) * crowdK()); if (navigator.vibrate) try { navigator.vibrate([18, 40, 120]); } catch (e) {} const fg = addFans(fansFor(j.gold, nh, false)); requestAnimationFrame(() => shatter([...$("lyric").querySelectorAll(".box")].pop(), true)); fanPop(fg); }
  else setStage("miss");
  later(() => { if (state === "chorus" && ch.k < ch.d.length - 1) { setStage(""); chorusLyric(ch.k + 1); fillBoxes(false); lightWord(-1); $("tallytxt").textContent = "Finale"; $("pstatus").textContent = "Don't sing yet"; } }, 1300);
}
function chorusEnd() {
  if (!ch) return; if (state === "chorusListen") chorusJudge(true);
  stopMic();
  const r = ch.res, n = ch.d.length, home = r.filter(x => x !== "m").length; chorusDone = true; state = "done";
  if (ch.inSet) return chorusInSetEnd(r, n, home);
  SIH.track("finale", "done-" + home + "of" + n); res = r.slice();
  $("sumLbl").textContent = "Finale · " + ch.t; $("sumScore").textContent = home + " of " + n;
  $("sumDetails").open = false;
  $("sumDetails").hidden = true;
  $("sumSkipped").hidden = true;
  $("finaleSummary").hidden = false;
  $("finaleSummary").textContent = home === n ? "A whole chorus, every turn. That was a real performance." : home >= 2 ? "You traded lines with the singer and kept up." : "Choruses are harder. Your ear gets there with a few more nights.";
  $("biglights").className = "biglights"; $("biglights").removeAttribute("role"); $("biglights").removeAttribute("aria-label"); $("biglights").innerHTML = r.map(x => '<i class="' + x + '" style="background:' + (x === "m" ? "transparent" : "var(--on)") + ';color:' + (x === "m" ? "var(--on)" : "var(--g)") + '">' + { g: "GOLD", s: "HOME", m: "MISS" }[x] + "</i>").join("");
  $("best").hidden = true; $("btnFinale").hidden = true; $("ear").hidden = true; $("sumRetry").hidden = true; show("s-sum");
  $("s-sum").scrollTop = 0;
  $("sumH").focus({ preventScroll: true });
}
function finaleFor() { return CH.find(c => SONGQ && (slug(c.f.replace(/^\d+-/, "")) === SONGQ || slug(c.t) === SONGQ)) || CH[setNo % CH.length]; }
function finaleBtn() { const b = $("btnFinale"); if (b) b.hidden = true; } // choruses are now the Headliner of a set; ?song=lights-up still opens one alone
function chorusInSetEnd(r, n, home) { // the Headliner chorus counts as one line of the set
  rememberSet(nextPlayableSet());
  const gold = r.filter(x => x === "g").length, kind = home === n && gold * 2 >= n ? "g" : home * 2 > n ? "s" : "m";
  res[setI] = kind; if (kind !== "m") { streak++; if (firstEver) { firstEver = false; SIH.ls("sih-landed", "1"); } } else streak = 0;
  ch.word = ch.d[n - 1][1].split(" ").pop(); lights(false);
  SIH.track("result", { g: "gold", s: "landed", m: "miss" }[kind] + "-chorus");
  const encore = kind === "g" || perfectSet();
  if (encore) { encoreCount++; SIH.ls("sih-encores", encoreCount); SIH.track("encore", "shown");
    const t = ctx.currentTime + 0.05, m = ch.d[n - 1][4].slice(-1)[0][0]; crowdSings(m, t, 3); crash(t, master, 0.12); if (!room("roar", t, roomVol(6))) crowd(t, 3, 0.06);
    setStage("hit"); $("s-play").classList.add("hot"); $("tallytxt").textContent = "Encore"; $("syll").textContent = kind === "g" ? "Every turn landed. The room wants more." : "Five for five. The room sings it back.";
    $("stamp").className = "stamp on low"; return later(afterChorus, 3400); }
  later(afterChorus, 700);
}
function afterChorus() { const c = ch; if (c && c.takes && c.takes.some((tk, k) => tk && tk.buf && c.res[k] !== "m")) return yourChorus(summary); summary(); }
// ---------- "Your chorus": the whole song once more, and every line you landed is sung by you ----------
let replayed = false, rp = null;
function yourChorus(done) {
  const c = ch, A = CAUD[c.id]; clearTimers(); grooveStop(); state = "replay"; replayed = true; SIH.track("replay", "chorus-" + c.id);
  const lat = Math.max(0, Math.min(0.25, (ctx.baseLatency || 0) + (ctx.outputLatency || 0))); // your take reached the mic this much after the band left the speaker
  setStage(""); $("stamp").className = "stamp"; $("cue").hidden = false; $("verdict").hidden = true; $("pafter").hidden = true; $("pnow").hidden = false;
  $("psub").textContent = "Your chorus"; $("pstatus").textContent = "Listen back"; $("syll").textContent = ""; chorusLyric(-1); $("lights").innerHTML = ""; $("roundno").textContent = "";
  titleCard("Listen back", "Your chorus", 1800); if (!room("cheer", ctx.currentTime + 0.1, 0.25 * (0.7 + 0.3 * crowdK()), { max: 2 })) crowd(ctx.currentTime + 0.1, 2, 0.04 * crowdK());
  const t0 = ctx.currentTime + 2.0, bus = ctx.createGain(); bus.connect(master);
  const bk = ctx.createBufferSource(); bk.buffer = A.backing; bk.connect(bus); bk.start(t0);
  const vg = ctx.createGain(); vg.connect(bus); const vo = ctx.createBufferSource(); vo.buffer = A.vocal; vo.connect(vg); vo.start(t0); vg.gain.setValueAtTime(1, t0);
  rp = { srcs: [bk, vo], bus, done, tEnd: t0 + c.dur + 0.3 }; chorusRecStart(c, t0, lat);
  later(() => { chorusLyric(0); fillBoxes(false); }, 2000);
  c.d.forEach(([li, dw, cut, resume], k) => { const tk = c.takes[k], mine = !!(tk && tk.buf && c.res[k] !== "m");
    if (mine) { vg.gain.setValueAtTime(1, t0 + cut - 0.05); vg.gain.linearRampToValueAtTime(0, t0 + cut + 0.03);
      if (resume !== null) { vg.gain.setValueAtTime(0, t0 + resume - 0.03); vg.gain.linearRampToValueAtTime(1, t0 + resume); }
      playVoice(tk.buf, t0 + cut + tk.late - lat, 0.95); } // a line you missed is sung by the singer
    atAudio(t0 + cut, () => { chorusLyric(k); fillBoxes(true); setStage(mine ? "hit" : ""); $("pstatus").textContent = mine ? "That's you" : "The singer"; if (mine && !room("cheer", ctx.currentTime + 0.3, 0.22 * (0.7 + 0.3 * crowdK()), { max: 1.6 })) crowd(ctx.currentTime + 0.3, 1.6, 0.035 * crowdK()); });
    if (c.d[k + 1]) atAudio(t0 + c.d[k + 1][2] - 1.6, () => { setStage(""); chorusLyric(k + 1); fillBoxes(false); $("pstatus").textContent = "Listen back"; });
    else if (resume !== null) { const full = CH.find(x => x.id === c.id), rest = full.lines.slice(li + 1); // the singer finishes the song: show the lines they sing
      atAudio(t0 + resume - 0.2, () => { setStage(""); $("pstatus").textContent = "The singer"; const L = $("lyric"); L.innerHTML = rest.map(x => '<span class="w on">' + x + "</span>").join("<br>"); }); } });
  atAudio(t0 + c.dur - 0.4, () => crash(ctx.currentTime + 0.05, master, 0.1));
  atAudio(t0 + c.dur + 0.3, endReplay);
  later(() => { if (state === "replay") { $("btnSkip").textContent = "Skip"; $("btnSkip").hidden = false; } }, 3000);
}
function endReplay() { if (state !== "replay" || !rp) return; const r = rp; rp = null; state = "done"; clearTimers(); chorusRecStop(ctx.currentTime >= r.tEnd - 0.6); // a skipped replay leaves no half video
  const t = ctx.currentTime; r.bus.gain.setValueAtTime(r.bus.gain.value, t); r.bus.gain.linearRampToValueAtTime(0, t + 0.3); r.srcs.forEach(x => { try { x.stop(t + 0.35); } catch (e) {} });
  $("btnSkip").hidden = true; $("btnSkip").textContent = "Skip this line"; r.done(); }
// ---------- "Your chorus" as a video (9:16, about 22 s): recorded while it plays back, so it is ready the moment the set ends ----------
// The frame is the game's own look: the song's color, the line, the word thin until it is sung. Your word thickens with your own voice.
let chClip = null, chRec = null;
function envOf(buf) { const d = buf.getChannelData(0), hop = Math.floor(buf.sampleRate / 30), out = []; let pk = 1e-4; // loudness of a take, 30 times a second, 0..1
  for (let i = 0; i + hop <= d.length; i += hop) { let e = 0; for (let k = i; k < i + hop; k++) e += d[k] * d[k]; const r = Math.sqrt(e / hop); out.push(r); pk = Math.max(pk, r); } return out.map(r => r / pk); }
function chorusRecStart(c, t0, lat) { chorusRecStop(false); chClip = null; if (!clipSupported()) return;
  try {
    const W = 720, H = 1280, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), K = colOf(c.g, "Finale"), col = K.c, on = K.on;
    const css = getComputedStyle(document.documentElement), font = getComputedStyle($("lyric")).fontFamily || "sans-serif", mono = (css.getPropertyValue("--mono") || "").trim() || "monospace";
    const rg = ctx.createDynamicsCompressor(), rv = ctx.createGain(), dest = ctx.createMediaStreamDestination(); rg.threshold.value = -14; rg.ratio.value = 4; rv.gain.value = 0.7; master.connect(rg); revSend.connect(rg); rg.connect(rv); rv.connect(dest);
    const type = shareRecorderType();
    const rec = new MediaRecorder(new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]), type ? { mimeType: type, videoBitsPerSecond: 3e6 } : {}), parts = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    const R = chRec = { rec, parts, rg, type, t: c.t }, vi = mode === "tour" ? spot().vi : 0, who = bandName() || "My chorus", where = c.t + (mode === "tour" ? " · Live at the " + venueOf().n : "");
    const L = c.d.map(([li, dw, cut], k) => { const line = c.lines[li], tk = c.takes && c.takes[k], mine = !!(tk && tk.buf && c.res[k] !== "m");
      return { pre: line.slice(0, line.length - dw.length).trim(), dw, mine, at: cut + (mine ? tk.late - lat : 0), show: k ? cut - 1.6 : -9, env: mine ? envOf(tk.buf) : null }; });
    const last = c.d[c.d.length - 1], full = CH.find(x => x.id === c.id) || c, rest = last[3] !== null ? full.lines.slice(last[0] + 1) : [], restAt = last[3] !== null ? last[3] - 0.2 : 1e9;
    const dots = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // the room's lights, the same count as on the Headliner
    for (let i = 0, n = [9, 16, 26, 42, 64][vi] || 16; i < n; i++) { const y = 1 - Math.pow(rnd(), 1.3); dots.push({ x: 20 + rnd() * (W - 40), y: H - 150 - y * 300, r: 2.5 + 5.5 * (1 - y) * (0.6 + 0.4 * rnd()), a: 0.28 + 0.62 * (1 - y), ph: rnd() * 6.28, sp: 1.6 + rnd() * 1.4 }); }
    const wrap = (text, size, wgt, maxW) => { g.font = wgt + " " + size + "px " + font; const out = []; let line = ""; text.split(" ").forEach(w => { const tt = line ? line + " " + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }); if (line) out.push(line); return out; };
    const frame = () => { if (chRec !== R) return; const tt = ctx.currentTime - t0; let k = 0; L.forEach((x, i) => { if (tt >= x.show) k = i; }); const x = L[k], sung = tt >= x.at, since = tt - x.at, tail = tt >= restAt;
      g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, 0, W, H);
      if (!tail && x.mine && sung && since < 0.14) { g.fillStyle = on; g.globalAlpha = 1 - since / 0.14; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } // your word lands: one flash
      g.fillStyle = on; g.textBaseline = "alphabetic"; g.textAlign = "left";
      g.font = "900 44px " + font; g.fillText(who.toUpperCase().slice(0, 22), 56, 112); g.font = "500 24px " + mono; g.globalAlpha = 0.85; g.fillText(where.toUpperCase(), 56, 152); g.globalAlpha = 1;
      const hop = !tail && x.mine && sung ? Math.max(0, 1 - since / 1.4) : 0; // the lights jump when it is you
      dots.forEach(d => { g.globalAlpha = d.a; g.beginPath(); g.arc(d.x + Math.sin(tt * d.sp + d.ph) * 5, d.y - hop * 16 * Math.abs(Math.sin(tt * 9 + d.ph)), d.r * (1 + 0.3 * hop), 0, 7); g.fill(); }); g.globalAlpha = 1;
      if (tail) { rest.forEach((l, i) => wrap(l.toUpperCase(), 84, 900, W - 112).forEach((ln, j) => { g.font = "900 84px " + font; g.fillText(ln, 56, 330 + (i * 2 + j) * 96); })); g.font = "500 28px " + mono; g.fillText("THE SINGER BRINGS IT HOME", 56, 330 + rest.length * 2 * 96 + 40); }
      else { const pre = x.pre ? wrap(x.pre.toUpperCase(), 84, 900, W - 112) : []; pre.forEach((ln, i) => { g.font = "900 84px " + font; g.fillText(ln, 56, 330 + i * 92); });
        let wgt = 200; if (sung) { if (x.mine) { let m = 0; const n = Math.min(x.env.length, Math.floor(since * 30) + 1); for (let i = 0; i < n; i++) m = Math.max(m, x.env[i]); wgt = Math.round(200 + 800 * Math.min(1, m * 1.15)); } else wgt = 900; }
        const word = x.dw.toUpperCase(), multi = word.includes(" "); let size = 150, lines = [word];
        if (multi) { g.font = "1000 100px " + font; size = Math.min(150, Math.floor(100 * (W - 112) / Math.max(1, ...word.split(" ").map(w => g.measureText(w).width)))); lines = wrap(word, size, 1000, W - 112); } else { g.font = "1000 100px " + font; size = Math.max(140, Math.min(430, Math.floor(100 * (W - 112) / Math.max(1, g.measureText(word).width)))); }
        let y = 330 + pre.length * 92 + size * 0.78; g.globalAlpha = sung && !x.mine ? 0.6 : 1; lines.forEach((ln, i) => { g.font = wgt + " " + size + "px " + font; g.fillText(ln, 56, y + i * size * 0.86); }); g.globalAlpha = 1;
        if (sung) { g.font = "500 28px " + mono; g.fillText(x.mine ? "THAT'S ME" : "THE SINGER", 56, y + (lines.length - 1) * size * 0.86 + 58); } }
      g.font = "900 30px " + font; g.fillText("SING IT HOME", 56, H - 110); g.font = "400 26px " + font; g.globalAlpha = 0.85; g.fillText("The singer stops. Can you finish the line?", 56, H - 70); g.globalAlpha = 1;
      requestAnimationFrame(frame); };
    setTimeout(() => { if (chRec !== R) return; try { rec.start(); frame(); } catch (e) { chorusRecStop(false); } }, Math.max(0, (t0 - 0.25 - ctx.currentTime) * 1000));
  } catch (e) { chRec = null; } }
function chorusRecStop(keep) { const R = chRec; chRec = null; if (!R) return; const fin = () => { try { master.disconnect(R.rg); revSend.disconnect(R.rg); } catch (e) {} };
  if (R.rec.state === "inactive") return fin();
  R.rec.onstop = () => { fin(); if (!keep || !R.parts.length) return; const mt = (R.type || "video/webm").split(";")[0], blob = new Blob(R.parts, { type: mt });
    chClip = { blob, file: new File([blob], "sing-it-home-chorus-" + slug(R.t) + (mt.includes("mp4") ? ".mp4" : ".webm"), { type: mt }) }; window.__chclip = blob; SIH.track("clip", "chorus-made");
    const b = $("btnClip"); if (!$("s-sum").hidden) { b.hidden = false; b.textContent = "Chorus video"; } };
  try { R.rec.stop(); } catch (e) { fin(); } }
async function shareChorus() { if (!chClip) return; SIH.track("clip", "chorus-tap"); const file = chClip.file, text = "The singer stops. I sing it home. Can you?", url = SIH.home() + "?src=chorus";
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text, url }); SIH.track("clip", "chorus-shared"); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(chClip.blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); SIH.track("clip", "chorus-saved"); SIH.toast("Video saved. Post it and tag a friend."); }
$("btnClip").onclick = () => chClip ? shareChorus() : makeClip();
$("btnFinale").onclick = () => { $("btnFinale").hidden = true; startChorus(finaleFor()); };
// ---------- tour pass (fake door): the paywall right after the Garage, A/B on price, no real payment yet ----------
const PLANS = {
  a: [{ id: "yearly", n: "Yearly", p: "$19.99", per: "a year", s: "7 days free, then $19.99 a year ($1.67 a month). We remind you 2 days before it ends.", cta: "Start 7 days free" },
      { id: "lifetime", n: "Forever", p: "$29.99", per: "once", s: "Pay once, keep forever. No subscription.", cta: "Pay $29.99 once" },
      { id: "monthly", n: "Monthly", p: "$4.99", per: "a month", s: "Cancel any time.", cta: "Start for $4.99 a month" }],
  b: [{ id: "yearly", n: "Yearly", p: "$14.99", per: "a year", s: "7 days free, then $14.99 a year ($1.25 a month). We remind you 2 days before it ends.", cta: "Start 7 days free" },
      { id: "lifetime", n: "Forever", p: "$24.99", per: "once", s: "Pay once, keep forever. No subscription.", cta: "Pay $24.99 once" }]
};
let payFrom = "", payPlan = "yearly", payBack = "s-sum";
function openPay(from) {
  grooveStop(); clearTimers(); payFrom = from; payBack = ["s-sum", "s-land", "s-daily"].find(id => !$(id).hidden) || "s-land";
  const ab = SIH.ab, plans = PLANS[ab]; payPlan = "yearly";
  $("payPlans").innerHTML = plans.map(pl => '<button class="plan" data-p="' + pl.id + '" role="radio"><span class="pn">' + pl.n + '</span><span class="pp">' + pl.p + ' <small>' + pl.per + '</small></span><span class="ps">' + pl.s + "</span></button>").join("");
  $("payPlans").querySelectorAll(".plan").forEach(b => b.onclick = () => { payPlan = b.dataset.p; SIH.track("pay", "plan-" + ab + "-" + payPlan); payPick(); });
  $("payVenues").className = "venues row"; $("payVenues").innerHTML = "<li><b>" + TOUR.slice(1).map(v => v.n).join(" → ") + "</b></li>"; // one line, so the pass fits one screen
  const mine = !!(ctx && best && best.voice && P[best.id].audio && AUD[P[best.id].audio.id]); $("btnPayHear").hidden = !mine; $("btnPayHear").textContent = "Hear yourself in the Arena ▸"; if (mine) prefetchRoom("l"); // your own best line of tonight, in the biggest room
  $("payDoor").hidden = true; payPick(); setG("pop", "Finale"); show("s-pay"); $("s-pay").scrollTop = 0;
  SIH.track("pay", "view-" + ab, { from }); SIH.track("funnel", "paywall-view");
}
function payPick() { const pl = PLANS[SIH.ab].find(x => x.id === payPlan) || PLANS[SIH.ab][0];
  $("payPlans").querySelectorAll(".plan").forEach(b => { const on = b.dataset.p === pl.id; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  $("btnPayGo").textContent = pl.cta; }
// the tour pass sells with your own voice: your best line of tonight, played the way the Arena would answer it (long room, four echoes, the big crowd)
let payHearT = 0;
function hearArena() { if (!best || !best.voice || Date.now() < payHearT) return; payHearT = Date.now() + 7000; clearTimers(); grooveStop(); SIH.track("pay", "hear-arena-" + SIH.ab);
  Promise.race([loadRoom("l"), new Promise(r => setTimeout(r, 1500))]).then(() => { if ($("s-pay").hidden) return; hallForce = 4; setHall(); try { playBestAudio(); } finally { hallForce = -1; } $("btnPayHear").textContent = "That's you in the Arena ▸"; }); }
$("btnPayHear").onclick = hearArena;
function closePay(how) { setHall(); SIH.track("pay", how + "-" + SIH.ab); if (payBack === "s-sum") setG(best ? P[best.id].g : "pop", best ? P[best.id].t : null); else setG("pop"); payBack === "s-land" ? landing() : show(payBack); }
$("btnPayX").onclick = () => closePay("close"); $("lnkPayLater").onclick = () => closePay("later");
$("btnPayGo").onclick = () => { SIH.track("pay", "tap-" + SIH.ab + "-" + payPlan, { plan: payPlan, from: payFrom }); SIH.track("funnel", "plan-tap"); $("payDoor").hidden = false; };
$("btnDoorOk").onclick = () => closePay("door-ok");

// ---------- Daily Drop: one line a day, the same for everyone, three tries, free forever ----------
// 1.12: every stop in every song, new ones first: a month without a repeat, and the Garage's own lines come late
const DAY0 = new Date(2026, 10, 29), DAILY_POOL = ["h11", "l7", "h14", "l4", "h13", "l11", "h10", "q1", "l9", "h1", "l12", "h16", "l5", "h12", "l10", "h6", "l8", "h15", "l2", "h9", "l6", "h3", "l3", "h2", "l1", "h5", "h8", "h7", "h4"];
function dailyAt(n) { const L = DAILY_POOL.length; return DAILY_POOL[((n - 1) % L + L) % L]; }
function dayNo() { const n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - DAY0) / 864e5) + 1; }
function dailyId() { return dailyAt(dayNo()); }
function practiceLines() {
  try {
    const saved = JSON.parse(SIH.ls("sih-practice-lines") || "[]");
    return Array.isArray(saved) ? saved.filter(x => x && Number.isInteger(x.day) && P[x.id]?.audio) : [];
  } catch (e) { return []; }
}
function yesterdayLine() { const day = dayNo() - 1; return practiceLines().reverse().find(x => x.day === day); }
function rememberPracticeResult(landed, almost) {
  if (!landed && (!almost || mode === "practice")) return;
  const id = curId(), day = dayNo(), saved = practiceLines();
  if (landed && !saved.some(x => x.id === id)) return;
  const recent = saved.filter(x => x.day >= day - 1 && x.day <= day && (x.id !== id || (!landed && x.day !== day)));
  if (!landed) recent.push({ day, id });
  SIH.ls("sih-practice-lines", JSON.stringify(recent));
}
function dailyState() { let d = null; try { d = JSON.parse(SIH.ls("sih-daily") || "null"); } catch (e) {} return d && d.day === dayNo() ? d : { day: dayNo(), tries: [], done: false }; }
function saveDaily(d) { SIH.ls("sih-daily", JSON.stringify(d)); }
const SQ = { g: "🟨", s: "🟩", m: "⬛" };
function dailyRun(mark) { // days in a row you played the Daily Drop (playing counts, not winning). No prize, just the number.
  let r = null; try { r = JSON.parse(SIH.ls("sih-drun") || "null"); } catch (e) {} r = r && r.n ? r : { last: 0, n: 0 }; const day = dayNo();
  if (mark && r.last !== day) { r = { last: day, n: r.last === day - 1 ? r.n + 1 : 1 }; SIH.ls("sih-drun", JSON.stringify(r)); if (r.n >= 2) SIH.track("daily", "run-" + Math.min(r.n, 7)); }
  return r.last === day || r.last === day - 1 ? r.n : 0; }
function landing() { setNo = resumeSet; const d = dailyState(), p = spot(); try { const t = earTrend(); $("earHome").hidden = !(t.ready && t.pct >= 8); if (t.ready && t.pct >= 8) $("earHome").textContent = "Your ear: " + t.pct + "% closer to the note"; } catch (e) {}
  const venue = TOUR[p.vi], replay = lastOfVenue() && tourLog()[venue.id] && nextPlayableSet() === setNo;
  $("playTxt").textContent = setNo > 0 || SIH.ls("sih-landed") ? (replay ? "Replay · " : "Continue · ") + venue.n + (venue.sets.length > 1 ? " " + (p.si + 1) : "") : "Play";
  $("btnDaily").textContent = d.done ? "Today's Drop #" + d.day + " · " + d.tries.map(k => SQ[k]).join("") : "Today's Drop #" + d.day; setG("pop"); show("s-land"); homeView(); }
async function loadOne(id) { const h = AH.find(x => x.id === id); if (!h || AUD[id]) return !!AUD[id];
  try { const dec = b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no));
    const [bk, vo] = await Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + h.f + "-" + k + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(dec)));
    setAud(h.f, { backing: bk, vocal: vo, track: pitchTrack(vo) }); return true; } catch (e) { return false; } }
function startDaily() {
  const d = dailyState(); if (d.done) return showDaily();
  SIH.track("daily", "open", { day: d.day });
  return startSingleLine("daily", dailyId(), d.day);
}
function startPractice() {
  const line = yesterdayLine();
  if (line) return startSingleLine("practice", line.id, dayNo());
  landing();
}
async function startSingleLine(which, id, day) {
  const run = ++runId, ids = [].concat(id);
  if (!(await startMic()) || run !== runId) return;
  if (!tonic) { tonic = 55; provisional = true; }
  show("s-play"); setStage(""); setG("pop"); $("cue").hidden = false; $("verdict").hidden = true; $("lyric").textContent = ""; $("pafter").hidden = true; $("pnow").hidden = false;
  $("syll").textContent = "Sound on. Loading the song…"; $("tallytxt").textContent = which === "daily" ? "Daily Drop #" + day : which === "mic" ? "Open Mic" : which === "check" ? "Ear check" : "Yesterday's line"; $("lights").innerHTML = ""; $("roundno").textContent = "";
  measureRoom(async () => {
    const ok = (await Promise.all(ids.map(loadOne))).every(Boolean); if (run !== runId) return; state = "ready";
    if (!ok) { $("syll").textContent = "Couldn't load the song. Check your connection and try again."; return later(landing, 2500); }
    mode = which; setVenue(which === "mic" ? "garage" : ""); if (which !== "practice") nightsMark();
    tonightFans = 0; setList = ids; setI = 0; res = []; shapes = []; streak = 0; missRow = 0; best = null; checkOffs = []; loadRoom(); setHall(); glow(false);
    SIH.track(which, "start", { day, phrase: ids.join(",") }); startRound(false);
  }, 500);
}
function dailyAfter(kind, heard) { // called after every try in daily mode
  const d = dailyState(); if (d.done) return; if (heard) d.tries.push(kind === "c" ? "m" : kind);
  const won = kind === "g" || kind === "s", over = won || d.tries.length >= 3; d.done = over; saveDaily(d);
  if (over) { dailyRun(true); if (won) { const dp = P[dailyId()]; wallAdd({ t: dp.t, w: posterWord(dp), v: "Daily #" + d.day, c: colOf(dp.g, dp.t).c, g: kind === "g" ? 1 : 0 }); } SIH.track("daily", won ? "got" : "miss", { day: d.day, tries: d.tries.length, gold: kind === "g" });
    $("btnNext").textContent = "See today's result"; $("btnNext").dataset.mode = "daily"; $("btnMoveOn").hidden = true; $("btnAgain").hidden = true; return; }
  const left = 3 - d.tries.length; if (heard) $("vp").textContent += " " + left + (left === 1 ? " try" : " tries") + " left today.";
  $("btnMoveOn").textContent = d.tries.length ? "Stop for today" : "Back home";
  $("btnMoveOn").hidden = false;
}
function fitDailyWord() {
  const el = $("dWord");
  if ($("s-daily").hidden) return;
  el.style.fontSize = "";
  const available = el.clientWidth;
  const words = Array.from(el.children);
  const fits = () => words.every(word => word.getBoundingClientRect().width <= available);
  if (!available || fits()) return;
  let low = 1, high = Math.ceil(parseFloat(getComputedStyle(el).fontSize)) - 1;
  while (low < high) {
    const size = Math.ceil((low + high) / 2);
    el.style.fontSize = size + "px";
    if (fits()) low = size;
    else high = size - 1;
  }
  el.style.fontSize = low + "px";
}
window.addEventListener("resize", fitDailyWord);
async function showDaily() {
  grooveStop(); clearTimers(); state = "done"; const d = dailyState(), id = dailyId(), ph = P[id], last = d.tries[d.tries.length - 1], won = last === "g" || last === "s";
  if (!d.tries.length) return landing();
  if (!d.done) { d.done = true; saveDaily(d); dailyRun(true); SIH.track("daily", "miss", { day: d.day, tries: d.tries.length, gave: 1 }); }
  const run = dailyRun(false);
  setG(ph.g, ph.t); show("s-daily");
  $("dLbl").textContent = "Daily Drop #" + d.day + " · " + new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
  $("dH").textContent = won ? (last === "g" ? "Gold." : "Landed.") : "Not today.";
  const word = $("dWord");
  word.textContent = ""; word.className = "dword " + (won ? last : "m");
  ph.w.slice(-ph.user).join(" ").trim().split(/\s+/).forEach((text, i) => {
    const span = document.createElement("span"); span.textContent = text;
    if (i) word.append(" ");
    word.append(span);
  });
  fitDailyWord();
  if (document.fonts) document.fonts.ready.then(fitDailyWord);
  $("dLine").textContent = ph.t + ": “" + ph.w.join(" ") + "”";
  $("dTries").innerHTML = [0, 1, 2].map(i => '<i class="' + (d.tries[i] || "") + '"></i>').join("");
  $("dP").textContent = won ? (d.tries.length === 1 ? "First try." : "On try " + d.tries.length + " of 3.") : (d.tries.length >= 3 ? "Three tries, no luck. " : "") + "Tomorrow's line is a new one.";
  if (run >= 2) $("dP").textContent += " " + run + " days in a row.";
  $("dStat").textContent = "Counting today's players…"; d.stat = null; tmrwCard($("dTmrw"));
  const st = await SIH.rpc("daily_stats", { p_day: d.day }); dailyStat = st;
  $("dStat").textContent = !st ? "" : !st.players ? "You're the first to finish today's line." : st.players < 10 ? st.got + " of " + st.players + " players got it so far today." : Math.round(100 * st.got / st.players) + "% got it today.";
}
let dailyStat = null;
$("btnDaily").onclick = () => { if (SIH.app) return SIH.showHelp("inapp", startDaily); startDaily(); };
$("btnPractice").onclick = () => { if (SIH.app) return SIH.showHelp("inapp", startPractice); startPractice(); };
$("btnDShare").onclick = () => { const d = dailyState(), last = d.tries[d.tries.length - 1], won = last === "g" || last === "s", st = dailyStat;
  const pct = st && st.players >= 10 ? " " + Math.round(100 * st.got / st.players) + "% got it today." : "";
  const text = "Sing It Home · Daily Drop #" + d.day + "\n" + d.tries.map(k => SQ[k]).join("") + "\n" + (won ? (last === "g" ? "Gold" : "Landed") + " on try " + d.tries.length + "/3." : "Missed it today.") + (dailyRun(false) >= 2 ? " " + dailyRun(false) + " days in a row." : "") + pct;
  SIH.track("daily", "share", { day: d.day }); shareLink(SIH.home() + "?daily&src=daily", text); };
$("btnDTour").onclick = () => { mode = "tour"; SIH.track("play", "from-daily"); $("btnPlay").click(); };
$("lnkDBack").onclick = e => { e.preventDefault(); landing(); };
if (TQ.has("daily")) { const l = document.querySelector("#s-land .lead"); if (l) l.textContent = "Today's line is the same for everyone. Three tries to sing the last word home. Free, every day."; }
// ---------- 30.11: every venue its own world, the hit bursts, the word leans with your voice ----------
const REDUCED = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
function setVenue(v) { // garage | bar | club | theater | arena, or "" for the Daily Drop (the plain look)
  const ph = $("phone"); if (ph.dataset.v === v) return; ph.dataset.v = v; const d = $("vdeco"); d.textContent = ""; if (!v) return;
  const add = (cls, css) => { const e = document.createElement("i"); e.className = cls; e.style.cssText = css; d.appendChild(e); return e; };
  if (v === "garage") { add("tape", "top:9%;right:-30px;transform:rotate(12deg)"); add("tape", "top:40%;right:-44px;transform:rotate(-9deg)"); add("ht", "right:-90px;bottom:16%"); }
  if (v === "club") [["-26deg", "-8deg", "#3dff8b"], ["14deg", "30deg", "var(--g)"], ["-4deg", "12deg", "#ff0060"]].forEach(([a0, a1, c], i) => add("laser", "--a0:" + a0 + ";--a1:" + a1 + ";--lc:" + c + ";animation-delay:" + (-i * 0.4) + "s"));
  if (v === "arena") { for (let i = 0; i < 46; i++) add("ph", "left:" + (Math.random() * 100).toFixed(1) + "%;bottom:" + (30 + Math.random() * 120).toFixed(0) + "px;opacity:" + (0.35 + Math.random() * 0.65).toFixed(2) + ";--d:" + (Math.random() * 2).toFixed(2) + "s;--w:" + (1.8 + Math.random() * 1.6).toFixed(2) + "s"); add("crowd", ""); }
}
function venueKey() { return mode === "tour" ? TOUR[spot().vi].id : ""; }
// the hit: a white flash on the downbeat, the word breaks into letters that fly out with a shock ring and land back in place
function shatter(box, light) {
  if (!box || !box.offsetWidth || REDUCED()) return; const S = $("s-play"), layer = $("burst"); layer.textContent = "";
  const anim = box.style.animation; box.style.animation = "none"; const r = box.getBoundingClientRect(), sr = S.getBoundingClientRect(), cs = getComputedStyle(box), sy = parseFloat(box.style.getPropertyValue("--sy")) || 1; box.style.animation = anim;
  if (!light) { const f = document.createElement("i"); f.className = "bflash"; layer.appendChild(f); }
  const cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
  [0, 0.14].forEach((d, i) => { const g = document.createElement("b"); g.className = "bring"; g.style.left = cx + "px"; g.style.top = cy + "px"; g.style.setProperty("--d", d + "s"); g.style.setProperty("--k", light ? 9 : i ? 11 : 18); layer.appendChild(g); });
  const w = document.createElement("div"); w.className = "bletters";
  w.style.cssText = "left:" + (r.left - sr.left) + "px;top:" + (r.top - sr.top) + "px;width:" + Math.ceil(r.width + 4) + "px;font-size:" + cs.fontSize + ";font-family:" + cs.fontFamily + ";font-variation-settings:" + cs.fontVariationSettings + ";line-height:" + cs.lineHeight + ";letter-spacing:" + cs.letterSpacing + ";color:" + cs.color + ";text-shadow:" + cs.textShadow + ";transform:scaleY(" + sy + ")";
  const txt = box.textContent, n = txt.replace(/\s/g, "").length, pick = Math.floor(Math.random() * n); let k = 0;
  [...txt].forEach(ch => { if (/\s/.test(ch)) { w.appendChild(document.createTextNode(ch)); return; } const s = document.createElement("span"); s.textContent = ch;
    const a = (k / Math.max(1, n - 1) - 0.5) * 2, F = light ? 0.45 : 1; // letters on the left fly left, on the right fly right, all a little up
    s.style.setProperty("--tx", Math.round((a * 120 + (Math.random() - 0.5) * 80) * F) + "px"); s.style.setProperty("--ty", Math.round((-60 - Math.random() * 160 + Math.abs(a) * 40) * F / sy) + "px");
    s.style.setProperty("--r", Math.round((Math.random() - 0.5) * 70 * F) + "deg"); s.style.setProperty("--s", (0.8 + Math.random() * 0.5).toFixed(2));
    k++; w.appendChild(s); });
  layer.appendChild(w); const host = box.closest(".lyr"); host && host.classList.add("bhide");
  later(() => { host && host.classList.remove("bhide"); w.remove(); }, 740); later(() => { if (layer.contains(w) || !layer.querySelector(".bletters")) layer.textContent = ""; }, 1000);
}
// the word leans with your voice while you sing: sharp tips it up, flat lets it sag. You see where to go without a word of theory
let tiltNow = 0;
function leanWord(d) { const L = $("lyric"); if (!L) return; if (REDUCED()) { if (tiltNow) unlean(); return; } const want = d === null ? 0 : Math.max(-1, Math.min(1, d / 260)) * -8; tiltNow += (want - tiltNow) * (d === null ? 0.08 : 0.25);
  L.style.setProperty("--tilt", tiltNow.toFixed(2) + "deg"); L.style.setProperty("--lift", (tiltNow * 1.5).toFixed(1) + "px"); }
function unlean() { tiltNow = 0; ["lyric", "vlyr"].forEach(id => { const e = $(id); if (e) { e.style.removeProperty("--tilt"); e.style.removeProperty("--lift"); e.style.removeProperty("--mt"); } }); }

// ---------- fans: every hit brings people. The number only grows ----------
let tonightFans = 0;
function fansAll() { return +(SIH.ls("sih-fans") || 0) || 0; }
function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
function addFans(n) { n = Math.max(0, Math.round(n)); SIH.ls("sih-fans", fansAll() + n); tonightFans += n; return n; }
function fansFor(gold, st, head) { const vi = mode === "tour" ? spot().vi : 0, K = [1, 2, 4, 7, 12][vi] || 1; return (gold ? 32 : 20) * K * (1 + 0.25 * Math.min(6, Math.max(0, st - 1))) * (head ? 2 : 1) * (mode === "daily" ? 3 : 1); }
// just the new fans; the total lives on home and in the result
function fanPop(n, extra) { const el = $("fanpop"); if (!el || !n) return; el.innerHTML = "+" + fmt(n) + " fans" + (extra ? "<small>" + extra + "</small>" : ""); el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }

// ---------- rare surprises: now and then a hit turns into a moment you didn't see coming ----------
const RARE = [
  { k: "surf", t: "Crowd surf!", s: "They carried you to the back of the room and back." },
  { k: "mic", t: "Golden mic", s: "The sound guy kept this take. It's yours." },
  { k: "lighters", t: "Lighters up", s: "The whole room held a light up for that one." },
  { k: "name", t: "They know your name", s: "The front row is shouting it." }];
let rareThisSet = false, pendingRare = null;
function rollRare(info) { if (mode !== "tour" || rareThisSet) return null;
  const ever = +(SIH.ls("sih-rares") || 0), p = spot(); if (p.vi === 0 && p.si === 0 && setI < 3) return null; // never in the first minutes: the first set teaches the game
  const force = !ever && setNo >= 1 && isHeadliner(); if (!force && Math.random() > 1 / 11) return null;
  const pool = RARE.filter(r => r.k !== "name" || bandName()); return pool[Math.floor(Math.random() * pool.length)]; }
function showRare(rr, t, id, g) { rareThisSet = true; id = id || curId(); SIH.ls("sih-rares", (+(SIH.ls("sih-rares") || 0) || 0) + 1); SIH.track("rare", rr.k);
  const bonus = addFans(fansFor(true, 3, true) * 2), title = P[id] ? P[id].t : "Tonight";
  const poster = wallAdd({ t: rr.t, w: posterWord(P[id]), v: venueOf().n, c: colOf(g || phrase.g, title).c, r: 1 });
  atAudio(t + 0.9, () => { const R = $("rare"); $("rareT").textContent = rr.t; $("rareS").textContent = rr.k === "name" ? "The front row is shouting “" + bandName() + "”." : rr.s;
    $("rareL").textContent = "Rare poster · " + poster.v + " · +" + fmt(bonus) + " fans";
    R.classList.add("on");
    revealRarePoster(poster); if (!room("roar", ctx.currentTime + 0.05, 0.75, { max: 2.6 })) crowd(ctx.currentTime + 0.05, 2.4, 0.08); if (navigator.vibrate) try { navigator.vibrate([30, 60, 30, 60, 200]); } catch (e) {}
    later(() => R.classList.remove("on"), 2300); });
  return 2400; }
function revealRarePoster(poster) {
  const cv = document.createElement("canvas");
  cv.width = 360; cv.height = 640;
  cv.setAttribute("aria-label", poster.t + ", " + poster.v);
  $("rareC").replaceChildren(cv);
  PosterWall.paint(cv, poster, true);
}
$("rare").onclick = () => $("rare").classList.remove("on");

// ---------- the wall: one poster for every set you play, gold ones are earned, rare ones are luck ----------
function wall() { try { const saved = JSON.parse(SIH.ls("sih-wall") || "[]"); return Array.isArray(saved) ? saved.filter(poster => poster && typeof poster.t === "string") : []; } catch (e) { return []; } }
function wallAdd(data) {
  const posters = wall();
  const poster = { id: globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2), d: posterDate(), band: bandName(), ...data };
  posters.push(poster);
  SIH.ls("sih-wall", JSON.stringify(posters));
  return poster;
}
function posterWord(ph) {
  if (!ph || !Array.isArray(ph.w)) return "";
  return ph.w.slice(-Math.max(1, ph.user || 1)).reduce((word, part, index, parts) =>
    word + (index && !isPart(parts[index - 1], part) ? " " : "") + part, "");
}
let wallTok = 0, wallDone = -1, setPoster = null;
function wallFromSet() {
  if (mode !== "tour") return null;
  if (wallDone === wallTok) return setPoster;
  wallDone = wallTok;
  if (res.length && res.every(r => r === "x")) return null;
  const n = res.length, home = res.filter(r => r === "s" || r === "g").length;
  const ph = P[best ? best.id : curSet()[0]];
  return wallAdd({t: ph?.t || "Finale", w: posterWord(ph), v: venueOf().n,
    c: ph ? colOf(ph.g, ph.t).c : "#7b2cff", h: home + "/" + n,
    g: (n && home === n) || res[n - 1] === "g" ? 1 : 0});
}
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function contrastOn(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "#fff"; const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#141414" : "#f7f7f5"; }

// ---------- nights in a row, and the band covers one missed night a week ----------
function nights() { try { const r = JSON.parse(SIH.ls("sih-nights") || "null"); if (r && r.n) return Object.assign({ cov: [] }, r); } catch (e) {} return { last: 0, n: 0, cov: [] }; }
function nightsMark() { weekMark(); const r = nights(), d = dayNo(); if (r.last === d) return r; r.n = r.last === d - 1 ? r.n + 1 : 1; r.last = d; SIH.ls("sih-nights", JSON.stringify(r)); if (r.n >= 2) SIH.track("nights", "run-" + Math.min(r.n, 30)); return r; }
function nightsNow() { const r = nights(), d = dayNo(); return r.last === d || r.last === d - 1 ? r.n : 0; }
function nightsCover() { const r = nights(), d = dayNo(); if (r.n < 2 || r.last !== d - 2 || r.cov.some(c => d - c < 7)) return 0;
  r.last = d - 1; r.cov = r.cov.concat([d - 1]).slice(-6); SIH.ls("sih-nights", JSON.stringify(r)); SIH.track("nights", "covered"); return r.n; }

// ---------- tomorrow: four seconds of tomorrow's Drop that stop right where you'd sing ----------
function tomorrowId() { return dailyAt(dayNo() + 1); }
let tctx = null, tBuf = {}, tSrc = [];
async function teaser(el) { const id = tomorrowId(), h = AH.find(x => x.id === id); if (!h) return; SIH.track("tomorrow", "play");
  try { tctx = tctx || (ctx && ctx.state !== "closed" ? ctx : new (window.AudioContext || window.webkitAudioContext)()); await tctx.resume();
    tSrc.forEach(s => { try { s.stop(); } catch (e) {} }); tSrc = []; el && el.classList.add("playing");
    if (!tBuf[id]) tBuf[id] = await Promise.all(["backing", "vocal"].map(k => fetch(AUDIO_BASE + h.f + "-" + k + ".mp3").then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => tctx.decodeAudioData(b, ok, no)))));
    const from = Math.max(0, h.cut - 4), t0 = tctx.currentTime + 0.05, out = tctx.createGain(); out.connect(tctx.destination); out.gain.setValueAtTime(0.9, t0); out.gain.setValueAtTime(0.9, t0 + h.cut - from - 0.03); out.gain.linearRampToValueAtTime(0, t0 + h.cut - from);
    tBuf[id].forEach(b => { const s = tctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(t0, from, h.cut - from + 0.05); tSrc.push(s); });
    setTimeout(() => el && el.classList.remove("playing"), (h.cut - from) * 1000 + 200);
  } catch (e) { el && el.classList.remove("playing"); } }
function untilMidnight() { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, (m - n) / 1000), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60); return hh ? hh + "h " + mm + "m" : mm + "m"; }
function remindMe() { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 19, 0), p = x => String(x).padStart(2, "0"), f = x => x.getFullYear() + p(x.getMonth() + 1) + p(x.getDate()) + "T" + p(x.getHours()) + p(x.getMinutes()) + "00";
  const e = new Date(d.getTime() + 10 * 60000), url = SIH.home() + "?daily&src=remind";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sing It Home//EN", "BEGIN:VEVENT", "UID:sih-" + (dayNo() + 1) + "-" + SIH.device.slice(0, 8), "DTSTAMP:" + f(n), "DTSTART:" + f(d), "DTEND:" + f(e), "SUMMARY:Sing It Home · Daily Drop #" + (dayNo() + 1), "DESCRIPTION:The singer stops. You sing it home. " + url, "URL:" + url, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Today's Drop is waiting", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "sing-it-home-drop-" + (dayNo() + 1) + ".ics"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  SIH.track("tomorrow", "remind"); SIH.toast("Added for 7 PM tomorrow."); }
function tmrwCard(el) { const h = AH.find(x => x.id === tomorrowId()); if (!el || !h) return; el.hidden = false;
  el.innerHTML = '<button aria-label="Hear 4 seconds of tomorrow\'s Drop"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg></button><div><b>Tomorrow: ' + esc(h.t) + '</b><small>Drop #' + (dayNo() + 1) + " · opens in " + untilMidnight() + '</small><button class="rem">Remind me at 7 PM</button></div>';
  el.querySelector("button").onclick = () => teaser(el); el.querySelector(".rem").onclick = remindMe; }

// ---------- home: for anyone who has played, the landing shows their fans and their wall ----------
// home: the mic note is for the first visit only; after that your latest poster is the hero
function homeView() { const L = wall(), f = fansAll(), played = L.length || f || SIH.ls("sih-landed"); $("home").hidden = !played; document.querySelector("#s-land .fine").hidden = !!played; document.querySelector("#s-land .hero").hidden = !!played; $("btnDaily").classList.toggle("quiet", !played); // the very first visit: one clear way in (Play); the Drop is a small second choice
  const homeActions = !VS && !SONGQ && !TQ.has("daily");
  const practice = homeActions && yesterdayLine();
  $("btnPractice").hidden = !practice;
  if (practice) $("btnPractice").textContent = "Retry " + P[practice.id].t + " from yesterday";
  $("btnWarm").hidden = !(homeActions && played);
  $("wGoal").hidden = true; $("btnCheck").hidden = !(homeActions && played && (SIH.ls("sih-set") || wall().length) && checkDue()); if (homeActions && played) weekRow();
  const cov = played ? nightsCover() : 0, nn = nightsNow(); $("brandR").textContent = played ? (nn >= 2 ? nn + " nights in a row" : "Free · 2 min") : "Free · 2 min";
  if (!played) return; $("homeFans").textContent = fmt(f); $("homeFans").hidden = !f; const last = L[L.length - 1];
  if (last && /^#[0-9a-f]{6}$/i.test(last.c || "")) { const r = document.documentElement.style; r.setProperty("--g", last.c); r.setProperty("--on", onCol(last.c)); }
  $("homeSub").textContent = last ? "Last gig: " + last.v + " · " + last.d : f > 0 ? "Finish a set to earn your first gig poster." : "Land a line to win your first fans";
  PosterWall.home(L);
  const d = dailyState(); if (d.done) tmrwCard($("homeTmrw")); else $("homeTmrw").hidden = true;
  if (cov) { $("coverL").textContent = cov + " nights in a row"; $("coverP").textContent = "Your " + cov + " nights are safe. The band can cover for you once a week."; $("cover").hidden = false; SIH.track("nights", "cover-shown"); } }
$("btnMic").onclick = () => { if (SIH.app) return SIH.showHelp("inapp", startMic_); startMic_(); };
$("btnCheck").onclick = () => { if (SIH.app) return SIH.showHelp("inapp", startCheck); startCheck(); };
$("btnCheckAgain").onclick = () => startCheck();
$("lnkCBack").onclick = e => { e.preventDefault(); landing(); };
$("btnCHome").onclick = () => landing();
$("btnCoverGo").onclick = () => { $("cover").hidden = true; $("btnDaily").click(); };
$("btnCoverX").onclick = () => { $("cover").hidden = true; };


// ---------- 1.12: one color system, the venue answers your hit, the crowd grows with your streak, ribbons of your voice ----------
// Venue = material, song = light (the only bright color on screen), voice = thickness. Gold only for a perfect note, violet only for the finale.
let vtrace = [], shapes = [], crowdH = 0;
function onCol(c) { const n = parseInt(c.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? K_ : W_; }
function shapeOf(tr) { if (!tr || tr.length < 4) return null; const N = 32, out = []; // 32 points: how full your voice was through the take
  for (let i = 0; i < N; i++) { const a = Math.floor(i * tr.length / N), b = Math.max(a + 1, Math.floor((i + 1) * tr.length / N)); let m = 0; for (let k = a; k < b && k < tr.length; k++) m = Math.max(m, tr[k]); out.push(+m.toFixed(3)); }
  return out; }
// the hit: each room answers in its own material, on the same downbeat as the band
function venueHit() { const S = $("s-play"), v = $("phone").dataset.v || ""; let fx = $("vhit");
  if (!fx) { fx = document.createElement("div"); fx.id = "vhit"; fx.setAttribute("aria-hidden", "true"); S.appendChild(fx); }
  fx.className = "vhit"; fx.textContent = ""; if (!v || REDUCED()) return;
  fx.innerHTML = { garage: '<i class="scan"></i>', theater: '<i class="cur l"></i><i class="cur r"></i>', arena: '<i class="ring"></i><i class="ring r2"></i>', bar: "<i></i>", club: "<i></i>" }[v] || "";
  void fx.offsetWidth; fx.classList.add("on", "v-" + v); setTimeout(() => { if (fx.classList.contains("v-" + v)) { fx.className = "vhit"; fx.textContent = ""; } }, 1300); }
// the room: a front row at the bottom edge, as if you stood on the stage. It stays for the whole set and grows with every line you land.
// Heads bob on the beat, some hands go up at two in a row, lights at three, every hand at four, a full set jumps. Each venue has its own crowd.
let zal = null;
function zalInit() { if (zal) return zal; const S = $("s-play"), c = document.createElement("canvas"); c.id = "vzal"; c.className = "vzal"; c.setAttribute("aria-hidden", "true"); S.insertBefore(c, $("fanpop"));
  const ppl = []; for (let i = 0; i < 7; i++) ppl.push({ fx: (i + 0.5) / 7 + (((i * 29) % 7) - 3) / 300, row: 0, s: 1, ph: i * 0.7 }); for (let i = 0; i < 8; i++) ppl.push({ fx: (i + 0.05) / 7.4 + (((i * 17) % 9) - 4) / 300, row: 1, s: 0.75, ph: i * 1.3 + 0.4 });
  ppl.forEach(p => { p.d = Math.abs(p.fx - 0.5) + (p.row ? 0.07 : 0); p.vis = 0; p.up = 0; p.one = Math.round(p.fx * 100) % 3 === 0; });
  [3, 0, 6, 1, 5, 2, 4].forEach((i, k) => ppl[i].order = k * 2); [3, 0, 7, 4, 1, 6, 2, 5].forEach((i, k) => ppl[7 + i].order = k * 2 + 1); // people fill the row from the middle and both edges at once, never one clump
  zal = { c, x: c.getContext("2d"), ppl, n: 0, stand: false, raf: 0, flash: 0, lastB: -1, W: 0, H: 0, sh: 0, u: 1, on: false }; return zal; }
const ZAL_NEED = [0, 4, 7, 10, 13, 15];
function zalReset() { const z = zalInit(); z.n = 0; z.stand = false; z.ppl.forEach(p => { p.vis = 0; p.up = 0; }); zalLayout(); }
// where the row stands: on a hit the heads stand just above the button and the hands reach into the free space under your word;
// while you listen only the tops of the heads show under the last line of text, or nothing when there is no room
function zalLayout() { const z = zalInit(), S = $("s-play"), c = z.c; if (S.hidden || mode !== "tour" || !z.n) { c.classList.remove("on"); return; }
  const sr = S.getBoundingClientRect(), W = sr.width; let top, sh, u, mask;
  if (z.stand) { // the room starts under the last words on screen and never goes behind them
    const pb = [...$("pafter").querySelectorAll(".pill")].find(x => x.offsetHeight), pill = pb ? pb.getBoundingClientRect() : null;
    if (!pill || $("verdict").hidden) { c.classList.remove("on"); return; }
    top = Math.max(...[$("verdict"), $("thennow"), $("vs")].filter(e => e && e.offsetHeight).map(e => e.getBoundingClientRect().bottom)) + 6; sh = pill.top + pill.height * 0.3 - top; u = Math.min(W / 300, Math.max(0, (sh - 20) / 88)); if (u < 0.55) { c.classList.remove("on"); return; }
    mask = "linear-gradient(#000 " + Math.round(sh + 10) + "px, transparent " + Math.round(pill.bottom - top) + "px)";
  } else { let low = sr.top + sr.height * 0.55; S.querySelectorAll(".stagearea *, #pafter *, .syll, a, button").forEach(e => { if (!e.offsetHeight || !e.textContent.trim()) return; const b = e.getBoundingClientRect(); if (b.bottom > low && b.bottom <= sr.bottom) low = b.bottom; });
    const room = sr.bottom - low - 4; if (room < 22) { c.classList.remove("on"); return; }
    u = Math.min(W / 300, 0.95); top = sr.bottom - Math.min(room, 44 * u); sh = 28 * u + 10; mask = "none"; }
  const H = sr.bottom - top, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  c.style.top = (top - sr.top + S.scrollTop) + "px"; c.style.height = H + "px"; c.style.webkitMaskImage = c.style.maskImage = mask;
  Object.assign(z, { W, H, sh, u, dpr }); c.classList.toggle("sit", !z.stand); c.classList.add("on"); if (!z.raf) z.raf = requestAnimationFrame(zalFrame); }
function zalBody(x, sy, s, cx, H) { const bw = 64 * s, r = bw * 0.42, hr = 21 * s; cx.beginPath(); cx.moveTo(x - bw / 2, H + 40); cx.lineTo(x - bw / 2, sy + r); cx.quadraticCurveTo(x - bw / 2, sy, x - bw / 2 + r, sy); cx.lineTo(x + bw / 2 - r, sy); cx.quadraticCurveTo(x + bw / 2, sy, x + bw / 2, sy + r); cx.lineTo(x + bw / 2, H + 40); cx.closePath(); cx.moveTo(x + hr, sy - hr * 1.2); cx.arc(x, sy - hr * 1.2, hr, 0, Math.PI * 2); }
function zalFrame(ts) { const z = zal, S = $("s-play"); if (!z || S.hidden || !z.c.classList.contains("on")) { if (z) z.raf = 0; return; }
  z.raf = requestAnimationFrame(zalFrame);
  const cx = z.x, W = z.W, H = z.H, u = z.u, t = ts / 1000, RM = REDUCED(), beat = parseFloat(S.style.getPropertyValue("--beat")) || 0.5, bp = (t % beat) / beat, bn = Math.floor(t / beat);
  const full = z.stand && isHeadliner() && res.length && res.every(landed), st = z.stand ? streak : 0, v = mode === "tour" ? venueOf().id : "garage";
  if (bn !== z.lastB) { z.lastB = bn; if (v === "club" && st >= 3) z.flash = t; }
  cx.setTransform(z.dpr, 0, 0, z.dpr, 0, 0); cx.clearRect(0, 0, W, H);
  if (z.stand && st >= 3) { const sw = Math.sin(t * 1.3) * 30 * u; cx.save(); cx.globalCompositeOperation = "lighter"; [[-10, 1], [W + 10, -1]].forEach(([bx, d]) => { const g = cx.createLinearGradient(bx, 0, bx + d * 90, H); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.beginPath(); cx.moveTo(bx, 0); cx.lineTo(bx + d * (60 * u + sw), H); cx.lineTo(bx + d * (150 * u + sw), H); cx.closePath(); cx.fill(); }); cx.restore(); }
  const strobe = v === "club" && t - z.flash < 0.07 && !RM, base = { garage: "#111", bar: "#14060a", club: "#05060c", theater: "#1a0508", arena: "#0b0618" }[v] || "#111";
  const rim = getComputedStyle(document.documentElement).getPropertyValue("--g").trim() || "#ff4fd8", amp = RM ? 0 : [0, 1.5, 2.5, 3.5, 5, 7][Math.min(st, 5)] * (full ? 2 : 1), need = ZAL_NEED[Math.min(z.n, 5)];
  [1, 0].forEach(row => { const rs = row ? 0.75 : 1, ry = z.stand ? z.sh - (row ? 30 * u : 0) : z.sh - (row ? 8 * u : 0);
    z.ppl.filter(p => p.row === row).forEach(p => {
      p.vis += ((p.order < need ? 1 : 0) - p.vis) * 0.12; if (p.vis < 0.01) return;
      const want = z.stand ? (st >= 4 || full ? 1 : st >= 2 && p.one ? 0.8 : 0) : 0; p.up += (want - p.up) * 0.08;
      const s = rs * u * (z.stand ? 1 : 0.8), bob = -Math.abs(Math.sin(Math.PI * bp + p.ph * 0.2)) * amp * s, sy = ry + (1 - p.vis) * 90 * u + bob, x = p.fx * W;
      cx.globalAlpha = row ? 0.5 : 1; cx.fillStyle = strobe ? "#fff" : base; cx.strokeStyle = cx.fillStyle; // the back row is the same people, further away
      if (v === "bar") { cx.save(); cx.shadowColor = rim; cx.shadowBlur = 10; cx.strokeStyle = rim; cx.lineWidth = 2; zalBody(x, sy, s, cx, H); cx.stroke(); cx.restore(); cx.fillStyle = base; cx.strokeStyle = base; }
      zalBody(x, sy, s, cx, H); cx.fill();
      if (p.up > 0.03) { const bw = 64 * s, sides = p.one && st < 4 && !full ? [1] : [-1, 1], sw = Math.sin(t * 2 + p.ph);
        sides.forEach(d => { const sx = x + d * bw * 0.36, y0 = sy + 10 * s, hx = sx + d * (10 + sw * 5) * s, hy = y0 - Math.min(84 * s, y0 - 8 * s) * p.up; // hands never leave the room's own space
          cx.beginPath(); cx.moveTo(sx, y0); cx.quadraticCurveTo(sx + d * 17 * s, y0 - 40 * s * p.up, hx, hy); cx.lineWidth = 12.5 * s; cx.lineCap = "round"; cx.stroke(); cx.beginPath(); cx.arc(hx, hy, 7.5 * s, 0, 7); cx.fill();
          if ((v === "arena" || full) && st >= 3) { cx.save(); cx.shadowColor = "#fff"; cx.shadowBlur = 12; cx.fillStyle = "#fff"; cx.fillRect(hx - 4 * s, hy - 17 * s, 8 * s, 12 * s); cx.restore(); } }); }
    });
    cx.globalAlpha = 1;
    if (v === "theater") { const y = ry + 26 * u * rs; cx.fillStyle = row ? "#4d0a14" : "#6b0f1a"; const step = (row ? 40 : 46) * u; for (let x = -10 + (row ? 14 * u : 0); x < W + 30; x += step) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, step - 6 * u, 80 * u, [12 * u, 12 * u, 2, 2]); else cx.rect(x, y, step - 6 * u, 80 * u); cx.fill(); } }
  });
  if (z.stand && (v === "arena" || full) && st >= 3 && !RM) { cx.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = H * 0.2 + ((i * 37) % Math.max(20, H * 0.4)) + Math.sin(t * 2 + i) * 4; cx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 3 + i)); cx.beginPath(); cx.arc(x, y, 1.6, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
}
// called after every result and on every stage change: stand on a hit, sit while you listen
function crowdRise(n) { const z = zalInit(); if (mode !== "tour") { z.c.classList.remove("on"); return; }
  if (n) { z.n = Math.max(z.n, res.filter(landed).length); z.stand = true; } else z.stand = false;
  requestAnimationFrame(zalLayout); }
// set results: the venue, big, and one ribbon per line in the song's color. The ribbon is the shape of your own voice in that take.
function ribbonPath(sh, gold) { const N = sh.length, pts = sh.map((v, i) => [i / (N - 1) * 100, Math.max(0.1, Math.min(1, v * (gold ? 1.08 : 1)))]);
  const sm = pts.map((p, i) => [p[0], (pts[Math.max(0, i - 1)][1] + 2 * p[1] + pts[Math.min(N - 1, i + 1)][1]) / 4]);
  return "M" + sm.map(([x, h]) => x.toFixed(1) + "," + (10 - h * 9).toFixed(2)).join(" L") + " L" + sm.slice().reverse().map(([x, h]) => x.toFixed(1) + "," + (10 + h * 9).toFixed(2)).join(" L") + " Z"; }
function sumRibbons() { const box = $("sumRibbons"), big = $("sumBig"); if (!box || !big) return;
  big.innerHTML = '<span class="la">' + (mode === "tour" ? "Live at the" : "Live") + '</span><b>' + (mode === "tour" ? venueOf().n : "Tonight") + "</b>";
  box.innerHTML = res.map((r, k) => { const ph = P[curSet()[k]], t = ph ? ph.t : "Finale", c = gc(k), gold = r === "g";
    const label = (t + ": " + ({ g: "gold", s: "home", m: "missed", x: "skipped" }[r] || "missed"));
    const tag = '<small>' + ((ph && posterWord(ph)) || (ph ? ph.t : "Finale")).split(" ").pop() + '</small>'; // the word you sang on that line, so every ribbon has a name
    if (r !== "g" && r !== "s") return '<div class="rb ' + (r || "m") + '" style="--c:' + c + ';--i:' + k + '" role="listitem" aria-label="' + label + '">' + tag + '<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0,10 L100,10"/></svg></div>';
    const sh = shapes[k] || Array.from({ length: 32 }, (_, i) => 0.55 + 0.25 * Math.sin(i * 0.7 + k));
    return '<div class="rb ' + r + '" style="--c:' + c + ';--i:' + k + '" role="listitem" aria-label="' + label + '">' + tag + '<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="' + ribbonPath(sh, gold) + '"/></svg></div>'; }).join("") +
    '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rbGold" x1="0" x2="1"><stop offset="0" stop-color="#c89a00"/><stop offset=".5" stop-color="#fff3a0"/><stop offset="1" stop-color="#ffd60a"/></linearGradient></defs></svg>';
  const S = $("s-sum"), bi = res.findIndex(r => r === "g") >= 0 ? res.findIndex(r => r === "g") : Math.max(0, res.findIndex(r => r === "s"));
  S.style.setProperty("--sc", gc(bi)); S.classList.remove("printed"); void S.offsetWidth; S.classList.add("printed"); requestAnimationFrame(fitBig); }
function fitBig() { const b = $("sumBig") && $("sumBig").querySelector("b"); if (!b) return; b.style.fontSize = ""; const W = $("sumBig").clientWidth; if (!W) return; let fs = parseFloat(getComputedStyle(b).fontSize); for (let i = 0; i < 30 && b.scrollWidth > W && fs > 40; i++) { fs -= 4; b.style.fontSize = fs + "px"; } }
// ---------- 1.12 balance: a reason to come back every week, and an honest look at the ear ----------
let checkOffs = [];
// a line you missed and never landed comes back by itself in a later set, as an ordinary drop (one per set, in a quick slot)
function redoNote(id, ok) { if (!P[id] || !P[id].audio) return; let L = idsOf("sih-redo").filter(x => x !== id); if (!ok) L.push(id); SIH.ls("sih-redo", JSON.stringify(L.slice(-8))); }
function withRedo(list, on) { if (!on) return list; const songs = list.map(id => P[id] && P[id].audio ? P[id].audio.f : id);
  const id = idsOf("sih-redo").find(x => P[x] && P[x].audio && !list.includes(x) && !songs.includes(P[x].audio.f)); if (!id) return list;
  const out = list.slice(), k = out.findIndex(x => P[x] && P[x].audio && !P[x].line); if (k < 0) return list; out[k] = id; redoId = id; SIH.track("redo", "back"); return out; }
let redoId = null;
function idsOf(key) { try { const a = JSON.parse(SIH.ls(key) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function markSung(id) { if (!P[id] || !P[id].audio) return; const L = idsOf("sih-sung"); if (!L.includes(id)) { L.push(id); SIH.ls("sih-sung", JSON.stringify(L)); } }
function songHeard(f) { return SIH.ls("sih-heard-" + f) === "1" || idsOf("sih-sung").some(id => P[id] && P[id].audio && P[id].audio.f === f); }
// gold follows the player: once the landed notes are usually very close, gold asks for a little more. It never loosens back.
function goldTol() { if (mode !== "tour" && mode !== "mic") return 50; const was = +(SIH.ls("sih-goldtol") || 50) || 50, R = earLoad().r.filter(x => x.ok).slice(-20);
  if (R.length < 10) return was; const m = med(R.map(x => Math.abs(x.o))), now = m < 18 ? 35 : m < 26 ? 42 : 50; return Math.min(was, now); }
function goldNews() { const was = +(SIH.ls("sih-goldtol") || 50) || 50, now = goldTol(); if (now >= was) return false; SIH.ls("sih-goldtol", now); SIH.track("gold", "stricter-" + now); return true; }
// the week runs Monday to Sunday; three nights in it open that week's Open Mic set (free for everyone)
function weekNo() { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Math.round((d - new Date(2026, 10, 23)) / 6048e5); }
function weekLoad() { let w = null; try { w = JSON.parse(SIH.ls("sih-week") || "null"); } catch (e) {} return w && w.w === weekNo() ? w : { w: weekNo(), d: [], mic: 0 }; }
function weekMark() { const w = weekLoad(), d = dayNo(); if (!w.d.includes(d)) { w.d.push(d); SIH.ls("sih-week", JSON.stringify(w)); if (w.d.length === WEEK_GOAL) SIH.track("week", "goal"); } return w; }
const WEEK_GOAL = 3;
// four Open Mic sets that rotate by week: new stops in known songs and songs from later venues; the last line holds long
const MIC = [["h10", "h13", "l7", "l11", "l5"], ["q1", "h16", "h11", "l4", "l6"], ["h14", "h15", "h12", "l8", "l2"], ["l10", "l12", "l9", "l3", "l1"]];
function micSet() { return withRedo(MIC[((weekNo() % MIC.length) + MIC.length) % MIC.length], true); }
function startMic_() { const w = weekLoad(); if (w.d.length < WEEK_GOAL || w.mic) return; SIH.track("week", "mic-open"); startSingleLine("mic", micSet(), dayNo()); }
function micEnd() { const w = weekLoad(); w.mic = 1; SIH.ls("sih-week", JSON.stringify(w)); SIH.track("week", "mic-done-" + res.filter(landed).length);
  summary(); $("sumLbl").textContent = "Open Mic · " + posterDate(); $("sumLive").textContent = "Open mic at the"; $("sumVenue").textContent = "Garage";
  const more = $("btnMore"); more.textContent = "Back home"; more.dataset.home = "1"; more.dataset.pay = ""; more.dataset.end = ""; $("lnkReplay").hidden = true; }
function weekRow() { const el = $("wGoal"); if (!el) return; const w = weekLoad(), n = Math.min(WEEK_GOAL, w.d.length), open = n >= WEEK_GOAL;
  el.hidden = false; $("wDots").innerHTML = Array.from({ length: WEEK_GOAL }, (_, i) => '<i class="' + (i < n ? "on" : "") + '"></i>').join("");
  $("wTxt").textContent = w.mic ? "Open Mic played. A new one opens next week." : open ? "This week's Open Mic is open: 5 new lines." : (WEEK_GOAL - n) + (WEEK_GOAL - n === 1 ? " more night" : " more nights") + " this week opens the Open Mic: 5 new lines.";
  $("btnMic").hidden = !open || !!w.mic; }
// the ear check: three lines you have never sung, one try each, the same room every week. That is the ear, not the memory.
function checkLoad() { const a = idsOf("sih-check"); return a.filter(x => x && typeof x.c === "number"); }
function checkDue() { const L = checkLoad(), last = L[L.length - 1]; return !last || dayNo() - last.day >= 7; }
function checkIds() { const sung = idsOf("sih-sung"), all = AH.map(h => h.id), out = [], songs = new Set();
  const take = ok => all.forEach(id => { const f = P[id].audio.f; if (out.length < 3 && !out.includes(id) && !songs.has(f) && ok(id, f)) { out.push(id); songs.add(f); } });
  take((id, f) => !P[id].line && !songHeard(f)); take(id => !sung.includes(id)); take(() => true); return out; }
function startCheck() { if (!checkDue()) return; SIH.track("check", "open", { n: checkLoad().length + 1 }); startSingleLine("check", checkIds(), dayNo()); }
async function showCheck() { grooveStop(); clearTimers(); state = "done"; stopMic(); const L = checkLoad(), n = L.length + 1;
  const ok = checkOffs.length >= 2, c = ok ? Math.round(checkOffs.reduce((a, b) => a + b, 0) / checkOffs.length) : null;
  if (ok) { L.push({ day: dayNo(), c }); SIH.ls("sih-check", JSON.stringify(L.slice(-12))); }
  const first = L[0], pct = ok && first && L.length > 1 ? Math.round((first.c - c) / Math.max(first.c, 20) * 100) : null;
  SIH.track("check", ok ? (pct === null ? "first" : pct >= 8 ? "closer" : pct > -8 ? "steady" : "tougher") : "unheard");
  setG("pop"); setVenue(""); show("s-check");
  $("cLbl").textContent = "Ear check #" + n + " · " + posterDate();
  $("cH").textContent = !ok ? "Didn't hear enough." : pct === null ? "Your starting point." : pct >= 8 ? pct + "% closer." : pct > -8 ? "Steady." : "A tougher day.";
  const bar = (lbl, v, now) => '<div class="crow' + (now ? " now" : "") + '"><span>' + lbl + '</span><i style="--w:' + Math.round(100 * Math.max(0.06, 1 - v / EAR_CAP)) + '%"></i></div>';
  $("cBars").innerHTML = ok ? (pct === null ? bar("Today", c, true) : bar("First check", first.c, false) + bar("Today", c, true)) : "";
  $("cP").textContent = !ok ? "Sing a bit louder next time. You can try again now." : (pct === null ? "Three songs you had never sung, one try each. No memory to lean on, just your ear. " : "Three new songs again, no memory to lean on. A longer bar means closer to the note. ") + "Next check in 7 days.";
  $("btnCheckAgain").hidden = ok; }
// big hit effects reach past the edges; never let a screen slide sideways because of them
document.querySelectorAll(".scr").forEach(el => el.addEventListener("scroll", () => { if (el.scrollLeft) el.scrollLeft = 0; }, { passive: true }));
PosterWall.onOpen = () => { runId++; stopMic(); clearTimeout(payTimer); };
landing();

// test hook
window.__sih = { crowd: n => crowdRise(n), checkShow: o => { checkOffs = o; showCheck(); }, redo: () => idsOf("sih-redo"), week: () => weekLoad(), rareNext: k => { pendingRare = { rr: RARE.find(x => x.k === k) || RARE[0], id: curId(), g: phrase ? phrase.g : "pop" }; }, tg: () => { const q = P[curId()]; return q && q.tg ? q.tg.map(x => x[0]) : null; }, mast: () => ({ step: roundStep, f: mastF, all: mastLoad() }), ear: { trend: earTrend, tip: earTip, today: earToday, day: dayNo, landing, warm: () => warm && warm.step, sum: () => { clearTimers(); res = ["s", "m", "g", "s", "s"]; best = null; setNo = Math.max(setNo, 1); summary(); } }, hearArena, openEnd, venue: setVenue, home: homeView, wallAdd, rare: rr => { const r = RARE.find(x => x.k === rr) || RARE[0]; $("rareT").textContent = r.t; $("rareS").textContent = r.s; $("rareL").textContent = "Rare poster · " + venueOf().n; $("rare").classList.add("on"); revealRarePoster({t:r.t, v:venueOf().n, w:posterWord(P[curId()]), d:posterDate(), r:1}); }, claps: () => clapLog, room: () => ({ log: roomLog.slice(), hit: hitLog, miss: missLog, row: missRow, loaded: Object.keys(roomBuf), entry: entryLog, band: inLog, echo: $("wecho") ? $("wecho").children.length : 0, glow: $("glow") && $("glow").classList.contains("on") ? $("glow").children.length : 0 }), poster: makePoster, run: dailyRun, go: i => { clearTimers(); setI = i; startRound(false); }, mode: () => mode, setNo: () => setNo, set: () => curSet().slice(), openPay, daily: dailyState, state: () => state, res: () => res.slice(), log: () => logRows.slice(), tonic: () => tonic, sum: () => { res = ["g", "s", "m", "g", "g"]; summary(); } };
})();
