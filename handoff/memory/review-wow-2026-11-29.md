---
name: review-wow-2026-11-29
description: More-wow work 29.11 — PR 11, 12 and 13 all merged and live (Pavel's whole list of 8: variety parts 1 and 2, Arena taste on the tour pass, chorus video, tour ending); only his iPhone check of sound and sharing is left
metadata:
  type: project
  modified: 2026-11-29T20:08:16.627Z
---

Thread "Review game for more wow", 29.11.2026. Pavel approved the review's list of 8, then picked "Всё по порядку" for the variety plan.

**Live:** PR 11, PR 12 and PR 13 (PR 13 merged 29.11 21:12 UTC after Pavel's "да", main = 7403970). PR 11 and 12: (word fills the screen, venue-and-band summary = Pavel's pick C, poster, band name, streak claps, Daily days in a row). PR 13: everything below.

**Summary screen: DECIDED = C.** One accent, NOT the sung words ("almost all songs will be AI, people won't know them"): band name, "Live at the", venue huge, 5 strokes, one row of links.

**PR 13 — MERGED and live** (https://github.com/pavelbelov92/shatter-lab-/pull/13). Variety part 1: real crowd by room size, reaction ladder, different misses, soft entry (count-in, three dots, first sing ~6 s), hands-free set (a miss retries by itself). Answers his "что бы менялось", "вход не резкий", "переходы удобные и дофаминовые".

**Also in PR 13:**
1. Variety part 2: `HALL` table = per-venue room (reverb, voice echo, low boom, far-wall slap); `wordEcho` = your word drawn again under itself after a hit (0 copies Garage … 4 Arena); `bandIn` = slam / tom fill / swell / double landing, never the same twice, gold adds a bell; `glow` = crowd lights on the Headliner (9 … 64).
2. Tour pass: link "Hear yourself in the Arena" (`hearArena`, `hallForce`) plays your best line of tonight with the Arena room and roar. Changes the fake-door paywall, so conversion numbers start fresh from 29.11 21:13 UTC.
3. "Your chorus" video: recorded during the listen-back (`chorusRecStart`), 9:16, ~22 s; summary link "Chorus video" replaces "Make clip" for that set.
4. Tour ending: Arena summary button "See the whole tour" opens `s-end` (five venues, dates, strokes; `sih-tourlog` in localStorage) + "Save the tour poster". Real players can't reach the Arena while the pass is a fake door.
Pictures: `/mnt/project-files/review-wow-2026-11-29/part2-rooms.png`, `part3-pass-video-finale.png`; test tools `walk.js`, `entry.js`, `endtest.js`, `glowshot.js` there too.

**Not checkable from the cloud, Pavel must do it on his iPhone:** how everything sounds (crowd takes, sticks, echoes, band entries), video recording and share sheets on iOS. Crowd listening page: https://claude.ai/artifact/DqSRqrwYorDpmiqZiMXiny. Bad takes get replaced (new Higgsfield credits need his OK).

**Pavel's list of 8 is now fully built.** No further items agreed.

See [[crowd-reactions-and-playtest]], [[game-tour-analytics]], [[review-2026-11-29]].
