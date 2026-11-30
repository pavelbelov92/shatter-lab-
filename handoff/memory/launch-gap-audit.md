---
name: launch-gap-audit
description: Gap audit 30.11.2026 (main 877070c): game is complete as a web test, but App Store launch blockers remain (native app, real IAP, privacy/terms/support, saving, content volume)
metadata:
  type: project
  modified: 2026-11-30T08:51:37.129Z
---
Thread "Audit what the app still lacks", 30.11.2026, read-only, code at main 877070c.

**Game side is complete for a test:** tour 5 venues, Daily Drop, friend challenge (notes only), clips/poster/chorus video, ear progress + tip + warm-up, fans/poster wall, Supabase analytics, mic-denied help screen.

**Launch blockers found (none built yet):**
1. No native iOS app (web only; no Capacitor/StoreKit). Needed for App Store at all.
2. Payments = fake door only. Need real IAP (StoreKit, likely RevenueCat), Restore Purchases, trial reminder, subscription terms text on paywall.
3. No Privacy Policy, Terms (EULA), Support page/email; no App Privacy labels; no age gate decision for 13+.
4. All progress lives only in localStorage (Safari can wipe it); no iCloud/account sync, no "reset progress"/"delete my data".
5. Paid content thin: Bar/Club/Theater/Arena = 1 set each (4 sets) vs $19.99/yr; ~18 songs total, target 30–50. Sets reuse the same hooks.
6. No Settings screen (sound, haptics, headphones, recalibrate key, restore, privacy links).
7. Reminders only via .ics calendar file; no push notifications.
8. iPhone web limits that native fixes: navigator.vibrate does nothing on iOS, silent switch mutes Web Audio, calls/interruptions not handled.

**Nice-to-have:** offline (cache songs), accessibility pass (VoiceOver labels, Dynamic Type, captions for crowd), Sentry crash reports, duel with real voice (needs server), Android later.

See [[launch-promotion-plan]], [[game-tour-analytics]], [[usefulness-layer-proposal]].

**Game-depth verdict 30.11 (Pavel asked "deepen, no combine"):** dopamine strong, retention set complete, usefulness weakest. Proposed 5: (1) paid venues reuse Garage/Bar hooks (Theater quick = h9,h2,h6; Arena = h16,h8,h15 + l1/c1) → own songs per venue; (2) song mastery 3 steps: full demo → only start → from memory (core promise "sing without guide"); (3) day-1 visible progress (first vs last try in a set); (4) difficulty adapts to the player, not only set number; (5) after Arena replay venues for "gold from memory". Recommended 2+3 first; waiting Pavel's "да".
**30.11 09:40 UTC: Pavel said "да" to 2+3. Built as PR 16 (branch claude/project-thread-s67isd), NOT merged/deployed, needs Pavel's "да". `sih-mast` per song file, roundStep/mastUp/earToday in src/app.js; screens /mnt/project-files/song-mastery-2026-11-30/.**
**30.11 ~09:55 UTC: PR 16 merged+live (Pavel's да). Pavel chose: new paid-venue songs wait for SynthV. Built PR 17: adaptive tol (skillAdj, last 12 ear records), gold by heart (sih-mgold), tour-end venue replay (replayVenue). Awaiting Pavel's да to merge.**
**30.11 09:50 UTC: PR 17 merged + live (Pavel's да). Left: Pavel's iPhone check of fade-out/from-memory sound; new songs wait for SynthV.**
