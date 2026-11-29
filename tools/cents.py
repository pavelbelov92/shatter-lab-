# cents.py <vocal> <midi> <t0> <t1> : median offset (cents) of the sung note from midi in [t0,t1]
import sys, numpy as np, librosa
y,sr=librosa.load(sys.argv[1],sr=22050); m0=int(sys.argv[2]); a,b=float(sys.argv[3]),float(sys.argv[4])
f0,_,_=librosa.pyin(y[int(a*sr):int(b*sr)],fmin=70,fmax=900,sr=sr,frame_length=2048,hop_length=220)
m=69+12*np.log2(f0[~np.isnan(f0)]/440); m=m[len(m)//5:len(m)-len(m)//5] if len(m)>10 else m
x=np.median(m); x-=12*round((x-m0)/12); print(int(round((x-m0)*100)))
