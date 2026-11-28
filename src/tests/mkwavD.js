// fake mics with the groove leaking in from the speaker: hats on 8ths + snare on 2/4 at 95 bpm, about as loud as the voice
const fs=require('fs');const SR=48000; const LVL=+(process.env.LVL||0.6);
function wav(name,f){const N=SR*40;const d=new Int16Array(N);for(let i=0;i<N;i++)d[i]=Math.max(-32767,Math.min(32767,f(i/SR)*32767));const b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);Buffer.from(d.buffer).copy(b,44);fs.writeFileSync(name,b);}
const T=60/95; let lp=0;
function drums(t){const k=Math.floor(t/(T/2)), dt=t-k*T/2, snare=(k%4===2); const env=Math.exp(-dt/(snare?0.09:0.03)); let n=Math.random()*2-1; if(!snare){const hp=n-lp; lp=n; n=hp;} return LVL*(snare?0.22:0.12)*env*n;}
function mk(name, midi){let ph=0;wav(name,t=>{let v=0; const c=(t-2.5)%2.2; if(!(t<2.5||c>1.4)){const f=440*2**((midi-69)/12)*2**(25*Math.sin(2*Math.PI*5.5*t)/1200);ph+=2*Math.PI*f/SR;let s=0;for(let k=1;k<14;k++)s+=Math.sin(k*ph)/k;v=0.12*s*Math.min(1,c/0.03);} return v+drums(t)+(Math.random()-.5)*0.003;});}
mk('rightD.wav',57); mk('closeD.wav',58.2); mk('wrongD.wav',60);
if(process.env.ONLY){ wav('drumsOnly.wav',t=>drums(t)+(Math.random()-.5)*0.003); }
