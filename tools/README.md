# Song pipeline (29.11.2026)

1. Generate in Higgsfield: ElevenLabs Music v2.5, duration 14 s, the hook line written twice in lyrics, prompt asks for a 2-bar intro and a long held last note.
2. Stems: `python3 -m demucs -n htdemucs --two-stems=vocals -o sep song.mp3`
3. Tune: `python3 tools/tune.py sep/htdemucs/song/vocals.wav sep/htdemucs/song/tuned.wav` (every note snapped to the nearest semitone, 30% natural wobble kept).
4. Find the drop: `python3 tools/analyze.py sep/htdemucs/song <syllables>` prints the last line's notes, the held last note and a clip window. Check by ear.
5. Export: `python3 tools/export.py sep/htdemucs/song audio/hooks/NN-slug <start> <end>` (tuned vocal + backing, mono 96 kbps).
6. Check targets on the exported vocal: `python3 tools/measure.py audio/hooks/NN-slug-vocal.mp3`, then add the line to `AH` in src/app.js and to audio/hooks/hooks.json, run `python3 src/build.py`.

Needs: demucs, pyworld, librosa, soundfile, setuptools<80 (pyworld imports pkg_resources).
Notes: about half the generations are usable (the AI sometimes starts mid-line, runs notes, or ends on a short note). Known public-domain melodies: Happy Birthday came out right; Twinkle mostly right; Ode to Joy, Take Me Out to the Ball Game, Amazing Grace and When the Saints (3 tries) came out with a different tune or no voice.
