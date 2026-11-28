const D = require("./detector.js");
const SR = 48000;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return s - 3; };
function voice(n, f0fn, amp = 0.15) { // harmonic voice with formant-ish rolloff
  const out = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = f0fn(t); if (!f) { continue; }
    ph += 2 * Math.PI * f / SR; let s = 0;
    for (let k = 1; k <= 25 && k * f < 8000; k++) { const fk = k * f; const fm = Math.exp(-((fk - 700) ** 2) / (2 * 300 ** 2)) + 0.6 * Math.exp(-((fk - 1200) ** 2) / (2 * 400 ** 2)) + 0.25; s += Math.sin(k * ph) * fm / k; }
    out[i] = amp * s * Math.min(1, t / 0.05) + amp * 0.03 * gauss();
  }
  return out;
}
function pink(n, amp) { const o = new Float32Array(n); let b0=0,b1=0,b2=0; for (let i=0;i<n;i++){const w=gauss()*0.3; b0=0.99765*b0+w*0.0990460; b1=0.96300*b1+w*0.2965164; b2=0.57000*b2+w*1.0526913; o[i]=amp*(b0+b1+b2+w*0.1848);} return o; }
function breath(n, amp) { const o = new Float32Array(n); let y=0, z=0; for (let i=0;i<n;i++){ const w=gauss(); y=0.7*y+0.3*w; z = w - y; o[i]=amp*(0.6*z+0.4*w)*(0.7+0.3*Math.sin(i/SR*3)); } return o; } // broadband hiss
function claps(n, amp, every = 0.35) { const o = new Float32Array(n); for (let i=0;i<n;i++){ const t=(i/SR)%every; o[i] = amp*gauss()*Math.exp(-t/0.012); } return o; }
const mix = (...xs) => { const n = Math.max(...xs.map(x=>x.length)); const o = new Float32Array(n); for (const x of xs) for (let i=0;i<x.length;i++) o[i]+=x[i]; return o; };
const rmsArr = a => Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
const scaleTo = (a, r) => { const k = r / rmsArr(a); return a.map(x => x*k); };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const vib = (base, depth = 40, rate = 5.5, scoop = 150) => t => base * 2 ** ((depth * Math.sin(2*Math.PI*rate*t) - scoop * Math.max(0, 1 - t/0.2) + 8*Math.sin(t*1.3)) / 1200);

function run(name, sig, target, tol = 75, floor = 0.002, expect) {
  const tr = new D.Tracker({ tolerance: tol }); tr.setNoiseFloor(floor); tr.reset(target);
  let breakT = null, reasons = {};
  for (let s = 0; s + 2048 <= sig.length; s += 800) {
    const r = tr.push(sig.subarray(s, s + 2048), SR, (s / SR) * 1000);
    reasons[r.reason] = (reasons[r.reason] || 0) + 1;
    if (r.broken && breakT == null) breakT = s / SR;
  }
  const ok = (breakT != null) === expect;
  console.log(`${ok ? "OK  " : "FAIL"} ${name.padEnd(48)} ${breakT != null ? "разбил за " + breakT.toFixed(2) + "s" : "не разбил"}  ${JSON.stringify(reasons)}`);
  return ok;
}
const N = SR * 4; let pass = 0, total = 0; const t = (...a) => { total++; if (run(...a)) pass++; };
const A4 = 69;
t("Женский A4, вибрато ±40", voice(N, vib(hz(69))), A4, 75, 0.002, true);
t("Женский A4, вибрато ±80 (сильное)", voice(N, vib(hz(69), 80)), A4, 50, 0.002, true);
t("Мужской A3 (октава ниже)", voice(N, vib(hz(57))), A4, 75, 0.002, true);
t("Мужской A2 (низкий бас, 110 Гц)", voice(N, vib(hz(45))), A4, 75, 0.002, true);
t("Мужской E2 82 Гц, цель E", voice(N, vib(hz(40))), 64, 75, 0.002, true);
t("Детский/высокий A5 880 Гц", voice(N, vib(hz(81))), A4, 75, 0.002, true);
t("Мимо на 100 центов (A#), допуск 75", voice(N, vib(hz(70))), A4, 75, 0.002, false);
t("Мимо на 60 центов, допуск 75 → бьёт", voice(N, vib(hz(69.6))), A4, 75, 0.002, true);
t("Мимо на 60 центов, допуск 50 → нет", voice(N, vib(hz(69.6))), A4, 50, 0.002, false);
t("Сирена: проезд через ноту за 2 с", voice(N, tt => hz(64 + 5 * tt)), A4, 75, 0.002, false);
t("Дутьё в микрофон (громкий шум)", breath(N, 0.3), A4, 75, 0.002, false);
t("Хлопки", claps(N, 0.5), A4, 75, 0.002, false);
t("Шумная комната, только шум", pink(N, 0.05), A4, 75, 0.002, false);
const room = pink(N, 1);
t("Голос + шум комнаты (голос громче на 10 дБ)", mix(scaleTo(voice(N, vib(hz(57))), 0.1), scaleTo(room, 0.032)), A4, 75, 0.03, true);
t("Голос + шум комнаты (голос громче на 6 дБ)", mix(scaleTo(voice(N, vib(hz(57))), 0.1), scaleTo(room, 0.05)), A4, 75, 0.05, true);
const crowd = mix(...[50, 55, 62, 66].map((m, i) => scaleTo(voice(N, tt => hz(m + 3*Math.sin(tt*(0.7+i*0.4)+i))), 0.03)));
t("Фоновые разговоры на других нотах (без игрока)", crowd, A4, 75, 0.01, false);
t("Игрок + разговоры (4 голоса, тише на 4 дБ)", mix(scaleTo(voice(N, vib(hz(57))), 0.1), crowd), A4, 75, 0.02, true);
t("Свист/чистый тон на цели", (() => { const o=new Float32Array(N); for(let i=0;i<N;i++) o[i]=0.1*Math.sin(2*Math.PI*880*i/SR); return o; })(), A4, 75, 0.002, true);
// random-target false-positive sweep on noises
let fp = 0, runs = 0;
for (let m = 60; m < 72; m++) for (const sig of [breath(N, 0.3), claps(N, 0.5), pink(N, 0.08)]) {
  const tr = new D.Tracker(); tr.setNoiseFloor(0.002); tr.reset(m); runs++;
  for (let s = 0; s + 2048 <= sig.length; s += 800) if (tr.push(sig.subarray(s, s+2048), SR, s/SR*1000).broken) { fp++; break; }
}
console.log(`\nЛожные срабатывания на шум/дутьё/хлопки по 12 нотам: ${fp} из ${runs}`);
console.log(`Итого сценариев: ${pass}/${total}`);
const crowd2 = mix(...[50, 55, 62, 66].map((m, i) => scaleTo(voice(N, tt => hz(m + 3*Math.sin(tt*(0.7+i*0.4)+i))), 0.015)));
total++; if (run("Игрок + разговоры (тише на 10 дБ)", mix(scaleTo(voice(N, vib(hz(57))), 0.1), crowd2), A4, 75, 0.02, true)) pass++;
console.log(`Итого: ${pass}/${total}`);
