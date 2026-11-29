const { chromium } = require('playwright');
const URL=process.env.SIH_URL||'http://localhost:8765/index.html?debug';
async function run(f, preset, rounds){
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+__dirname+'/'+f,'--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(([t, n]) => { try { localStorage.clear(); localStorage.setItem('sih-set', n); if(t) localStorage.setItem('sih-tonic',t); } catch(e){} }, [preset, process.env.NIGHT || '1']);
  await p.goto(URL); await p.click('#btnPlay');
  const tClick=Date.now(); await p.waitForFunction(()=>window.__sih.state()==='play',null,{timeout:8000}); console.log(f,'music starts after',(Date.now()-tClick)+'ms');
  for(let r=0;r<rounds;r++){
    const t0=Date.now(); await p.waitForFunction(()=>window.__sih.state()==='done',null,{timeout:30000}).catch(()=>{});
    await p.waitForTimeout(700);
    const cls=await p.getAttribute('#s-play','class'), vt=await p.textContent('#vt'), vs=await p.textContent('#vstreak');
    console.log(f,'round',r+1,'→',vt,'|',cls,'|',vs,'| t=',((Date.now()-t0)/1000).toFixed(1));
    await p.screenshot({path:`shot-${f}-${r+1}.png`});
    if(r<rounds-1) { if(await p.isVisible('#btnMoveOn')) await p.click('#btnMoveOn'); else await p.click('#btnNext'); }
  }
  if(rounds===5){ if(await p.isVisible('#btnMoveOn')) await p.click('#btnMoveOn'); else await p.click('#btnNext'); await p.waitForTimeout(1500); await p.screenshot({path:'shot-sum.png'}); console.log('finale button visible:', await p.isVisible('#btnFinale')); if(process.env.FINALE){ await p.click('#btnFinale'); await p.waitForFunction(()=>!document.querySelector('#s-sum').hidden && window.__sih.state()==='done' && window.__sih.log().length>=9,null,{timeout:40000}); await p.waitForTimeout(500); await p.screenshot({path:'shot-fin.png'}); } }
  console.log(f,'tonic',await p.evaluate(()=>window.__sih.tonic()));console.log(f,'log',JSON.stringify(await p.evaluate(()=>window.__sih.log())),'errs',errs.join(';'));
  await b.close();
}
(async()=>{ const which=process.argv[2]||'all';
  if(which==='all'||which==='right') await run('right.wav','57',2);
  if(which==='set') await run('right.wav','57',5);
  if(which==='all'||which==='close') await run('close.wav','57',1);
  if(which==='all'||which==='wrong') await run('wrong.wav','57',1);
  if(which==='all'||which==='hum') { await run('rightg.wav',null,2); }
  if(which==='donly') { await run('drumsOnly.wav','57',1); }
  if(which==='drums') { await run('rightD.wav','57',2); await run('closeD.wav','57',1); await run('wrongD.wav','57',1); }
})();
