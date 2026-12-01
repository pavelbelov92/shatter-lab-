# Sing It Home (web test)

https://pavelbelov92.github.io/shatter-lab-/

- `index.html` (and the same file at `play/`): landing screen with Play and the game in the F1 "Line + color" design, with the real mic. One tap on Play starts the music. Add `?debug` to the URL to see what the phone hears and to copy the log (debug visits are not counted).
- `stats/` shows the shared counters, split by in-app browser vs Safari and other browsers.
- `og.png` is the link preview picture.
- `src/` holds the sources (`shared.js`, `app.js`, `play.html`). `build.py` puts them together with `drop/engine.js` into `index.html` and `play/index.html`.

## The game (29.11)

- **Tour:** Garage (2 sets, free forever) → Bar → Club → Theater → Arena. A set = 3 quick drops (one word), a line (2–3 words, two notes), then the Headliner: a long held note or a chorus where you and the singer trade lines. The Garage ends with the first call-and-response (Lights Up, 3 turns, the singer finishes the song). Theater and Arena: a whole chorus, 4 turns, the last line is all yours. Encore only for 5/5 or a gold Headliner. All of it is the `TOUR` table at the top of `src/app.js`, so songs can be swapped without touching the game.
- **Tour pass (fake door):** comes up once right after the Garage (after your best moment plays) and on "On to the Bar". Clear close X. Group A: $19.99/yr with 7 days free (reminder 2 days before) + $29.99 forever ("Pay once, keep forever") + $4.99/mo. Group B: $14.99/yr with 7 days free + $24.99 forever. Each phone gets A or B once (`?pw=a` / `?pw=b` forces one). Tapping a plan shows "The tour isn't open yet. Nothing was charged." No payment is taken.
- **Daily Drop:** one line a day, the same for everyone, three tries, free forever. Result card with Wordle-style squares and "X% got it today" (from the database; under 10 players it says "N of M"). `?daily` opens it.
- **Your ear (real progress):** every judged line keeps how far the home note (the last note) was from the note, in cents, per day (`sih-ear` in localStorage, last 21 days, last 30 lines). From the second day with 4+ lines, the set summary shows "N% closer to the note than on your first days" with small bars (first two days = baseline, last three = now) and the landing shows the same line when it is 8% or better. One tip only when a mistake repeats (8+ lines): wrong step direction, landing low or high, or high/low words. Events `ear/*`, `tip/*`.
- **Song mastery (3 steps):** every song in the tour is learned in three steps, so the guide steps back as you get it: 1 the singer sings the line and you finish it, 2 the singer fades out halfway and you keep the line going, 3 from memory: only the band, the words still light up on the beat. Landing a song at its step moves it up (`sih-mast` in localStorage, per song file). After a miss the retry gives one step more help; "So close" keeps the step. Not used for the very first line, line drops, friend links or the Daily Drop. The play screen shows the step next to the venue; the hit shows one line ("Next time the singer fades out halfway."), the set summary shows it with three dots. Events `mast/up-1|2|3`.
- **Difficulty fits the player:** after the first set, how close you must be depends on your last 12 judged lines: under 40% landed gets +25 cents of room (under 55%: +12), 85%+ landed and close to the note gets 15 less (always 45–115; chorus 55–100). Nothing on screen. Event `diff/easier-N|harder` at set start.
- **Gold by heart + venue replay:** a gold landing at the "From memory" step marks that song (`sih-mgold`, event `mast/gold-heart`). The tour end screen shows per venue how many of its songs are gold by heart (★ when all) and every played venue is tappable to play it again (`set/replay-<venue>`).
- **Tonight's progress:** from the first set on, when today has 4+ judged lines and the last ones are 8%+ closer to the note than the first ones, the summary says "Tonight your last lines were N% closer to the note than your first ones." with one bar per line (event `ear/tonight-closer`). The day-by-day line takes over once it has two days.
- **Warm-up:** once a day, before the first set, for players who already landed a line: hum and hold, slide up, slide down (about 20 s, Skip, never over 30 s). Events `warm/start|step-N|done|skip|timeout`.
- **Testing links:** `?tour=all` opens every venue, `?tour=all&venue=arena` jumps there. `?song=lights-up` still opens a chorus alone.

## Analytics

Every event is a row in our own Supabase table `public.events` (project "sing-it-home", us-east-1; schema in `tools/supabase-events.sql`). The page can only add rows; the public key can't read them back. A row holds a random id made on the phone (no name, no account), the browser kind (`inapp`, `ios-safari`, `ios-other`, `android`, `desktop`), the tour pass group (a/b), the event and its key. No audio, no cookies. Funnel: `funnel/play-tap` → `funnel/start` → `funnel/garage-done` → `funnel/paywall-view` → `funnel/plan-tap`, plus `pay/view-a|b`, `pay/tap-<group>-<plan>`, `pay/close-<group>`, `daily/start|got|miss|share`. `/stats/` reads the totals (people per step, by browser kind) through the read-only `funnel` function. Counting is off for `?debug`, local files and localhost. The phone also keeps its own copy in localStorage (`sih-ev`).

## Older tests

- `glass/` is the glass test (Shatter): a glass rings a note and you sing the same note. `detector.js` and `test.js` hold its logic and checks (`node test.js`).
- `drop/` is the first The Drop prototype with a Russian debug UI. `drop/engine.js` does note parsing and judging; check it with `node drop/test.js`.

## Project handoff

Start with [CLAUDE.md](CLAUDE.md) (current state, decisions, what's next). Older notes, decisions and design pages: [handoff/HANDOFF.md](handoff/HANDOFF.md) and `handoff/memory/`.

## Search pages (SEO, Pile A)

Five "product = answer" pages, each an honest text answer + a live finish-the-line test + the iPhone waitlist email: `/can-you-sing-in-tune/`, `/tone-deaf-test/`, `/how-to-sing-in-tune/`, `/ear-training-for-singers/`, `/singing-game/`. Built by `python3 tools/build_seo.py` (also writes `sitemap.xml`, `robots.txt`, `llms.txt`; checks title/description length). Shared engine `assets/seo/line.js` (YIN, any octave; no mic = "hold to sing" demo with no score), styles `assets/seo/page.css` (same system as the `/site/` home). Events `seo-*` in the same Supabase table (`seo-waitlist` carries the email). SEO plan and log: `seo/profile.md`, `seo/changelog.md`, GSC exports go to `seo/exports/`.
