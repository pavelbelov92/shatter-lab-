/* Sing It Home: the live "finish the line" test used on the search pages.
   One engine, several step kinds:
     line : a song line plays, the singer stops before the last word, you sing it (any octave)
     tone : a single tone plays, you sing it back
     pair : two tones play, you say which one was higher (no mic)
   The page gives its steps and its result texts in <script type="application/json" id="tool-cfg">.
   Voice is analysed in the page (YIN, window 2048, same as the game) and never uploaded. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var cfgEl = $("tool-cfg"), tool = $("tool");
  if (!cfgEl || !tool) return;
  var cfg = JSON.parse(cfgEl.textContent);
  var base = cfg.base || "../";
  var slug = cfg.slug;

  /* ---------- analytics: same insert-only table as the game; off on previews, ?debug and localhost ---------- */
  var live = /github\.io$|singithome\./.test(location.hostname) && !/[?&]debug/.test(location.search);
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function rid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
  var device = store("sih-id") || (store("sih-id", rid()), store("sih-id")) || rid(), sess = rid().slice(0, 12);
  var ua = navigator.userAgent;
  var env = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance/i.test(ua) ? "inapp" : /iPhone|iPad/.test(ua) ? "ios-safari" : /Android/.test(ua) ? "android" : "desktop";
  var qs = new URLSearchParams(location.search), src = (qs.get("src") || qs.get("utm_source") || (document.referrer ? (function () { try { return new URL(document.referrer).hostname.replace(/^www\./, ""); } catch (e) { return ""; } })() : "") || "").slice(0, 16) || null;
  function ev(name, key, props) {
    if (!live) return;
    try {
      fetch("https://jepgiymherrulvscuysr.supabase.co/rest/v1/events", { method: "POST", keepalive: true, mode: "cors",
        headers: { apikey: "sb_publishable_Z4_x1cbJyLZNByrwuC6Jlg_ut3g_IrY", "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ device: device, sess: sess, env: env, src: src, ab: null, name: ("seo-" + name).slice(0, 24), key: (key || slug || "").slice(0, 50) || null, props: props || null }) }).catch(function () {});
    } catch (e) {}
  }
  ev("view", slug);

  /* ---------- UI refs ---------- */
  var btn = $("t-btn"), btnL = $("t-btnl"), say1 = $("t-say1"), say2 = $("t-say2"), lineEl = $("t-line"), stepEl = $("t-step"), dotsEl = $("t-dots"),
      pairEl = $("t-pair"), resEl = $("t-result"), noteBtn = $("t-note"), flood = tool.querySelector(".flood");
  var steps = cfg.steps, si = 0, results = [], ctx = null, bufs = {}, an = null, tbuf = null, micState = "unknown", phase = "idle";
  var proc = null, cap = [], capOn = false, playing = [], raf = 0, listen = null, tries = [];

  function setSay(a, b) { say1.textContent = a || ""; say2.textContent = b || ""; }
  function setBtn(t, dis) { btnL.innerHTML = t; btn.disabled = !!dis; }
  function color(c, on) { tool.style.setProperty("--song", c); tool.style.setProperty("--on", on || "#fff"); }

  /* ---------- audio ---------- */
  function ensureCtx() {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); }
    if (ctx.state === "suspended") ctx.resume();
  }
  function load(u) {
    if (bufs[u] !== undefined) return Promise.resolve(bufs[u]);
    return fetch(base + u).then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(); })
      .then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); }); })
      .then(function (b) { bufs[u] = b; return b; }).catch(function () { bufs[u] = null; return null; });
  }
  function loadStep(s) {
    if (!s || s.k !== "line") return Promise.resolve();
    return Promise.all([load("audio/hooks/" + s.file + "-vocal.mp3"), load("audio/hooks/" + s.file + "-backing.mp3")]);
  }
  function out(g) { var x = ctx.createGain(); x.gain.value = g; x.connect(ctx.destination); return x; }
  function clip(buf, from, dur, gain, when) {
    if (!buf) return null;
    var s = ctx.createBufferSource(), g = out(gain); s.buffer = buf; s.connect(g);
    var t = when || ctx.currentTime; s.start(t, Math.max(0, from), dur);
    g.gain.setValueAtTime(gain, t + Math.max(0, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur);
    playing.push(s); return s;
  }
  function stopAll() { playing.forEach(function (s) { try { s.stop(); } catch (e) {} }); playing = []; }
  function tone(midi, at, dur, gain) {
    var hz = 440 * Math.pow(2, (midi - 69) / 12), t = at, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain || 0.22, t + 0.04); g.gain.setValueAtTime(gain || 0.22, t + dur - 0.15); g.gain.linearRampToValueAtTime(0, t + dur);
    g.connect(lp); lp.connect(ctx.destination);
    [[1, 1], [2, 0.35], [3, 0.12]].forEach(function (h) { var o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = hz * h[0]; og.gain.value = h[1]; o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.02); playing.push(o); });
  }
  function breath() {
    var n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 0.35, ctx.sampleRate), d = b.getChannelData(0);
    for (var k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * k / d.length), 2);
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7; n.buffer = b; n.connect(f).connect(out(0.12)); n.start();
  }

  /* ---------- mic ---------- */
  function askMic() {
    if (micState !== "unknown") return Promise.resolve(micState);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { micState = "off"; return Promise.resolve(micState); }
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      var srcN = ctx.createMediaStreamSource(st); an = ctx.createAnalyser(); an.fftSize = 2048; srcN.connect(an); tbuf = new Float32Array(2048);
      proc = ctx.createScriptProcessor(2048, 1, 1); srcN.connect(proc); var z = ctx.createGain(); z.gain.value = 0; proc.connect(z).connect(ctx.destination);
      proc.onaudioprocess = function (e) { if (capOn) cap.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
      micState = "on"; ev("mic-on"); return micState;
    }).catch(function () { micState = "off"; ev("mic-off"); return micState; });
  }

  /* YIN pitch, window 2048 */
  function yin(x, sr) {
    var half = x.length >> 1, d = new Float32Array(half), th = 0.15, run = 0, tau = -1, t, i;
    var minT = Math.floor(sr / 1000), maxT = Math.min(half - 1, Math.floor(sr / 70));
    for (t = 1; t <= maxT; t++) { var s = 0; for (i = 0; i < half; i++) { var k = x[i] - x[i + t]; s += k * k; } d[t] = s; }
    d[0] = 1; for (t = 1; t <= maxT; t++) { run += d[t]; d[t] = d[t] * t / (run || 1); }
    for (t = minT; t <= maxT; t++) { if (d[t] < th) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; tau = t; break; } }
    if (tau < 0) return 0;
    var a = d[tau - 1] || d[tau], b = d[tau], c = d[tau + 1] || d[tau], den = a + c - 2 * b, sh = den ? (a - c) / (2 * den) : 0;
    return sr / (tau + sh);
  }
  /* cents away from the target note, any octave: -600..600 */
  function offset(hz, midi) { var c = 1200 * Math.log2(hz / 440) + 6900 - midi * 100; c = ((c % 1200) + 1200) % 1200; return c > 600 ? c - 1200 : c; }

  /* ---------- render a step ---------- */
  function words() { return lineEl ? [].slice.call(lineEl.querySelectorAll("span")) : []; }
  function mine() { return lineEl ? lineEl.querySelector(".mine") : null; }
  function dots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = steps.map(function (s, i) { var r = results[i], c = r ? (r.ok === true ? "ok" : r.ok === "close" ? "close" : "no") : (i === si ? "on" : ""); return '<i class="' + c + '"></i>'; }).join("");
  }
  function showStep() {
    var s = steps[si]; tool.classList.remove("hit", "miss", "gold"); flood.classList.remove("on"); tries = [];
    if (stepEl) stepEl.textContent = (s.label || "") + (steps.length > 1 && !cfg.practice ? " · " + (si + 1) + " of " + steps.length : "");
    pairEl.hidden = true; if (noteBtn) noteBtn.hidden = !(cfg.practice && s.k === "line");
    lineEl.classList.toggle("is-tone", s.k !== "line");
    if (s.k === "line") {
      color(s.color, s.on);
      var ws = s.words.split(" "), last = ws.pop();
      lineEl.innerHTML = ws.map(function (w) { return "<span>" + w + "</span>"; }).join(" ") + ' <em class="tail"><span>' + last + '</span><i class="slot" aria-hidden="true"></i><b class="mine">' + s.drop + "</b></em>";
    } else if (s.k === "tone") {
      color(s.color || "#ff7ac0", s.on || "#141414");
      lineEl.innerHTML = '<span class="past">Hear it.</span> <em class="tail"><span>Sing it back.</span><i class="slot" aria-hidden="true"></i><b class="mine">aah</b></em>';
    } else {
      color(s.color || "#ffc21a", s.on || "#141414");
      lineEl.innerHTML = '<span class="past">Which one</span> <span class="past">was</span> <b class="mine on">higher?</b>';
    }
    dots();
  }

  /* ---------- main button ---------- */
  btn.addEventListener("click", function () {
    if (Date.now() - (+btn.dataset.t || 0) < 700) return;
    if (phase === "idle" || phase === "next" || phase === "retry") run();
  });
  if (noteBtn) noteBtn.addEventListener("click", function () { if (!ctx) return; var s = steps[si]; if (phase === "listen") return; stopAll(); tone(s.midi, ctx.currentTime + 0.02, 1.3, 0.2); ev("hear-note"); });

  function run() {
    var s = steps[si]; ensureCtx();
    if (si === 0 && phase === "idle" && !tries.length) ev("start");
    setBtn("…", true);
    var needMic = s.k !== "pair";
    var ready = needMic ? askMic() : Promise.resolve(micState);
    ready.then(function () { return loadStep(s); }).then(function () {
      loadStep(steps[si + 1]);
      if (s.k === "pair") return playPair(s);
      if (s.k === "line") playLine(s); else playTone(s);
    });
  }
  /* no mic (blocked, or a preview without one): the button sings the right note so the line still lands; no score is kept */
  var hum = null, holdT = 0, holding = false;
  function holdGate(s) {
    phase = "hold"; holdT = 0; setBtn("Hold<br>to sing"); btn.disabled = false;
    setSay("No mic here, so the button sings it for you.", "Hold it down. For your real score, allow the mic and play again.");
    cancelAnimationFrame(raf); var lt = performance.now();
    (function tick(now) {
      var dt = Math.min(0.05, (now - lt) / 1000 || 0.016); lt = now;
      holdT = holding ? holdT + dt : Math.max(0, holdT - dt * 1.5);
      var f = Math.min(1, holdT / 1.2), m = mine();
      btn.style.setProperty("--hp", f.toFixed(3)); m.style.setProperty("--mwt", (150 + 850 * f).toFixed(0)); m.style.setProperty("--mwd", (25 + 120 * f).toFixed(0));
      if (f > 0) { m.classList.add("on"); lineEl.querySelector(".slot").classList.add("gone"); }
      if (f >= 1) { holdOff(); demoHit(s); return; }
      raf = requestAnimationFrame(tick);
    })(lt);
  }
  function holdOn(e) {
    if (phase !== "hold" || holding) return; if (e) e.preventDefault(); holding = true;
    var s = steps[si], hz = 440 * Math.pow(2, (s.midi - 69) / 12), t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o2.type = "sine"; o.frequency.value = hz; o2.frequency.value = hz * 2; lp.type = "lowpass"; lp.frequency.value = 1200;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.1); o.connect(lp); o2.connect(lp); lp.connect(g).connect(ctx.destination); o.start(); o2.start(); hum = { o: o, o2: o2, g: g };
  }
  function holdOff() {
    holding = false; if (!hum) return; var t = ctx.currentTime;
    hum.g.gain.cancelScheduledValues(t); hum.g.gain.setValueAtTime(hum.g.gain.value, t); hum.g.gain.linearRampToValueAtTime(0, t + 0.1); hum.o.stop(t + 0.12); hum.o2.stop(t + 0.12); hum = null;
  }
  btn.addEventListener("pointerdown", holdOn);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { btn.addEventListener(n, holdOff); });
  function demoHit(s) {
    cap = []; btn.dataset.t = Date.now();
    results[si] = { ok: true, demo: true }; ev("demo-hit", slug + "-" + si);
    var m = mine(); tool.classList.add("hit"); flood.classList.add("on"); m.style.setProperty("--mwd", 151); m.style.setProperty("--mwt", 1000);
    band(s); setSay("That's the note.", "The button sang it. With your mic on, it's your voice in the track.");
    afterStep(true);
  }

  /* line: play the singer + band up to the cut, words light up as they are sung */
  function playLine(s) {
    phase = "play"; tool.classList.remove("hit", "miss", "gold"); flood.classList.remove("on");
    var v = bufs["audio/hooks/" + s.file + "-vocal.mp3"], b = bufs["audio/hooks/" + s.file + "-backing.mp3"];
    var from = s.from || 0, dur = s.cut - from, t0 = ctx.currentTime + 0.08;
    var m = mine(); m.classList.remove("on", "gold"); m.style.removeProperty("--lean"); lineEl.querySelector(".slot").classList.remove("gone");
    words().forEach(function (w) { w.classList.remove("past"); });
    clip(v, from, dur, 1, t0); clip(b, from, dur, 0.6, t0);
    setBtn("Listen…", true); setSay(tries.length ? "Once more. Listen." : "Listen to the singer.", "The band stops before the last word.");
    var ws = words(), a = s.wordsAt || [], start = ctx.currentTime;
    cancelAnimationFrame(raf);
    (function tick() {
      var el = ctx.currentTime - t0 + from;
      ws.forEach(function (w, k) { var at = a[k] !== undefined ? a[k] : from + (k + 0.5) * (s.cut - from - 0.3) / ws.length; if (el >= at) w.classList.add("past"); });
      if (ctx.currentTime - t0 >= dur - 0.02) { gate(s); return; }
      raf = requestAnimationFrame(tick);
    })();
  }
  function playTone(s) {
    phase = "play"; var t0 = ctx.currentTime + 0.1; tone(s.midi, t0, 1.4, 0.24);
    var m = mine(); m.classList.remove("on", "gold"); m.style.removeProperty("--lean");
    setBtn("Listen…", true); setSay("Listen to the note.", "Then sing it back on “aah”, in any octave.");
    words()[0].classList.add("past"); words()[1].classList.remove("past");
    setTimeout(function () { words()[1].classList.add("past"); gate(s); }, 1650);
  }
  function gate(s) {
    if (micState !== "on") { breath(); holdGate(s); return; }
    breath(); phase = "listen"; listen = { t: 0, voiced: 0, last: 0, p: [], lt: performance.now() }; cap = []; capOn = true;
    tool.classList.add("listening");
    setBtn("Sing<br>“" + (s.k === "line" ? s.drop : "aah") + "”", true);
    setSay("Your turn. Sing “" + (s.k === "line" ? s.drop : "aah") + "”.", "Any octave. Humming works too.");
    cancelAnimationFrame(raf); setTimeout(function () { raf = requestAnimationFrame(listenTick); }, 120);
  }
  function listenTick(now) {
    var dt = Math.min(0.05, (now - listen.lt) / 1000 || 0.016); listen.lt = now; listen.t += dt;
    an.getFloatTimeDomainData(tbuf); var q = 0; for (var i = 0; i < tbuf.length; i += 2) q += tbuf[i] * tbuf[i];
    var r = Math.sqrt(q / (tbuf.length / 2)), w = Math.min(1, r * 10), m = mine();
    m.style.setProperty("--mwt", (150 + 850 * w).toFixed(0)); m.style.setProperty("--mwd", (25 + 120 * w).toFixed(0));
    tool.style.setProperty("--lv", w.toFixed(3));
    if (r > 0.012) { var f = yin(tbuf, ctx.sampleRate); if (f > 70 && f < 1100) { listen.p.push(f); listen.voiced += dt; listen.last = listen.t; lineEl.querySelector(".slot").classList.add("gone"); m.classList.add("on"); } }
    btn.style.setProperty("--hp", Math.min(1, listen.voiced / 0.8).toFixed(3));
    if (listen.voiced > 0.8 || (listen.voiced > 0.35 && listen.t - listen.last > 0.35) || listen.t > 6) { judge(); return; }
    raf = requestAnimationFrame(listenTick);
  }

  /* ---------- judging ---------- */
  function judge() {
    capOn = false; tool.classList.remove("listening"); tool.style.setProperty("--lv", 0); btn.style.setProperty("--hp", 0);
    var s = steps[si], p = listen.p;
    if (p.length < 6) { phase = "retry"; setBtn("Try<br>again"); setSay("We didn't hear you.", "Sing a bit louder or bring the phone closer. Humming counts."); ev("quiet", slug + "-" + si); return; }
    var d = p.map(function (f) { return offset(f, s.midi); }).sort(function (a, b) { return a - b; }), med = Math.round(d[d.length >> 1]);
    var hz = p.slice().sort(function (a, b) { return a - b; })[p.length >> 1];
    var abs = Math.abs(med), ok = abs <= (s.tol || 50) ? true : abs <= 100 ? "close" : false;
    tries.push(med);
    record({ ok: ok, cents: med });
    feedback(s, ok, med, hz);
  }
  function record(r) {
    if (cfg.practice) { results[si] = r; ev(r.ok === true ? "hit" : r.ok === "close" ? "close" : "miss", slug + "-" + si, { c: r.cents, n: tries.length }); return; }
    results[si] = r; ev(r.ok === true ? "hit" : r.ok === "close" ? "close" : "miss", slug + "-" + si, r.cents !== undefined ? { c: r.cents } : null);
  }
  function dir(med) { return med < 0 ? "low" : "high"; }
  function centsText(med) { var a = Math.abs(med); return a <= 5 ? "right on the note" : a + " cents " + dir(med); }
  function feedback(s, ok, med, hz) {
    var m = mine();
    if (ok === true || ok === "close") {
      tool.classList.add("hit"); if (Math.abs(med) <= 15) { tool.classList.add("gold"); m.classList.add("gold"); }
      flood.classList.add("on"); m.style.setProperty("--mwd", 151); m.style.setProperty("--mwt", 1000);
      band(s, hz);
      setSay(ok === true ? (Math.abs(med) <= 15 ? "Perfect. " : "On the note. ") + cap1(centsText(med)) + "." : "So close: " + centsText(med) + ".",
        ok === true ? (s.k === "line" ? "That was your voice in the track." : "That was your voice.") : "Less than a half step away. " + (med < 0 ? "Aim a touch higher." : "Aim a touch lower."));
    } else {
      tool.classList.add("miss"); m.style.setProperty("--lean", med < 0 ? 1 : -1); m.style.setProperty("--mwt", 260); m.style.setProperty("--mwd", 30);
      setSay(Math.abs(med) >= 300 ? (med < 0 ? "Quite a bit higher." : "Quite a bit lower.") : (med < 0 ? "A little higher." : "A little lower."), "You were " + Math.abs(med) + " cents " + dir(med) + ". 100 cents is one half step.");
    }
    if (cfg.practice) practiceHistory();
    afterStep(ok);
  }
  function cap1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  /* the band comes back and your own voice sits inside the track */
  function band(s, hz) {
    var t = ctx.currentTime + 0.03;
    cap = cap || [];
    if (s.k === "line") { var b = bufs["audio/hooks/" + s.file + "-backing.mp3"], v = bufs["audio/hooks/" + s.file + "-vocal.mp3"]; if (b) clip(b, s.cut, Math.min(2.6, b.duration - s.cut), 0.9, t); if (v) clip(v, s.cut, Math.min(2.6, v.duration - s.cut), 0.3, t); }
    if (cap.length) {
      var n = cap.reduce(function (a, c) { return a + c.length; }, 0), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0), o = 0, pk = 0, i;
      cap.forEach(function (c) { d.set(c, o); o += c.length; }); for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk > 0) for (i = 0; i < n; i++) d[i] *= 0.9 / pk;
      var sN = ctx.createBufferSource(), dl = ctx.createDelay(), fb = ctx.createGain(), g = out(0.75); sN.buffer = buf; dl.delayTime.value = 0.23; fb.gain.value = 0.3;
      sN.connect(g); sN.connect(dl); dl.connect(fb).connect(dl); dl.connect(g); sN.start(t + 0.5); playing.push(sN);
    }
    if (navigator.vibrate) try { navigator.vibrate([14, 40, 14]); } catch (e) {}
  }
  function afterStep(ok) {
    dots();
    if (cfg.practice) {
      phase = "retry"; setBtn(ok === true ? "Again" : "Try<br>again");
      if (tries.length >= 2 || ok === true) showResult(!tries.length);
      return;
    }
    if (si < steps.length - 1) { phase = "next"; setBtn("Next"); }
    else { phase = "done"; setBtn("Done", true); ev("done", slug, summaryProps()); setTimeout(function () { showResult(); }, 900); }
  }
  /* "Next" advances first, then plays */
  var origRun = run;
  run = function () { if (phase === "next") { si++; showStep(); phase = "idle"; } stopAll(); origRun(); };

  function practiceHistory() {
    var h = $("t-tries"); if (!h) return;
    h.hidden = false;
    h.innerHTML = tries.map(function (c, i) { var a = Math.abs(c), w = Math.max(4, 100 - Math.min(100, a / 3)); return '<li><span class="mono">Try ' + (i + 1) + "</span><b style=\"--w:" + w + '%"></b><span class="mono">' + (a <= 5 ? "on the note" : a + "¢ " + dir(c)) + "</span></li>"; }).join("");
  }

  /* ---------- listening pairs (no mic) ---------- */
  function playPair(s) {
    phase = "play"; pairEl.hidden = true; setBtn("Listen…", true); setSay("Two notes. Listen.", "Then pick the higher one.");
    var t = ctx.currentTime + 0.1, first = s.base, second = s.base + s.gap / 100 * (s.up ? 1 : -1);
    tone(first, t, 0.7, 0.22); tone(second, t + 0.95, 0.7, 0.22);
    setTimeout(function () { phase = "answer"; pairEl.hidden = false; setBtn("Play<br>again"); btn.disabled = false; phase = "answer"; setSay("Which one was higher?", ""); }, 1800);
  }
  btn.addEventListener("click", function () { if (phase === "answer") { var s = steps[si]; playPair(s); } });
  [].forEach.call(document.querySelectorAll("[data-pick]"), function (b) {
    b.addEventListener("click", function () {
      if (phase !== "answer") return; var s = steps[si], pick = b.getAttribute("data-pick"), right = (pick === "second") === !!s.up;
      record({ ok: right, gap: s.gap }); pairEl.hidden = true;
      if (right) { tool.classList.add("hit"); flood.classList.add("on"); setSay("Right.", "The " + (s.up ? "second" : "first") + " note was higher."); }
      else { tool.classList.add("miss"); setSay("Not this time.", "The " + (s.up ? "second" : "first") + " note was higher."); }
      afterStep(right);
    });
  });

  /* ---------- result ---------- */
  function summaryProps() {
    var sung = results.filter(function (r) { return r && r.cents !== undefined; }), pairs = results.filter(function (r) { return r && r.gap !== undefined; });
    var p = { sung: sung.length, landed: sung.filter(function (r) { return r.ok === true; }).length };
    if (sung.length) p.avg = Math.round(sung.reduce(function (a, r) { return a + Math.abs(r.cents); }, 0) / sung.length);
    if (pairs.length) p.ear = pairs.filter(function (r) { return r.ok === true; }).length + "/" + pairs.length;
    return p;
  }
  function band3(avg) { return avg < 25 ? 0 : avg <= 50 ? 1 : avg <= 100 ? 2 : 3; }
  function showResult(noMicOnly) {
    var head = $("t-rhead"), body = $("t-rbody");
    var demo = results.some(function (r) { return r && r.demo; });
    if (demo && !noMicOnly) noMicOnly = true;
    if (noMicOnly) {
      var pp = summaryProps(), rr = cfg.result || {}, ee = pp.ear ? parseInt(pp.ear, 10) : 0, nn = pp.ear ? parseInt(pp.ear.split("/")[1], 10) : 0;
      head.textContent = pp.ear ? "Your ear: " + pp.ear + " right. The button sang for you." : "Demo run: the button sang for you.";
      body.textContent = (pp.ear ? (ee >= nn - 1 ? rr.earGood : ee >= nn - 2 ? rr.earOk : rr.earLow) + " " : "") + "For your real score, allow the microphone and play again. It never leaves your device.";
    }
    else {
      var p = summaryProps(), r = cfg.result || {};
      if (cfg.practice) {
        var first = Math.abs(tries[0]), last = Math.abs(tries[tries.length - 1]);
        head.textContent = tries.length > 1 && last < first ? "From " + first + " to " + last + " cents in " + tries.length + " tries." : last <= 50 ? "On the note in " + tries.length + (tries.length > 1 ? " tries." : " try.") : "Keep going: " + last + " cents off.";
        body.textContent = r.practice || "";
      } else {
        var lines = [];
        if (p.ear) { var e = parseInt(p.ear, 10), n = parseInt(p.ear.split("/")[1], 10); lines.push("Your ear: " + p.ear + " right."); body.textContent = (e >= n - 1 ? r.earGood : e >= n - 2 ? r.earOk : r.earLow) + " "; }
        else body.textContent = "";
        if (p.sung) {
          lines.push(p.sung === 1 ? "Your voice: " + (p.avg <= 5 ? "right on the note." : p.avg + " cents off.") : p.landed + " of " + p.sung + " on the note · average " + p.avg + " cents off.");
          body.textContent += (r.bands || [])[band3(p.avg)] || "";
        }
        head.textContent = lines.join(" ");
      }
    }
    resEl.hidden = false;
    try { resEl.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    if (!showResult.seen) { showResult.seen = true; ev("result", slug); }
  }

  /* ---------- waitlist + secondary actions ---------- */
  function joinList(form) {
    var input = form.querySelector("input[type=email]"), note = form.parentNode.querySelector(".wlnote"), v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { note.textContent = "That email looks off. Try again?"; input.focus(); return; }
    ev("waitlist", slug, { email: v.slice(0, 120).toLowerCase(), from: form.getAttribute("data-from") || "page", res: summaryProps() });
    form.hidden = true;
    note.textContent = live ? "You're on the list. One email on launch day." : "Preview only: nothing was sent. On the live site this joins the list.";
  }
  [].forEach.call(document.querySelectorAll("form.wl"), function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); joinList(f); }); });
  [].forEach.call(document.querySelectorAll("[data-ev]"), function (a) { a.addEventListener("click", function () { ev(a.getAttribute("data-ev"), slug); }); });
  var share = $("t-share");
  if (share) share.addEventListener("click", function () {
    ev("share", slug); var url = location.href.split("?")[0] + "?src=friend", text = cfg.shareText || "Can you finish this line?";
    if (navigator.share) { navigator.share({ title: document.title, text: text, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { share.textContent = "Link copied"; });
  });

  showStep();
})();
