# Sing It Home (web test)

https://pavelbelov92.github.io/shatter-lab-/

- `index.html` (and the same file at `play/`): landing screen with Play and the game in the F1 "Line + color" design, with the real mic. One tap on Play starts the music. Add `?debug` to the URL to see what the phone hears and to copy the log (debug visits are not counted).
- `stats/` shows the shared counters, split by in-app browser vs Safari and other browsers.
- `og.png` is the link preview picture.
- `src/` holds the sources (`shared.js`, `app.js`, `play.html`). `build.py` puts them together with `drop/engine.js` into `index.html` and `play/index.html`.

## Analytics

Every event is a "+1" on a named counter in Abacus (abacus.jasoncameron.dev, namespace `sih-lab-7k3q`). No cookies, names or device data are sent. Each event is counted twice: once as `all.<event>` and once as `<env>.<event>`, where env is one of `inapp`, `ios-safari`, `ios-other`, `android`, `desktop`. The phone also keeps its own copy in localStorage (`sih-ev`). The numbers can be read on `/stats/`.

## Older tests

- `glass/` is the glass test (Shatter): a glass rings a note and you sing the same note. `detector.js` and `test.js` hold its logic and checks (`node test.js`).
- `drop/` is the first The Drop prototype with a Russian debug UI. `drop/engine.js` does note parsing and judging; check it with `node drop/test.js`.

## Project handoff

All notes, decisions and design pages for continuing the project: [handoff/HANDOFF.md](handoff/HANDOFF.md).
