# CLAUDE.md: read this first

State as of **30 Nov 2026, ~11:30 UTC** (main = `417887c`, PR #18). This file is the entry point for any new Claude on this repo. Details live in `handoff/` (see "Where things are" at the end). Where an older file disagrees with this one, **this file wins**.

## 1. What this is

**Sing It Home**: an iPhone trainer/game "sing on pitch without a guide" for adults and teens (13+) who think they can't sing. US first, then EU. iOS first; Google Play later from the same code (2–4 weeks after iPhone). Voice is processed on the device only. No music theory, no notes on screen (that is what separates us from the main competitor **Sine: Ear Training Games**).

Right now it is a **web test** on GitHub Pages: https://pavelbelov92.github.io/shatter-lab-/ (repo name `shatter-lab-` is historical). Push to `main` = deploy to the live site.

**Core mode, The Drop:** a short hook plays; the AI singer hands the last word to you (breath + echo), the beat keeps going, you sing that word. The word is shown, only the pitch is judged (any octave), never timing. Hit: the band explodes on the downbeat and your voice is in the track. Near ("So close"): band enters quietly. Miss: "higher / lower" hint, the line retries by itself (rewind ~2.5 s). The very first line of a life almost always counts.

## 2. How Pavel likes to work (important)

- **Reply in Russian, very short, very simple words.** Pavel doesn't know singing or music terms. Lead with the answer.
- **Product UI in English.**
- **Ask Pavel "да" before anything goes to the live site** (merge/push to main), before spending money/credits, and before publishing anything outside. Doc-only changes he has already approved can be merged.
- Do everything yourself via connectors/tools; don't hand him steps unless there is no other way.
- Show results visually (screenshots, playable pages), one clear focus per screen.
- No AI-cliché design. References from Refero + the web.
- Repo is **public**: never commit keys, emails, personal data. (The Supabase *publishable* key in `src/shared.js` is public by design: insert-only.)
- No live singer is hired. Vocals are AI.
- Pavel also uses Gemini for research; it pushes to branch `research/market-and-product-audit`.

## 3. Decisions Pavel made (current)

**Look: "Elastic".** Only typography + color. **No melody line** (confirmed 29.11, overrides the research brief). Thin word thickens with your voice; color flood on hit; each song has its own color, the finale is purple (#5b1fd1); big **SING NOW**. Every venue has its own world (Garage xerox zine, Bar neon, Club strobe, Theater velvet, Arena LED wall). Summary screen = "C": band name, "Live at the", venue huge, 5 strokes, one row of links; sung words are NOT the hero (players don't know our AI songs).

**TikTok and Reels art direction (approved 30 Nov 2026).** The five vertical studies use the last word of “Neon Mile” to show each venue’s own reveal. In Garage, a torn paper strip lands on the cobalt garage door. In Bar, warm glass tubing lights up on a dark shopfront. Club alone uses the blue light imprint behind crisp silver letters. In Theater, red velvet curtains part around the word in cream italic type. In Arena, the word fills the suspended scoreboard as one wave of phone lights crosses the stands. Build 6 uses the five designs for earned posters, their collection views and 9:16 PNG export. Older posters keep their saved title, date and venue. Home features the latest poster. The result uses the venue palette and keeps the same controls across the tour. Daily Drop keeps its song color.

**Structure.** Tour Garage → Bar → Club → Theater → Arena (`TOUR` table at the top of `src/app.js`). A set = 3 quick drops (one word) → a line (2–3 words) → Headliner (held note or chorus call-and-response). Garage = 2 sets, ends with the first call-and-response (15–20 s) right before the paywall. Arena = 4 drops in one chorus. Hooks are 3–5 words. No Solo score 0–100, no hearts/currency/mascot/public leaderboard. Encore only for 5/5 or a gold Headliner (nothing random, nothing casino-like).

**Free forever:** Daily Drop, duels/friend challenge, the whole Garage.

**Pricing (decided 29.11, from `research/pricing_and_monetization_benchmark.md`, 34 US apps).** Paywall right after Garage, clear close X. A/B:
- A: $19.99/yr (7-day trial, reminder 2 days before) + $29.99 lifetime ("Pay once, keep forever") + $4.99/mo
- B: $14.99/yr (7-day trial) + $24.99 lifetime
- No weekly subs. Fallback if >75% teens and conversion <1.5%: free tour + ads + $3.99 Remove Ads.
- Live now as a **fake door** (nothing charged, it says so). Conversion numbers count from 29.11 21:13 UTC.

**Songs.** Mix: 2–3 public-domain songs (original melody + lyrics, modern beat) + our own hooks; target 30–50. Happy Birthday is in. Twinkle dropped (childish). When the Saints / Amazing Grace / Ode to Joy / Take Me Out failed with AI. Own lyrics, no AI clichés; real drum samples, room reverb, light doubling.

**Vocals.** Live now: ElevenLabs Music (via Higgsfield) voice as is (code pitch-tuning sounded buzzy, Pavel rejected it). **Next: Synthesizer V 2 Pro, voice Solaria**, singing our own MIDI (Pavel: "less synthetic"). Trial is on Pavel's MacBook but can't export audio; purchase (~$99 + voice $50–100) **not approved yet**. ACE Studio rejected (no real trial). **New songs for paid venues wait for SynthV** (Pavel chose 30.11).

**Rejected / parked:** Chrome extension for The Drop on any song (not recommended: legal + iOS audience; decision pending, see `handoff/memory/chrome-extension-idea.md`). Friday "Big Night" shared chorus (needs server). Duel with the friend's real voice (needs server; now the friend's notes are hummed).

## 4. What is live (all merged to main and deployed)

| PR | Date | What |
|---|---|---|
| 1–5 | 28–29.11 | Elastic look, soft drop (beat keeps going), boosters (first win, hints, 6 s clip, Then/Now, friend challenge), per-song colors, SING NOW |
| 6 | 29.11 | `handoff/` folder (older memory, design pages, demo) |
| 7 | 29.11 | Real AI voice for nights 2–3, 11 hooks, choruses Lights Up + River Road |
| 8 | 29.11 | Tour, tour pass fake door A/B, Daily Drop, analytics in our own Supabase |
| 9–10 | 29.11 | Less on screen, auto next line, color flood, crowd by venue, "Your chorus" replay |
| 11–12 | 29.11 | Word fills screen, venue-and-band summary, gig poster, streak claps, Daily streak |
| 13 | 29.11 | Real crowd recordings + reaction ladder, different misses, soft entry (count-in), hands-free set, venue rooms (reverb/echo), word echo, Headliner lights, "Hear yourself in the Arena" on the pass, chorus video, tour ending screen |
| 14 | 30.11 | Venue worlds, hit burst, leaning word on miss, fans + poster wall, tomorrow teaser (.ics reminder), rare moments, "band covered for you" streak saver |
| 15 | 30.11 | Usefulness: "your ear" progress by days, one honest tip, 20 s warm-up |
| 16 | 30.11 | Song mastery in 3 steps (singer sings → fades halfway → from memory) + tonight's progress |
| 17 | 30.11 | Difficulty adapts to the player, gold by heart, venue replay after the tour |
| 18 | 30.11 | 8 comfort fixes: X stays in the game, calmer summary, mic-blocked retry, readable overlays, clear first screen, bigger taps |

How each feature works (localStorage keys, events, test links): see `README.md`.

## 5. What is left / next

**Waiting on Pavel:**
1. Check the live site on his iPhone: sound (crowd, count-in, echoes, band entries), fade-out / from-memory steps, warm-up, video recording and share sheets, that X stops the music. Can't be judged from the cloud.
2. SynthV purchase decision (needed for new songs and for paid venues to have their own songs).
3. Buy domain (e.g. singithome.app; none bought), Apple developer account ($99/yr).

**App Store blockers (gap audit 30.11, none built):**
1. The first iPhone build is in `ios/SingItHome.xcodeproj`. A Swift host runs the shared game locally in WKWebView with bundled songs and fonts. See `ios/README.md` for simulator and device testing. The development build was signed, installed and launched on an iPhone 13. Its home screen and WebKit microphone API were verified on-device. Build 1 registered Play taps and microphone access but kept returning home before the round. Build 2 leaves capture activation with WebKit and shows startup progress. Build 3 shortens the first count-in, puts the singing cue beside the word, gives the first tour Gold a manual next step, and saves the next unlocked set at the results screen. Build 5 restores the original Garage, Bar, Club, Theater and Arena artwork, including the wall, rare rewards, hit animations, PNG posters and video compositions from build 3. Pavel prefers the original visual identity for each venue. The Daily Drop word-fit fix and H.264/AAC recorder preference from build 4 are retained. Physical singing, speaker timing and the iOS share sheet still need checking on the development phone. TestFlight and StoreKit are pending.
2. Real in-app purchases (likely RevenueCat), Restore Purchases, trial reminder, subscription terms on paywall.
3. Privacy Policy, Terms/EULA, Support page/email, App Privacy labels, 13+ age decision.
4. Progress lives only in localStorage (Safari can wipe it): need iCloud/account sync, reset / delete my data.
5. Paid content thin: Bar/Club/Theater/Arena = 1 set each and reuse Garage hooks; ~18 songs vs target 30–50.
6. No Settings screen (sound, haptics, headphones, recalibrate key, restore, privacy links).
7. No push notifications (only .ics calendar reminder).
8. iPhone web limits fixed by native: no vibration, silent switch mutes Web Audio, calls/interruptions.
Nice-to-have: offline cache, accessibility pass, Sentry, Android.

**Promotion plan (29.11):** TikTok/Reels/Shorts first, start before launch with a waitlist → App Store page → launch day (Reddit, Product Hunt, Show HN, iOS game sites, micro-creators) → site/SEO (playable web game as magnet). Draft ASO: "Sing It Home: Singing Game", subtitle "Sing on pitch. Just hum it.", Games > Music. Nothing published, no money spent. Full plan: `handoff/memory/launch-promotion-plan.md` (original doc: https://claude.ai/artifact/Jn8fon5YH8PbCLuBm9uF48, may not open from another account).

**Other open items:** Firecrawl key should be reissued (leaked in an old prompt; value not stored anywhere here). Supabase free tier pauses after ~7 days without traffic.

## 6. Code map

- `src/` = sources (`shared.js`, `app.js`, `play.html`). Build: `python3 src/build.py` → `index.html` and `play/index.html` (built files are committed). `drop/engine.js` = note parsing and judging.
- Pitch detection: YIN, window 2048. Landing tolerance ramps by set (250 → 90 → 75 → 60 cents) and adapts to the player (PR 17). Gold uses at most 50 cents, both on entry and after the note settles.
- First Garage line: hear the demo, then finish the line. Successful retries count in the set and get their own line on the summary. After two heard misses the target plays. On home, a player can retry yesterday's last near miss or choose a warm-up.
- iPhone playtest: watch whether new players choose Garage set 2. Check days 1 and 7 after the first played day using the existing device ID and play events. To test learning, give a new phrase of comparable difficulty with the same amount of help and compare first-take errors. The `learn/first-take` event has the day, phrase ID, note count, guide step, whether an example played, and largest pitch error. Practice events use `practice/*`.
- Audio: `audio/hooks/` (voice + backing per hook, `hooks.json` timings/target notes, `choruses.json`), `audio/crowd/` (s/m/l sprites).
- Analytics: Supabase project "sing-it-home" (us-east-1), table `public.events`, insert-only; schema + RPCs in `tools/supabase-events.sql`; `/stats/` shows the funnel. Off for `?debug` and localhost.
- Song pipeline scripts: `tools/` (see `tools/README.md`), notes in `handoff/memory/song-pipeline*.md`.
- Test links: `?debug`, `?daily`, `?song=<slug>`, `?tour=all&venue=arena`, `?pw=a|b`.
- Tests: `node test.js`, `node drop/test.js`, fake-mic e2e in `src/tests/` (see its README). Local: `python3 -m http.server 8765` from the repo root.
- Branches: work on a feature branch, open a PR, merge only after Pavel's "да".

## 7. Where things are

- `handoff/memory/MEMORY.md`: the project memory index as of 30.11 (one line per topic). Topic notes next to it:
  `game-tour-analytics.md`, `review-2026-11-29.md`, `review-wow-2026-11-29.md`, `crowd-reactions-and-playtest.md` (incl. how to play-test from the cloud), `retention-visual-proposal.md`, `usefulness-layer-proposal.md`, `launch-gap-audit.md`, `ux-review-2026-11-30.md`, `launch-promotion-plan.md`, `song-pipeline.md`, `song-pipeline-NEXT.md`, `chrome-extension-idea.md`. Older (28–29.11) notes: product book, specs, competitor/Sine teardown, public-domain songs, `MEMORY-2026-11-29-early.md`.
- `handoff/HANDOFF.md`: Russian handoff from 29.11 morning (history, design pages list). Partly outdated (pricing, analytics, choruses): this file wins.
- `handoff/pages/`: copies of design/research pages (product book, Sine teardown, public-domain songs, visual worlds).
- **Research** (market, pricing benchmark, competitors): branch `research/market-and-product-audit`, folder `research/` (`CLAUDE_BRIEF.md`, `apify_market_deep_dive.md`, `pricing_and_monetization_benchmark.md`, …). The brief is partly outdated: its "P0 code fixes" are already done, and Pavel's decisions above override it (no melody line, song mix).
