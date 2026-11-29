import sys, numpy as np, soundfile as sf, librosa, pyworld as pw
src, dst = sys.argv[1], sys.argv[2]
y, sr = librosa.load(src, sr=44100, mono=True); y = y.astype(np.float64)
f0, t = pw.harvest(y, sr, f0_floor=70, f0_ceil=900, frame_period=5.0)
sp = pw.cheaptrick(y, f0, t, sr); ap = pw.d4c(y, f0, t, sr)
v = f0 > 0; m = np.zeros_like(f0); m[v] = 69 + 12*np.log2(f0[v]/440)
# split voiced frames into notes where the rounded pitch is stable; snap each note's median to the nearest semitone,
# keep small natural wobble (30%) and short glides at note edges
out = f0.copy(); i = 0; n = len(f0); notes=[]
while i < n:
    if not v[i]: i += 1; continue
    j = i
    while j < n and v[j] and abs(m[j]-np.median(m[i:j+1])) < 0.7: j += 1
    seg = m[i:j]; med = np.median(seg); tgt = round(med)
    dev = (seg - med) * 0.3
    out[i:j] = 440*2**((tgt + dev - 69)/12)
    if j-i > 8: notes.append((round(t[i],2), round(t[j-1],2), librosa.midi_to_note(tgt), int(round((med-tgt)*100))))
    i = j
for x in notes: print("note %.2f-%.2f %s was %+d cents" % x)
yo = pw.synthesize(out, sp, ap, sr, frame_period=5.0)
sf.write(dst, yo, sr)
