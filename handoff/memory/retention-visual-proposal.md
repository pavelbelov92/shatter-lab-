---
name: retention-visual-proposal
description: Retention + visual pack (thread "Boost retention and redesign visuals"): PR 14 merged and deployed 30.11 00:36 UTC with Pavel's "да"; his iPhone check of sound/haptics is still open
metadata:
  type: project
  modified: 2026-11-29T23:02:46.873Z
---
Thread "Boost retention and redesign visuals", 29.11.2026. Pictures in /mnt/project-files/retention-visual-2026-11-29/ (0-now.png, 1-visual.png, 2-comeback.png; html sources there).

Proposed (nothing built yet, waiting for Pavel's choice):
- Visual: (1) hit = freeze → white flash + haptic → word shatters into letters + shock ring → reassembles in song color with echo; (2) every venue its own world: Garage xerox zine (grain, tape, halftone), Bar neon tube sign, Club strobe/lasers/chroma split, Theater velvet + spotlight + italic serif, Arena LED dot wall + phone lights, finale purple; (3) miss = word tilts up/down following the voice instead of gray screen. Keeps Elastic (no melody line, word thickens).
- Retention: A fans counter (every hit adds fans, persistent) + poster wall (one poster per set, rare gold, empty slots); B tomorrow hook (4 s of next song cut off, "drops tomorrow 7 PM", Remind me); C rare random events (Crowd surf, gold mic → rare poster); D "band covered for you" streak saver once a week; E Friday Big Night shared chorus — later, needs server/audience.
- Recommended order: pack 1 = hit explosion + tilting miss + A + B; pack 2 = venue worlds + C + D.

See [[review-wow-2026-11-29]], [[crowd-reactions-and-playtest]].

**29.11 23:2x Pavel chose "Всё сразу" (all except Big Night). Built in PR 14 (https://github.com/pavelbelov92/shatter-lab-/pull/14, branch claude/project-thread-7id5wg), NOT merged, needs Pavel's "да".**
Code: `setVenue` + `#phone[data-v]` CSS (venue skins), `shatter` (hit burst), `leanWord` (tilt by pitch), localStorage `sih-fans`, `sih-wall`, `sih-nights`, `sih-rares`; `homeView` (landing for returning players), `tmrwCard`/`teaser`/`remindMe` (.ics at 7 PM). Test hooks: `__sih.venue(v)`, `__sih.rare(k)`, `__sih.home()`. Screens: built-1-venues.png, built-2-hit-miss.png, built-3-comeback.png in the same folder. Test-only link idea: raw.githack.com of the branch (unverified).

**30.11 00:36 UTC: PR 14 merged (main 685114e) after Pavel's "да" and deployed. PR 15 from the thread "Strengthen the game's real usefulness" (ear progress, tip, warm-up) goes on top of it; it touches the same summary(), landing() and finishRound.**
