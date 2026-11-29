// Tour flow: Garage set 1 + set 2 (chorus Headliner) -> "Garage done" -> tour pass (fake door) -> close X.
// node tour-e2e.js garage | arena | daily     (serve the repo root on :8765 first; uses right.wav as the mic)
const { chromium } = require('playwright');
const BASE = process.env.SIH_URL || 'http://localhost:8765/index.html';
async function open(q) {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + __dirname + '/right.wav', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { try { if (!sessionStorage.getItem('k')) { localStorage.clear(); localStorage.setItem('sih-tonic', '57'); sessionStorage.setItem('k', '1'); } } catch (e) {} });
  await p.goto(BASE + '?debug' + q); return { b, p, errs };
}
const vis = (p, s) => p.isVisible(s);
async function playSet(p, tag) {
  const set = await p.evaluate(() => window.__sih.set()); console.log(tag, 'set', set.join(' '));
  for (let r = 0; r < set.length; r++) {
    if (String(set[r]).startsWith('c:')) { await p.waitForFunction(() => !document.querySelector('#s-sum').hidden, null, { timeout: 45000 }); console.log(tag, 'chorus done', await p.evaluate(() => window.__sih.log().slice(-4).map(x => x.split(' | ').slice(0, 2).join(' ')).join(', '))); break; }
    await p.waitForFunction(() => window.__sih.state() === 'done', null, { timeout: 40000 }); await p.waitForTimeout(500);
    console.log(tag, r + 1, set[r], (await p.textContent('#psub')), '→', await p.textContent('#vt'));
    if (await vis(p, '#btnMoveOn')) await p.click('#btnMoveOn'); else await p.click('#btnNext');
  }
  await p.waitForFunction(() => !document.querySelector('#s-sum').hidden, null, { timeout: 15000 });
  console.log(tag, 'summary:', await p.textContent('#sumLbl'), '|', await p.textContent('#sumH'), '| next:', await p.textContent('#btnMore'), '| tour:', await p.textContent('#sumTour'));
}
(async () => { const which = process.argv[2] || 'garage';
  if (which === 'garage') { const { b, p, errs } = await open('');
    await p.click('#btnPlay'); await playSet(p, 'G1'); await p.screenshot({ path: 'shot-g1-sum.png' });
    await p.click('#btnMore'); await playSet(p, 'G2'); await p.screenshot({ path: 'shot-g2-sum.png' });
    await p.waitForSelector('#s-pay:not([hidden])', { timeout: 12000 }); console.log('paywall auto-opened, variant', await p.evaluate(() => localStorage.getItem('sih-ab')));
    await p.screenshot({ path: 'shot-pay.png' }); await p.click('#btnPayX'); console.log('after X, summary visible:', await vis(p, '#s-sum'));
    await p.click('#btnMore'); console.log('On to the Bar opens pay:', await vis(p, '#s-pay')); await p.click('#btnPayGo'); console.log('door:', await vis(p, '#payDoor')); await p.click('#btnDoorOk');
    await p.click('#lnkDone'); console.log('landing play label:', await p.textContent('#playTxt'));
    console.log('events', JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem('sih-ev'))))); console.log('errs', errs); await b.close(); }
  if (which === 'arena' || which === 'theater' || which === 'bar' || which === 'club') { const { b, p, errs } = await open('&tour=all&venue=' + which);
    await p.click('#btnPlay'); await p.waitForTimeout(9000); await playSet(p, which); await p.screenshot({ path: 'shot-' + which + '-sum.png' }); console.log('errs', errs); await b.close(); }
  if (which === 'daily') { const { b, p, errs } = await open('&daily');
    console.log('landing daily btn:', await p.textContent('#btnDaily')); await p.click('#btnPlay');
    for (let i = 0; i < 4; i++) { await p.waitForFunction(() => window.__sih.state() === 'done', null, { timeout: 40000 }); await p.waitForTimeout(400);
      if (!(await vis(p, '#s-play'))) break; console.log('daily try', i + 1, await p.textContent('#vt'), '|', await p.textContent('#vp'), '| next:', await p.textContent('#btnNext'));
      const mode = await p.getAttribute('#btnNext', 'data-mode'); await p.click('#btnNext'); if (mode === 'daily') break; }
    await p.waitForSelector('#s-daily:not([hidden])', { timeout: 8000 }); await p.waitForTimeout(1500);
    console.log('daily:', await p.textContent('#dLbl'), '|', await p.textContent('#dH'), '|', await p.textContent('#dWord'), '|', await p.textContent('#dP'), '|', await p.textContent('#dStat'));
    await p.screenshot({ path: 'shot-daily.png' }); await p.click('#lnkDBack'); console.log('landing daily btn after:', await p.textContent('#btnDaily')); console.log('errs', errs); await b.close(); }
})();
