const { chromium } = require('playwright'); const fs=require('fs');
const L=(f)=>['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+__dirname+'/'+f,'--autoplay-policy=no-user-gesture-required'];
const U='http://localhost:8765/index.html?debug';
async function page(b){const p=await b.newPage({viewport:{width:390,height:844}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.errs=errs; return p;}
const done=p=>p.waitForFunction(()=>window.__sih.state()==='done',null,{timeout:40000});
(async()=>{
  // 1) friend challenge: friend landed Paper Lanterns 40 cents off; we sing A3 = dead on
  let b=await chromium.launch({args:L('right.wav')}); let p=await page(b);
  await p.goto(U+'&vs=1&song=paper-lanterns&k=s&o=40&sh=0'); console.log('landing:', (await p.textContent('#s-land .lead')).slice(0,60));
  await p.click('#btnPlay'); await done(p); await p.waitForTimeout(800);
  console.log('vs:', await p.isVisible('#vs'), '|', await p.textContent('#vsT'), '|', await p.textContent('#vsP')); await p.waitForTimeout(1500); await p.screenshot({path:'b-vs.png'});
  await p.click('#btnDuet'); await p.waitForTimeout(500); console.log('errs', p.errs.join(';')); await b.close();
  // 2) then / now: miss Paper Lanterns with C4, try again
  b=await chromium.launch({args:L('wrong.wav')}); p=await page(b);
  await p.goto(U+'&song=paper-lanterns'); await p.click('#btnPlay'); await done(p); await p.waitForTimeout(600);
  console.log('miss text:', await p.textContent('#vp'), '| button:', await p.textContent('#btnNext'), '| then shown:', await p.isVisible('#thennow'));
  await p.click('#btnNext'); await p.waitForFunction(()=>window.__sih.state()!=='done'); await done(p); await p.waitForTimeout(600);
  console.log('then/now:', await p.isVisible('#thennow'), '|', await p.textContent('#thenTxt')); await p.screenshot({path:'b-then.png'});
  await p.click('#btnThen'); await p.waitForTimeout(300); console.log('errs', p.errs.join(';')); await b.close();
  // 3) clip from the summary
  b=await chromium.launch({args:L('right.wav')}); p=await page(b);
  await p.goto(U); await p.click('#btnPlay');
  for(let r=0;r<5;r++){ await done(p); await p.waitForTimeout(700); if(await p.isVisible('#btnMoveOn')) await p.click('#btnMoveOn'); else await p.click('#btnNext'); if(r<4) await p.waitForFunction(()=>window.__sih.state()!=='done'); }
  await p.waitForFunction(()=>!document.querySelector('#s-sum').hidden,null,{timeout:10000}); await p.waitForTimeout(800);
  console.log('clip button:', await p.isVisible('#btnClip')); await p.screenshot({path:'b-sum.png'});
  const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null); await p.click('#btnClip'); const d=await dl;
  if(d){ await d.saveAs(__dirname+'/clip.webm'); console.log('clip saved', d.suggestedFilename()); } else console.log('no download');
  console.log('errs', p.errs.join(';')); await b.close();
})();
