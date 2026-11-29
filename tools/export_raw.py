# export_raw.py <sepdir> <outprefix> <start> <end> : untouched AI vocal + backing, stereo 128 kbps, faded
import sys, subprocess
d, out, s, e = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); L = e - s
for src, k in [("vocals.wav","vocal"),("no_vocals.wav","backing")]:
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(s),"-t",str(L),"-i",f"{d}/{src}","-af",f"afade=t=in:d=0.03,afade=t=out:st={L-0.35:.2f}:d=0.35","-ac","2","-b:a","128k",f"{out}-{k}.mp3"],check=True)
