// ---- Shatter pitch detector (pure logic; no browser APIs) ----
const ShatterDetect = (() => {
  const NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  function yin(buf, sr, fmin, fmax, thr) {
    const W = buf.length >> 1;
    const tauMin = Math.max(2, Math.floor(sr / fmax));
    const tauMax = Math.min(W - 1, Math.ceil(sr / fmin));
    const c = new Float32Array(tauMax + 2);
    let run = 0; c[0] = 1;
    for (let tau = 1; tau <= tauMax + 1; tau++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
      run += s; c[tau] = run > 0 ? s * tau / run : 1;
    }
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (c[t] < thr) { while (t + 1 <= tauMax && c[t + 1] < c[t]) t++; tau = t; break; }
    }
    if (tau < 0) { let m = Infinity; for (let t = tauMin; t <= tauMax; t++) if (c[t] < m) { m = c[t]; tau = t; } }
    let better = tau;
    const a = c[tau - 1], b = c[tau], g = c[tau + 1], den = a - 2 * b + g;
    if (den > 0) better = tau + 0.5 * (a - g) / den;
    return { f: sr / better, conf: Math.max(0, Math.min(1, 1 - b)) };
  }
  function rmsOf(buf) { let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }
  const midiOf = f => 69 + 12 * Math.log2(f / 440);
  const wrap = c => { c = ((c % 1200) + 1200) % 1200; return c > 600 ? c - 1200 : c; };
  const nameOf = m => { const r = Math.round(m); return NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1); };
  const median = arr => { const s = arr.slice().sort((x, y) => x - y); const n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; };

  class Tracker {
    constructor(o = {}) {
      this.o = Object.assign({ tolerance: 75, holdMs: 1000, attackMs: 150, smoothMs: 350,
        confMin: 0.78, gateRatio: 1.8, minRms: 0.004, fmin: 65, fmax: 1100, yinThr: 0.15 }, o);
      this.noiseFloor = 0.002; this.reset(69);
    }
    setNoiseFloor(r) { this.noiseFloor = Math.max(0.0005, r); }
    gate() { return Math.max(this.o.minRms, this.noiseFloor * this.o.gateRatio); }
    reset(targetMidi) { this.target = targetMidi; this.progress = 0; this.voicedAt = null; this.hist = []; this.lastT = null; this.broken = false; this.onTargetMs = 0; }
    push(buf, sr, t) {
      const o = this.o, dt = this.lastT == null ? 0 : Math.min(100, t - this.lastT); this.lastT = t;
      const out = { rms: rmsOf(buf), gate: this.gate(), f: null, conf: 0, note: null, off: null, smoothOff: null, reason: "", progress: 0, broken: this.broken };
      let decay = 0.25;
      if (out.rms < out.gate) { out.reason = "quiet"; this.voicedAt = null; this.hist = []; }
      else {
        const y = yin(buf, sr, o.fmin, o.fmax, o.yinThr); out.conf = y.conf;
        if (y.conf < o.confMin || !(y.f >= o.fmin && y.f <= o.fmax)) { out.reason = "noise"; this.voicedAt = null; this.hist = []; decay = 0.5; }
        else {
          const m = midiOf(y.f); out.f = y.f; out.note = nameOf(m); out.off = wrap((m - this.target) * 100);
          if (this.voicedAt == null) this.voicedAt = t;
          if (t - this.voicedAt < o.attackMs) { out.reason = "attack"; }
          else {
            this.hist.push({ t, off: out.off });
            while (this.hist.length && t - this.hist[0].t > o.smoothMs) this.hist.shift();
            out.smoothOff = median(this.hist.map(h => h.off));
            if (this.hist.length >= 3 && Math.abs(out.smoothOff) <= o.tolerance) { out.reason = "hit"; decay = -1; }
            else { out.reason = this.hist.length < 3 ? "attack" : (out.smoothOff > 0 ? "high" : "low"); decay = 0.5; }
          }
        }
      }
      if (!this.broken) {
        if (decay < 0) { this.progress += dt / o.holdMs; this.onTargetMs += dt; }
        else this.progress = Math.max(0, this.progress - decay * dt / o.holdMs);
        if (this.progress >= 1) { this.progress = 1; this.broken = true; }
      }
      out.progress = this.progress; out.broken = this.broken; return out;
    }
  }
  return { Tracker, yin, midiOf, nameOf, wrap, NAMES };
})();
if (typeof module !== "undefined") module.exports = ShatterDetect;
