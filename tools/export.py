# export.py <sepdir> <outprefix> <start> <end>  -> outprefix-vocal.mp3 / -backing.mp3 (tuned vocal), mono 96k, faded
import sys, subprocess, numpy as np, soundfile as sf
d, out, s, e = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
for src, k in [("tuned.wav","vocal"),("no_vocals.wav","backing")]:
    y, sr = sf.read(f"{d}/{src}")
    if y.ndim > 1: y = y.mean(1)
    y = y[int(s*sr):int(e*sr)].copy()
    fi, fo = int(0.03*sr), int(0.35*sr)
    y[:fi] *= np.linspace(0,1,fi); y[-fo:] *= np.linspace(1,0,fo)
    sf.write("/tmp/_x.wav", y, sr)
    subprocess.run(["ffmpeg","-v","error","-y","-i","/tmp/_x.wav","-ac","1","-b:a","96k",f"{out}-{k}.mp3"],check=True)
print("ok", out)
