---
name: crowd-reactions-and-playtest
description: What crowd/band reactions and flow the game has (don't duplicate), where the real crowd sounds come from, Pavel's screen taste, and how to play-test the game from the cloud with a fake voice
metadata:
  type: reference
  modified: 2026-11-29T19:10:44.777Z
---

**Reactions in the game (old, live since PR 12):** on a hit the band comes back on the beat with crash + kick, your voice plays back, gold = the singer joins you, 3 in a row (or Theater/Arena/Headliner) = the crowd sings your note back, encore = crowd sings 3x + ENCORE stamp, streak claps from 2 in a row. Only pitch is judged, never timing.

**Added 29.11 in "variety part 1" (see [[review-wow-2026-11-29]] for PR status):**
- Real crowd recordings instead of filtered noise: `audio/crowd/s.mp3` (Garage), `m.mp3` (Bar, Club), `l.mp3` (Theater, Arena). Sprites with a manifest `ROOM` in `src/app.js`; kinds cheer / whistle / roar / ooh / clap, 2–4 takes each, never the same take twice in a row. Noise stays as fallback if the file is not loaded.
- Ladder (`roomHit`): hits 1–3 = cheer (louder each time), 4 in a row or Headliner = whistles + screen blinks on the beat (`.play.hot`), encore = roar.
- Misses (`missSound`): silent player = no sound and a calm repeat that is not counted as a miss; near miss = crowd "ooh"; far miss = scratch; second miss in a row = encouraging claps on the beat.
- Soft entry: 4 stick clicks on the song's tempo before the first line of a set, "Your word" label on the first-ever line, three dots that go out on the beat before every SING NOW (also before each word in a chorus).
- Hands-free set: the demo pass goes into the sing pass on the beat without a pause; after a miss the line retries by itself, after a second miss the game moves on by itself (buttons stay for skipping). Daily Drop keeps manual buttons.

**Crowd sounds source:** generated with Higgsfield model `mirelo_text_to_audio` (1 credit per clip, max 6 jobs at once, some clips come out silent: check levels). 39 credits spent 29.11 with Pavel's OK; more credits need a new OK. Free sound libraries are blocked from the cloud; Epidemic license does not fit a game. Listening page for Pavel: https://claude.ai/artifact/DqSRqrwYorDpmiqZiMXiny

**Pavel's screen taste (29.11):** a screen with a card, pills and two big buttons felt "overloaded". One clear focus per screen. Lyrics of our AI songs are unknown to players, so sung words should not be the hero of result screens. He also found the 4-second entry too abrupt, and wants the game to vary and grow, not repeat one reaction.

**Play-test from the cloud:** github.io is blocked by the proxy; serve the repo root (`python3 -m http.server 8765`), it is the same code as live. In `/mnt/project-files/review-wow-2026-11-29/`: `walk.js` replaces the mic with an oscillator and screenshots every state: `node walk.js garage|bar|club|theater|arena|daily "hit,miss-hit,close-hit,miss-miss,near,..."` (one token per line, `-` separates attempts because retries are automatic), env RETRY, BAND, POSTER=1, LS (localStorage JSON), MAXS; it prints `window.__sih.room()` (which crowd takes played, miss kind, count-in). `entry.js` captures the first seconds frame by frame (env SILENT, STEP, N, TAG). `src/tests/tour-e2e.js` feeds a one-note wav, so most rounds are misses by design; read `errs []` and the flow. Sound can't be judged by ear from the cloud: say so and let Pavel listen.
