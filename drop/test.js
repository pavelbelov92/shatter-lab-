const E = require("./engine.js"); const SR = 48000, FR = 2048;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return s - 3; };
const hz = m => 440 * 2 ** ((m - 69) / 12);
// score: [[midi or null(rest), seconds], ...]; scoop = cents below at onset gliding up over 150ms
let opts_sd=0.15;function sing(score, o = {}) { const { vib = 35, scoop = 0, amp = 0.12, noise = 0, sd = 0.15 } = o; opts_sd = sd;
  const total = score.reduce((s, x) => s + x[1], 0), N = Math.ceil(total * SR), out = new Float32Array(N); let ph = 0, i = 0;
  for (const [m, dur] of score) { const n = Math.round(dur * SR);
    for (let k = 0; k < n && i < N; k++, i++) { const t = k / SR; if (m == null) { out[i] = noise * gauss(); continue; }
      const f = hz(m) * 2 ** ((vib * Math.sin(2 * Math.PI * 5.5 * t) - scoop * Math.max(0, 1 - t / (opts_sd||0.15))) / 1200); ph += 2 * Math.PI * f / SR; let s = 0;
      for (let h = 1; h < 16; h++) s += Math.sin(h * ph) / h; out[i] = amp * s * (o.dip ? Math.max(0.2, Math.min(1, t / 0.06) * Math.min(1, (dur - t) / 0.06)) : Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.03)) + noise * gauss(); } }
  return out;
}
function run(sig) { const sg = new E.Segmenter(); for (let s = 0; s + FR <= sig.length; s += FR) sg.push(sg.analyse(sig.subarray(s, s + FR), SR), s / SR, s); sg.close(); return sg.notes; }
let pass = 0, tot = 0;
function T(name, score, target, expect, opts = {}, tol = 75) {
  const notes = run(sing(score, opts)), j = E.judge(notes, target.map(m => m * 100), tol);
  const got = (j.ok ? (j.gold ? "gold" : "hit") : "miss"); const ok = got === expect; tot++; if (ok) pass++;
  console.log(`${ok ? "OK  " : "FAIL"} ${name.padEnd(52)} ${got.padEnd(5)} notes=${notes.map(n => E.nameOf(n.cents / 100) + (n.cents % 100 > 50 ? "" : "")).join(" ")} ${j.per ? "off=" + j.per.map(p => Math.round(p.off)).join(",") : j.reason}`);
}
const R = [null, 0.3];
T("1 нота, сразу точно (C4)", [R, [60, 1.0], R], [60], "gold");
T("1 нота, мужчина октавой ниже", [R, [48, 1.0], R], [60], "gold");
T("1 нота, естественный «подъезд» 0,15 с", [R, [60, 1.0], R], [60], "gold", { scoop: 120 });
T("1 нота, медленно подползает 0,5 с снизу", [R, [60, 1.2], R], [60], "hit", { scoop: 150, sd: 0.5 });
T("1 нота, мимо на полтона", [R, [61, 1.0], R], [60], "miss");
T("широкий допуск: два полутона — попадание без Gold", [R, [62, 1.0], R], [60], "hit", { vib: 0 }, 250);
T("обычный допуск: 70 центов — попадание без Gold", [R, [60.7, 1.0], R], [60], "hit", { vib: 0 });
T("1 нота, сирена снизу и остановка на цели", [R, ...Array.from({ length: 12 }, (_, k) => [55 + k * 0.5, 0.12]), [60, 0.8], R], [60], "hit");
T("1 нота, сирена без остановки через цель", [R, ...Array.from({ length: 24 }, (_, k) => [55 + k * 0.5, 0.1]), R], [60], "miss");
T("2 ноты ti-do (B3→C4), точно", [R, [59, 0.5], [60, 0.7], R], [59, 60], "gold");
T("2 ноты, вся фраза октавой ниже", [R, [47, 0.5], [48, 0.7], R], [59, 60], "gold");
T("2 ноты, вторая не в ту сторону (G3→C4 вместо G3→C3? )", [R, [55, 0.5], [48, 0.7], R], [55, 60], "miss");
T("2 ноты, скачок кварты вверх, точно (G3→C4)", [R, [55, 0.5], [60, 0.7], R], [55, 60], "gold");
T("2 ноты, интервал верный, но вторая нота съехала", [R, [55, 0.5], [61, 0.7], R], [55, 60], "miss");
T("3 ноты хука E-D-C, точно, с паузами", [R, [64, 0.4], [null, 0.1], [62, 0.4], [null, 0.1], [60, 0.7], R], [64, 62, 60], "gold");
T("3 ноты хука легато без пауз", [R, [64, 0.4], [62, 0.4], [60, 0.7], R], [64, 62, 60], "gold");
T("3 ноты хука, порядок перепутан D-E-C", [R, [62, 0.4], [64, 0.4], [60, 0.7], R], [64, 62, 60], "miss");
T("3 ноты, мычание тихо + шум комнаты", [R, [64, 0.4], [62, 0.4], [60, 0.7], R], [64, 62, 60], "gold", { amp: 0.05, noise: 0.004 });
T("2 ноты полутоном легато (B3→C4)", [R, [59, 0.5], [60, 0.7], R], [59, 60], "gold");
T("2 одинаковые ноты «на-на» без паузы, с провалом громкости", [R, [62, 0.45], [62, 0.6], R], [62, 62], "gold", { dip: true });
T("2 одинаковые ноты, нужна вторая выше, спел ровно", [R, [62, 0.45], [62, 0.6], R], [62, 64], "miss", { dip: true });
T("1 нота с сильным вибрато ±60", [R, [60, 1.0], R], [60], "gold", { vib: 60 });
T("1 нота, только молчание", [[null, 2]], [60], "miss");
console.log(`Итого: ${pass}/${tot}`);
if (pass !== tot) process.exitCode = 1;
