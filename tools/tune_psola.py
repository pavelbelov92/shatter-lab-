# tune_psola.py in.wav out.wav : snap each note to nearest semitone with Praat PSOLA (keeps the voice's own timbre better than WORLD resynthesis)
import sys, numpy as np, parselmouth
from parselmouth.praat import call
snd = parselmouth.Sound(sys.argv[1])
man = call(snd, "To Manipulation", 0.01, 70, 900)
pt = call(man, "Extract pitch tier")
n = call(pt, "Get number of points")
ts = np.array([call(pt, "Get time from index", i+1) for i in range(n)]); fs = np.array([call(pt, "Get value at index", i+1) for i in range(n)])
m = 69 + 12*np.log2(fs/440); out = m.copy(); i = 0
while i < n:
    j = i
    while j < n and abs(m[j]-np.median(m[i:j+1])) < 0.7 and (j == i or ts[j]-ts[j-1] < 0.03): j += 1
    med = np.median(m[i:j]); out[i:j] = round(med) + (m[i:j]-med)*0.3; i = j
call(pt, "Remove points between", 0, snd.duration)
for t, x in zip(ts, out): call(pt, "Add point", t, 440*2**((x-69)/12))
call([pt, man], "Replace pitch tier")
call(man, "Get resynthesis (overlap-add)").save(sys.argv[2], "WAV")
