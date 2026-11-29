# measure.py <vocal.mp3> -> stable notes (pyin) with times, to check targets
import sys, numpy as np, librosa
y,sr=librosa.load(sys.argv[1],sr=22050)
hop=220; f0,v,_=librosa.pyin(y,fmin=70,fmax=900,sr=sr,frame_length=2048,hop_length=hop)
t=np.arange(len(f0))*hop/sr; m=69+12*np.log2(f0/440)
i=0;n=len(m);out=[]
while i<n:
    if np.isnan(m[i]): i+=1; continue
    j=i
    while j<n and not np.isnan(m[j]) and abs(m[j]-np.median(m[i:j+1]))<0.6: j+=1
    if j-i>=8:
        core=m[i+(j-i)//4:j-(j-i)//4]; med=np.median(core); r=int(round(med))
        out.append((round(t[i],2),round(t[j-1],2),r,librosa.midi_to_note(r,unicode=False),int(round((med-r)*100))))
    i=max(j,i+1)
for o in out: print(*o)
