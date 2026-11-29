# extend_backing.py <backing.mp3> <bpm> <beats_per_bar> : if the band stops before the clip ends, loop the last bar before it stops (crossfaded) to the end
import sys, subprocess, numpy as np, soundfile as sf, librosa
f, bpm, bpb = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
y, sr = librosa.load(f, sr=44100, mono=False); y = np.atleast_2d(y)
mono = y.mean(0); w = int(0.1*sr); r = np.array([np.sqrt(np.mean(mono[i:i+w]**2)) for i in range(0, len(mono)-w, w)])
ref = np.median(r[:max(5, len(r)//3)]); loud = np.where(r > 0.35*ref)[0]; end = (loud[-1]+1)*w
dur = y.shape[1]; L = int(round(bpb*60/bpm*sr))
if dur - end < int(0.6*sr): print("ok, band plays to the end"); sys.exit()
x = int(0.03*sr); out = y[:, :end].copy(); seg = y[:, end-L:end]
while out.shape[1] < dur:
    fade = np.linspace(0, 1, x); out[:, -x:] = out[:, -x:]*(1-fade) + seg[:, :x]*fade; out = np.concatenate([out, seg[:, x:]], 1)
out = out[:, :dur]; fo = int(0.35*sr); out[:, -fo:] *= np.linspace(1, 0, fo)
sf.write("/tmp/_ext.wav", out.T, sr); subprocess.run(["ffmpeg","-v","error","-y","-i","/tmp/_ext.wav","-ac","2","-b:a","128k",f], check=True)
print("extended from %.2f s to %.2f s" % (end/sr, dur/sr))
