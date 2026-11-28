# Sing It Home (web test)

https://pavelbelov92.github.io/shatter-lab-/

- `index.html` is the landing page with a Play button.
- `play/` is the game in the F1 "Line + color" design, with the real mic. Add `?debug` to the URL to see what the phone hears and to copy the log.
- `og.png` is the link preview picture.
- `src/` holds the sources of the two pages (`shared.js`, `app.js`, `play.html`, `landing.html`). `build.py` puts them together with `drop/engine.js` into `play/index.html` and `index.html`.

## Analytics

Counts are kept on the phone in localStorage (`sih-ev`). To send them to a counter, set `GOATCOUNTER` at the top of `src/shared.js` and rebuild.

Events:
- `view:landing` / `view:play`
- `play:click`
- `mic:tap|ok|denied`
- `help:inapp-TikTok`…
- `key:found`
- `set:start-N`, `set:done-XofY`
- `round:start|retry|comeback|close|skip`
- `result:gold|landed|close|miss|unheard`
- `encore:shown`
- `best:play`
- `invite:click|shared|copied`

## Older tests

- `glass/` is the glass test (Shatter): a glass rings a note and you sing the same note. `detector.js` and `test.js` hold its logic and checks (`node test.js`).
- `drop/` is the first The Drop prototype with a Russian debug UI. `drop/engine.js` does note parsing and judging; check it with `node drop/test.js`.
