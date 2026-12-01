// ---- The Drop: pitch + note segmentation + judging (pure logic, no browser APIs) ----
const DropEngine = (() => {
  function yin(buf, sr, fmin, fmax, thr) {
    const W = buf.length >> 1, tauMin = Math.max(2, Math.floor(sr / fmax)), tauMax = Math.min(W - 1, Math.ceil(sr / fmin));
    const c = new Float32Array(tauMax + 2); let run = 0; c[0] = 1;
    for (let tau = 1; tau <= tauMax + 1; tau++) { let s = 0; for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } run += s; c[tau] = run > 0 ? s * tau / run : 1; }
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) if (c[t] < thr) { while (t + 1 <= tauMax && c[t + 1] < c[t]) t++; tau = t; break; }
    if (tau < 0) { let m = Infinity; for (let t = tauMin; t <= tauMax; t++) if (c[t] < m) { m = c[t]; tau = t; } }
    let better = tau; const a = c[tau - 1], b = c[tau], g = c[tau + 1], den = a - 2 * b + g;
    if (den > 0) better = tau + 0.5 * (a - g) / den;
    return { f: sr / better, conf: Math.max(0, Math.min(1, 1 - b)) };
  }
  const rmsOf = b => { let s = 0; for (let i = 0; i < b.length; i++) s += b[i] * b[i]; return Math.sqrt(s / b.length); };
  const midiOf = f => 69 + 12 * Math.log2(f / 440);
  const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
  const wrap = c => { c = ((c % 1200) + 1200) % 1200; return c > 600 ? c - 1200 : c; };
  const NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  const nameOf = m => { const r = Math.round(m); return NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1); };

  // Frame-by-frame note segmenter. Feed every analysis frame; it emits finished notes.
  class Segmenter {
    constructor(o = {}) {
      this.o = Object.assign({ confMin: 0.78, gateRatio: 1.8, minRms: 0.004, fmin: 65, fmax: 1100, yinThr: 0.15,
        attackFrames: 2, minFrames: 4, jumpCents: 75, jumpFrames: 2, gapFrames: 3, dipRatio: 0.45, riseRatio: 0.75 }, o);
      this.noiseFloor = 0.002; this.reset();
    }
    reset() { this.notes = []; this.cur = null; this.pend = []; this.gap = 0; this.dip = false; }
    gate() { return Math.max(this.o.minRms, this.noiseFloor * this.o.gateRatio); }
    analyse(buf, sr) {
      const r = rmsOf(buf); if (r < this.gate()) return { rms: r, voiced: false };
      const y = yin(buf, sr, this.o.fmin, this.o.fmax, this.o.yinThr);
      if (y.conf < this.o.confMin || !(y.f >= this.o.fmin && y.f <= this.o.fmax)) return { rms: r, voiced: false, conf: y.conf };
      return { rms: r, voiced: true, conf: y.conf, f: y.f, cents: midiOf(y.f) * 100 };
    }
    // t = time (s) of frame start, idx = sample index of frame start in the recording
    push(fr, t, idx) {
      const o = this.o;
      if (!fr.voiced) { if (this.cur && ++this.gap >= o.gapFrames) this.close(); return; }
      this.gap = 0;
      if (!this.cur) { this.cur = { t0: t, idx0: idx, frames: [fr.cents], peak: fr.rms || 0 }; this.pend = []; this.dip = false; return; }
      // a new syllable on the same pitch ("na-na", "home-home"): the level dips and comes back
      if (fr.rms) { const pk = this.cur.peak || 0;
        if (pk && fr.rms < pk * o.dipRatio) this.dip = true;
        else if (this.dip && fr.rms > pk * o.riseRatio && this.cur.frames.length >= o.minFrames + 2) { this.close(); this.cur = { t0: t, idx0: idx, frames: [fr.cents], peak: fr.rms }; return; }
        if (!this.dip) this.cur.peak = Math.max(pk, fr.rms); }
      const fs = this.cur.frames, ref = median(fs.slice(-2));
      let c = fr.cents; const d = c - ref;
      if (Math.abs(Math.abs(d) - 1200) < 80) c -= Math.sign(d) * 1200; // octave slip of the detector: same note
      if (Math.abs(c - ref) > o.jumpCents) {
        this.pend.push({ c, t, idx });
        if (this.pend.length >= o.jumpFrames) { const p = this.pend; this.close(); this.cur = { t0: p[0].t, idx0: p[0].idx, frames: p.map(x => x.c), peak: fr.rms || 0 }; this.dip = false; }
        return;
      }
      if (this.pend.length) { this.pend.forEach(p => fs.push(p.c)); this.pend = []; }
      fs.push(c); this.cur.t1 = t;
    }
    close() {
      const s = this.cur; this.cur = null; this.pend = []; this.gap = 0; this.dip = false;
      if (!s || s.frames.length < this.o.minFrames) return;
      this.notes.push(summarise(s, this.o.attackFrames));
    }
    // a still-open note that already looks settled (for triggering the payoff on the last note)
    live() { const s = this.cur; return s && s.frames.length >= this.o.minFrames + 2 ? summarise(s, this.o.attackFrames) : null; }
  }
  function summarise(s, attack) {
    const body = s.frames.slice(Math.min(attack, s.frames.length - 1));
    const tail = body.slice(Math.floor(body.length / 2)), st = tail.slice().sort((a, b) => a - b);
    const iqr = st.length >= 4 ? st[Math.floor(st.length * 0.75)] - st[Math.floor(st.length * 0.25)] : 0;
    return { t0: s.t0, t1: s.t1 || s.t0, idx0: s.idx0, frames: s.frames.length, raw: s.frames, cents: median(tail), early: median(body.slice(0, 4)), stable: iqr <= 70 };
  }

  // Judge sung notes against target notes (both in absolute cents = midi*100).
  // One note: any octave. Two or more: the whole phrase may sit in another octave, but every interval must match.
  // Legato fallback: when fewer notes were found than needed, split the longest note where its pitch steps (both halves must be steady).
  function splitTo(sung, n) {
    let out = sung.slice();
    while (out.length < n) {
      let bi = -1, bk = -1, bd = 0;
      out.forEach((x, i) => { const f = x.raw; if (!f || f.length < 10) return;
        for (let k = 5; k <= f.length - 5; k++) { const a = f.slice(1, k), b = f.slice(k + 1), d = Math.abs(median(a) - median(b));
          if (d > bd && spread(a) <= 70 && spread(b) <= 70) { bd = d; bi = i; bk = k; } } });
      if (bi < 0 || bd < 60) break;
      const x = out[bi], A = summarise({ t0: x.t0, idx0: x.idx0, frames: x.raw.slice(0, bk) }, 2), B = summarise({ t0: x.t0, idx0: x.idx0 + bk * 2048, frames: x.raw.slice(bk) }, 1);
      out.splice(bi, 1, A, B);
    }
    return out;
  }
  function spread(a) { const st = a.slice().sort((x, y) => x - y); return st.length >= 4 ? st[Math.floor(st.length * 0.85)] - st[Math.floor(st.length * 0.15)] : 999; }
  function judge(sung, target, tol, gt) {
    const n = target.length; if (sung.length < n) sung = splitTo(sung, n);
    if (sung.length < n) return { ok: false, reason: "short", got: sung.length };
    const s = sung.slice(-n); // the player's real attempt is the last n notes (earlier bits are scoops, breaths, false starts)
    let shift;
    if (n === 1) shift = Math.round((s[0].cents - target[0]) / 1200) * 1200;
    else { const diffs = s.map((x, i) => x.cents - target[i]); shift = Math.round(median(diffs) / 1200) * 1200; }
    const goldTol = Math.min(gt || 50, tol);
    const per = s.map((x, i) => {
      const off = x.cents - shift - target[i], early = x.early - shift - target[i];
      return { off, early, ok: Math.abs(off) <= tol && x.stable,
        strike: Math.abs(off) <= goldTol && Math.abs(early) <= goldTol && Math.abs(x.early - x.cents) < 45 };
    });
    // anti-siren: if the first judged note grew straight out of a nearby sound (no gap), it was a slide, so no gold
    const prev = sung.length > n ? sung[sung.length - n - 1] : null;
    if (prev && s[0].t0 - (prev.t1 || prev.t0) < 0.15 && Math.abs(prev.cents - s[0].cents) < 400 && Math.abs(prev.cents - s[0].cents) >= 60) per[0].strike = false;
    const ok = per.every(p => p.ok);
    return { ok, gold: ok && per.every(p => p.strike), per, shift, worst: per.reduce((w, p, i) => Math.abs(p.off) > Math.abs(w.off) ? { i, off: p.off } : w, { i: 0, off: per[0].off }) };
  }
  return { yin, Segmenter, judge, midiOf, nameOf, wrap, median, NAMES };
})();
if (typeof module !== "undefined") module.exports = DropEngine;
