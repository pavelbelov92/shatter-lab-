# Song pipeline: where we stopped (29.11, after PR #7)

PR #7 (branch claude/project-thread-abjg58): 11 new hooks (10 own + Happy Birthday), both choruses, voice untouched (Pavel chose 29.11: code tuning sounded buzzy), nights 2-3 use AI songs. Merged and live since 29.11 12:20 UTC.
Pipeline scripts + how-to: tools/README.md in the repo. Network in env "shatter-lab-" works (Higgsfield CDN + demucs weights). Hugging Face is blocked, so no Whisper: drop timing is from pitch/onsets, check by ear.
Listen file: /mnt/project-files/audio-tests/new-songs-2026-11-29-v2.mp3 (untouched voice; v1 was the buzzy tuned one).

Generation tips: duration 14 s, hook line written twice in lyrics, prompt "2 bars intro", "one note per syllable", "last word long held note on tonic". About half usable.
Public domain: Happy Birthday OK (female, F). Failed: Ode to Joy, Take Me Out, Amazing Grace, When the Saints x3 (wrong tune / no voice; naming the song in the prompt made jobs fail). Twinkle worked but dropped as childish.
Next: Pavel listens on iPhone; fix any wrong cut times; more hooks toward 30-50; maybe a 2nd PD song (try Jingle Bells / Oh Susanna).
