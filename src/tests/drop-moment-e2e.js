// drop moment screens: singer sings (slot blinks) → your turn (outlined word) → voice fills → result
// node drop-moment-e2e.js [prefix]   (serve the repo root on :8765 first)
const { chromium } = require('playwright');
const BASE = process.env.SIH_URL || 'http://localhost:8765/index.html';
const pre = process.argv[2] || 'shot-dm';
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + __dirname + '/' + (process.env.WAV || 'right.wav'), '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(SET => { try { if (!sessionStorage.getItem('k')) { localStorage.clear(); localStorage.setItem('sih-tonic', '57'); localStorage.setItem('sih-landed', '1'); localStorage.setItem('sih-set', SET); if (SET > '2') localStorage.setItem('sih-pass', '1'); localStorage.setItem('sih-heard-h1', '1'); sessionStorage.setItem('k', '1'); } } catch (e) {} }, process.env.SET || '1');
  await p.goto(BASE + '?debug'); await p.click('#btnPlay');
  await p.waitForFunction(() => window.__sih.state() === 'play', null, { timeout: 20000 });
  await p.waitForFunction(() => document.querySelectorAll('#lyric .w.on').length >= 2, null, { timeout: 20000 }).catch(() => {});
  await p.screenshot({ path: pre + '-1-singer.png' });
  await p.waitForFunction(() => window.__sih.state() === 'listen', null, { timeout: 20000 });
  await p.waitForTimeout(150); await p.screenshot({ path: pre + '-2-turn.png' });
  await p.waitForTimeout(700); await p.screenshot({ path: pre + '-3-voice.png' });
  await p.waitForFunction(() => window.__sih.state() === 'done', null, { timeout: 20000 });
  await p.waitForTimeout(600); await p.screenshot({ path: pre + '-4-result.png' });
  console.log('result', await p.textContent('#vt'), 'errs', errs); await b.close();
})();
