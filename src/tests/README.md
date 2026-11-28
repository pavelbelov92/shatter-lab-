Fake-mic end-to-end tests (Playwright). From src/tests: `node mkwav.js` makes right/close/wrong/rightg.wav,
then serve the repo root (`python3 -m http.server 8765`) and run `node e2e.js all|right|close|wrong|hum|set`.
Each line prints the verdict; the log line shows sang/need notes. `errs` must be empty.
`node chorus-e2e.js wrong.wav lights-up` plays the finale (needs the 06/07 chorus mp3s in audio/hooks/).
