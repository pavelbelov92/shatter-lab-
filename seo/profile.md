# SEO Profile: Sing It Home

- **Domain:** https://pavelbelov92.github.io/shatter-lab-/ (temporary, GitHub Pages project site). No own domain yet (singithome.app planned, not bought). When the domain is bought: move canonicals, sitemap, robots.txt and llms.txt to it with 1-to-1 301s (workflow 6, double confirmation).
- **Market & Language:** US first (en-US), then UK/EU (en-GB). All site copy in English.
- **Search Engines:** Google (GSC) + Bing Webmaster Tools (Bing feeds ChatGPT Search).
- **Primary Conversion (North Star) now:** `seo-waitlist` = email left for the iPhone app waitlist (Supabase `public.events`, name `seo-waitlist`, key = page slug).
  - Secondary: `seo-play` = tap on "Play the Garage" (free game in the browser).
  - After the App Store launch: App Store install, then paywall `payment_succeeded` (today the paywall is a fake door: `funnel/plan-tap`). Pavel's template named `checkout_clicked` / `payment_succeeded`; those map to `pay/tap-*` once real purchases exist.
- **YMYL / Sensitive Domain:** No. But tone deafness touches health-ish claims: no diagnosis wording, cite studies (Peretz & Vuvan 2017; Pfordresher & Brown 2007), and say the test is a screening game, not a medical test.
- **Last Updated:** 2026-12-01

## Two-Pile Prioritization

### Pile A: Product = Answer (90% of SEO effort)
Each page: honest text answer up top, a live in-browser "finish the line" test right under it, result, then the waitlist email.
- `/can-you-sing-in-tune/`: "can I sing in tune", "singing test", "do I sing in tune", "singing pitch test". (Not "pitch test": that SERP is perfect-pitch tests, see the Apify export.)
- `/tone-deaf-test/`: "tone deaf test", "am I tone deaf", "am I tone deaf quiz"
- `/how-to-sing-in-tune/`: "how to sing in tune", "how to sing on pitch", "pitch matching exercise"
- `/ear-training-for-singers/`: "ear training for singers", "ear training online", "pitch matching practice"
- `/singing-game/`: "singing game online for adults", "singing game with microphone", "free singing game". (Plain "singing game" = kids/classroom SERP, wrong intent.)
- `/`: home (the "Record" page, built in the site thread)

### Next Pile A candidates (from the 01.12 SERP)
- "app to learn to sing in tune", "sing in tune app free": no AI Overview, results = app store pages + reddit + listicles. Build a waitlist page for the app once there is an App Store page.
- "sine ear training app" / Sine alternatives: competitor alternative page (Sine is our main competitor).

## SERP notes 2026-12-01 (Apify, US desktop, `seo/exports/apify-serp-2026-12-01-summary.md`)
- No ads on any of 16 queries. AI Overview on 13 of 16 (not on "can i sing in tune", "singing game", "app to learn to sing in tune").
- Organic is short (6-9 results); youtube.com (20) and reddit.com (16) dominate. Presence on YouTube and Reddit matters for these queries.
- Tone deaf SERP: themusiclab.org (Harvard), tonedeaftest.com, NIDCD lead.

### Pile B: Informational / Glossary (defer until Pile A converts)
- none. No blog, no glossary before the first waitlist signups and App Store launch.

## Control Pages (DO NOT EDIT during active tests)
Need indexed pages with impressions first. Pick after 4 weeks of GSC data. Candidates: `/play/`, `/stats/` (noindex, so not usable), `/`.

## Section Rules (for `traffic_drop.py`)
- `tools`: `/can-you-sing-in-tune/`, `/tone-deaf-test/`, `/ear-training-for-singers/`, `/singing-game/`
- `guides`: `/how-to-sing-in-tune/`
- `game`: `/play/`, `/`

## Hard Constraints
- Forbidden claims: "medical test", "diagnosis", "learn to sing in X days", invented user counts, invented ratings, fake testimonials, "AI vocal coach". No notes or music theory as the product promise.
- Honest facts we may use: voice is checked on the device and never uploaded; any octave counts; only the note is judged, never timing; Garage, Daily Drop and duels free forever; iPhone app not out yet.
- Protected keywords (never strip in `anti_slop.py`): pitch test, singing test, tone deaf test, tone deaf, sing in tune, ear training, singers, singing game, pitch matching, in tune
- Indexation rules: `/stats/`, `/glass/`, `/drop/`, `?debug` stay out of the sitemap. Every Pile A page: self canonical, unique title (<=60) and description (135-155), one H1, JSON-LD (WebApplication + FAQPage + BreadcrumbList), all text in HTML (nothing only in JS).
