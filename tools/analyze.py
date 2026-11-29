# analyze.py <sepdir> <nsyll_line>  : find last sung line, its final held note, the drop onset and a clip window
import sys, json, numpy as np, librosa, soundfile as sf
d=sys.argv[1]; ns=int(sys.argv[2])
y,sr=librosa.load(f"{d}/tuned.wav",sr=22050); hop=220
f0,v,_=librosa.pyin(y,fmin=70,fmax=900,sr=sr,frame_length=2048,hop_length=hop)
t=np.arange(len(f0))*hop/sr; m=69+12*np.log2(f0/440)
rms=librosa.feature.rms(y=y,frame_length=2048,hop_length=hop)[0][:len(m)]
on=librosa.onset.onset_detect(y=y,sr=sr,units='time',backtrack=False,hop_length=hop)
# notes
notes=[];i=0;n=len(m)
while i<n:
    if np.isnan(m[i]): i+=1; continue
    j=i
    while j<n and not np.isnan(m[j]) and abs(m[j]-np.median(m[i:j+1]))<0.6: j+=1
    if j-i>=6:
        core=m[i+(j-i)//4:max(i+(j-i)//4+1,j-(j-i)//4)]; med=np.median(core)
        if rms[i:j].max()>0.08*rms.max(): notes.append([t[i],t[j-1],int(round(med)),med-round(med)])
    i=max(j,i+1)
# phrases: gap > 0.3 s
ph=[];cur=[]
for x in notes:
    if cur and x[0]-cur[-1][1]>0.3: ph.append(cur);cur=[]
    cur.append(x)
if cur: ph.append(cur)
ph=[p for p in ph if p[-1][1]-p[0][0]>0.6]
last=ph[-1]
# final region: merge trailing notes of the same pitch
k=len(last)-1
while k>0 and last[k-1][2]==last[k][2] and last[k][0]-last[k-1][1]<0.15: k-=1
S,E,tg=last[k][0],last[-1][1],last[-1][2]
ons=[o for o in on if S-0.12<=o<=E-0.4]
drop=max(ons) if ons else S
if drop<S: drop=S
prev=[x for x in last if x[1]<=drop+0.02]
cut=round(min(drop-0.05, prev[-1][1]) if prev else drop-0.05,2)
syl=len([o for o in on if last[0][0]-0.1<=o<=E])
c0=max(0,(ph[-2][0][0]-0.6) if len(ph)>1 and last[0][0]-ph[-2][-1][1]<2.0 and E-ph[-2][0][0]<9 else last[0][0]-1.2)
c1=min(len(y)/sr,E+1.6)
print(json.dumps(dict(dir=d,phrases=[[round(p[0][0],2),round(p[-1][1],2)] for p in ph],line_notes=[(round(a,2),round(b,2),librosa.midi_to_note(c,unicode=False)) for a,b,c,_ in last],
 target=[tg,librosa.midi_to_note(tg,unicode=False),round(drop,2),round(E,2)],held=round(E-drop,2),cut=cut,onsets_in_line=syl,expect=ns,clip=[round(c0,2),round(c1,2)])))
