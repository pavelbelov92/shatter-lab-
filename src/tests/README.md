Fake-mic end-to-end tests (Playwright). From src/tests: `node mkwav.js` makes right/close/wrong/rightg.wav,
then serve the repo root (`python3 -m http.server 8765`) and run `node e2e.js all|right|close|wrong|hum|set`.
Each line prints the verdict; the log line shows sang/need notes. `errs` must be empty.
`node chorus-e2e.js wrong.wav lights-up` plays the finale (needs the 06/07 chorus mp3s in audio/hooks/).
`node mkwavD.js` makes mics with the drum beat leaking in (LVL=1 is drums as loud as the voice); `node e2e.js drums` / `donly` (drums, no voice: must be "Didn't catch that").
`node boost-e2e.js` checks the friend challenge (?vs=1...), Then / Now after a retry, and the 6 s clip export (saves clip.webm).
`NIGHT=1 node night-e2e.js set` plays night 2 (NIGHT=2 night 3): every line must be an AI song (h6+), not the synth.
`node tour-e2e.js garage` plays both Garage sets (the 2nd ends with the chorus call-and-response), checks "Garage done", the tour pass opening by itself, the close X, "On to the Bar" and the fake door. `node tour-e2e.js arena` (or bar / club / theater) jumps there with ?tour=all. `node tour-e2e.js daily` plays today's Drop (3 tries) and the result card.
`node first-round-e2e.js` checks the first listen, the note played after two misses, the retry in set results, optional warm-up, and the replay of yesterday's line. It generates its microphone signal in the browser. Set `SIH_BROWSER_CHANNEL=chrome` to use an installed Chrome.
