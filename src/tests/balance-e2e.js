// 1.12 balance checks (serve the repo root on :8765 first; uses right.wav as the mic)
// node balance-e2e.js garage | week | check | check2 | venues | gold
const { chromium } = require('playwright');
const BASE = process.env.SIH_URL || 'http://localhost:8765/index.html';
async function open(q, seed = {}) {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + __dirname + '/right.wav', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(seed => { try { if (!sessionStorage.getItem('k')) { localStorage.clear(); localStorage.setItem('sih-tonic', '57'); for (const k in seed) localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k])); sessionStorage.setItem('k', '1'); } } catch (e) {} }, seed);
  await p.goto(BASE + '?debug' + q); return { b, p, errs };
}
const vis = (p, s) => p.isVisible(s);
async function lines(p, tag, done) { // play until done() is true; one result per line, skip retries
  for (let i = 0; i < 40; i++) {
    await p.waitForFunction(d => window.__sih.state() === 'done' || eval(d), done.toString().replace(/^\(\) => /, ''), { timeout: 45000 });
    if (await p.evaluate(done)) return;
    await p.waitForTimeout(300);
    console.log(tag, (await p.textContent('#ptitle')), '|', await p.textContent('#psub'), '|', (await p.textContent('#lyric')).trim(), '→', await p.textContent('#vt'), '| next:', await p.textContent('#btnNext'));
    const retry = await p.evaluate(() => /again|close/.test(document.querySelector('#btnNext').dataset.mode || ''));
    if (retry && await vis(p, '#btnMoveOn')) await p.click('#btnMoveOn'); else if (await vis(p, '#btnNext')) await p.click('#btnNext');
    await p.waitForFunction(() => window.__sih.state() !== 'done' || !document.querySelector('#s-play').hidden === false, null, { timeout: 8000 }).catch(() => {});
  }
}
const day = () => Math.round((new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - new Date(2026, 10, 29)) / 864e5) + 1;
const week = () => { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Math.round((d - new Date(2026, 10, 23)) / 6048e5); };
(async () => { const which = process.argv[2] || 'garage';
  if (which === 'garage') { const { b, p, errs } = await open('');
    await p.click('#btnPlay'); await lines(p, 'G1', () => !document.querySelector('#s-sum').hidden);
    console.log('G1 summary', await p.textContent('#sumH'), '| next:', await p.textContent('#btnMore'));
    await p.click('#btnMore'); await lines(p, 'G2', () => !document.querySelector('#s-sum').hidden || !document.querySelector('#s-pay').hidden);
    await p.waitForTimeout(9000);
    console.log('G2 summary', await p.textContent('#sumH'), '| next:', await p.textContent('#btnMore'), '| link:', await p.textContent('#lnkReplay'), '| pay open:', await vis(p, '#s-pay'), '| paylater:', await p.evaluate(() => localStorage.getItem('sih-paylater')));
    await p.screenshot({ path: 'shot-bal-garage.png' }); console.log('errs', errs); await b.close(); }
  if (which === 'week') { const { b, p, errs } = await open('', { 'sih-landed': '1', 'sih-set': '2', 'sih-gdone': '1', 'sih-fans': '480', 'sih-week': { w: week(), d: [day() - 2, day() - 1], mic: 0 } });
    console.log('home week:', await p.textContent('#wTxt'), '| mic btn:', await vis(p, '#btnMic'), '| check btn:', await vis(p, '#btnCheck'));
    await p.screenshot({ path: 'shot-bal-home-2of3.png' });
    await p.evaluate(w => { localStorage.setItem('sih-week', JSON.stringify(w)); }, { w: week(), d: [day() - 2, day() - 1, day()], mic: 0 }); await p.evaluate(() => window.__sih.home && window.__sih.home());
    await p.reload(); await p.waitForTimeout(800);
    console.log('home week:', await p.textContent('#wTxt'), '| mic btn:', await vis(p, '#btnMic'));
    await p.screenshot({ path: 'shot-bal-home-open.png' });
    await p.click('#btnMic'); await lines(p, 'MIC', () => !document.querySelector('#s-sum').hidden);
    console.log('MIC summary', await p.textContent('#sumLbl'), '|', await p.textContent('#sumH'), '| next:', await p.textContent('#btnMore'));
    await p.screenshot({ path: 'shot-bal-mic-sum.png' });
    await p.click('#btnMore'); await p.waitForTimeout(600); console.log('home after:', await p.textContent('#wTxt'), '| mic btn:', await vis(p, '#btnMic'));
    console.log('errs', errs); await b.close(); }
  if (which === 'check' || which === 'check2') { const seed = { 'sih-landed': '1', 'sih-set': '2', 'sih-gdone': '1', 'sih-fans': '480' }; if (which === 'check2') seed['sih-check'] = [{ day: day() - 8, c: 230 }];
    const { b, p, errs } = await open('', seed);
    console.log('check btn:', await vis(p, '#btnCheck'), await p.textContent('#btnCheck')); await p.click('#btnCheck');
    await lines(p, 'CHK', () => !document.querySelector('#s-check').hidden);
    await p.waitForTimeout(500); console.log('check:', await p.textContent('#cLbl'), '|', await p.textContent('#cH'), '|', await p.textContent('#cP'), '| again:', await vis(p, '#btnCheckAgain'), '| saved:', await p.evaluate(() => localStorage.getItem('sih-check')));
    await p.screenshot({ path: 'shot-bal-' + which + '.png' }); await p.click('#btnCHome'); await p.waitForTimeout(500); console.log('check btn after:', await vis(p, '#btnCheck'));
    console.log('errs', errs); await b.close(); }
  if (which === 'venues') { for (const n of [3, 4, 5, 6]) { const { b, p, errs } = await open('', { 'sih-landed': '1', 'sih-set': String(n), 'sih-pass': '1', 'sih-gdone': '1' });
      console.log('--- set', n, await p.textContent('#playTxt')); await p.click('#btnPlay'); await p.waitForTimeout(3000);
      console.log('set', (await p.evaluate(() => window.__sih.set())).join(' '));
      await lines(p, 'S' + n, () => !document.querySelector('#s-sum').hidden || !document.querySelector('#s-pay').hidden);
      console.log('summary', await p.textContent('#sumLbl'), '|', await p.textContent('#sumH'), '| next:', await p.textContent('#btnMore'));
      const log = await p.evaluate(() => window.__sih.log ? window.__sih.log() : ''); console.log(String(log).split('\n').map(l => l.split(' | ').filter(x => /^(l|h|q)\d|^need|^sang/.test(x)).join(' ')).join('\n'));
      console.log('errs', errs); await b.close(); } }
  if (which === 'gold') { const r = Array.from({ length: 14 }, () => ({ o: 12, ok: 1, p: 0, st: 0 }));
    const { b, p, errs } = await open('', { 'sih-landed': '1', 'sih-set': '1', 'sih-gdone': '1', 'sih-ear': { d: {}, r } });
    await p.click('#btnPlay'); await p.waitForFunction(() => document.querySelector('#toast').textContent, null, { timeout: 15000 }).catch(() => {}); console.log('toast:', await p.textContent('#toast'), '| stored:', await p.evaluate(() => localStorage.getItem('sih-goldtol')));
    console.log('errs', errs); await b.close(); }
})();
