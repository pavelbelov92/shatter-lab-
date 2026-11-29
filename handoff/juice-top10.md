# Sing It Home: top 10 reward ("juice") techniques for The Drop

Source of truth: the product book, chapter 03 (https://claude.ai/artifact/WdBizCb6ZNVyGzSNRWRJvV#juice).
Reference implementation with Web Audio: prototype.html in this folder. Look at `resolve()`, `begin()`, `startRound()` and the helpers `bass/hat/crash/snare/roar/riser/choir/echoBus/buzz`.
Design: F1 "Line + color". The genre field shows while the singer sings, the screen turns gray #262626 at the cut, and the genre color floods up from the bottom on a hit.

| # | Technique | Spec | Priority | Effort |
|---|---|---|---|---|
| 1 | Band re-enters on the beat | Quantize to the next strong beat (≤250 ms after the decision). On that beat play kick, crash, full chord + octave, and bass. User voice gets a tempo echo (delay 300 ms, feedback 0.36, lowpass 2.2 kHz) plus a detuned double (+9 cents). On gold, backing vocals enter: a third at +150 ms and a fifth at +220 ms. | P0 | M |
| 2 | Multi-sense hit | Genre flood from the bottom over 0.5 s (cubic-bezier .2,.8,.2,1). 3 rings expand from the home dot (scale 1→12, 1 s, 120 ms stagger; 4 rings on the headliner). Screen shake 300 ms, ±6 px. GOLD slams in (scale 1.7→1, 420 ms overshoot). Line stroke goes 5→7. Haptics: gold [14,40,18,40,34], landed [14,40,14], close [8], miss none. On iOS use Core Haptics: a sharp transient on band entry, then a soft continuous 300 ms. | P0 | S |
| 3 | Band grows with streak | Layers are Keys → Bass → Drums → Choir → Crowd. Visible layer count = 1 + streak. The next round's intro plays with those layers. Show a chip row and pop the newly added chip. Copy reads "Bass joined the band." A miss resets the streak. | P0 | M |
| 4 | Crowd sings it back | At streak ≥3, or on the headliner: 6 detuned voices sing the user's last note about 0.2 s after it ends. | P1 | M |
| 5 | Honest near-miss | Only show it when the take was really 25–60 cents outside the zone; never fake it. Screen stays gray. "So close" is shown in the genre color. The line stops just short of home and the remainder is dotted. The primary CTA is "Try again now": replay the same line with the same seed, and the streak survives if they land it ("Comeback. Streak saved."). The secondary CTA is "Skip this line", which counts as a miss. Sound: a quiet muted chord plus a soft hint of the target note; no scratch. | P0 | S |
| 6 | Encore (earned only, updated 28.11) | Never random. Triggers only on the headliner round when the user either lands gold there, or has hit every round of a 5-round set (5/5, landed counts). At most once per set. At +2.5 s play an extra 2 bars of band, a crowd roar, and the choir singing the user's note 3 times. Show an ENCORE stamp with "Five for five. One more, just for you." or "Gold on the headliner. The room wants more." It can never be bought. Target: 10–20% of sets end in Encore. | P1 | S |
| 7 | Headliner final round | Last round of the set. Show a 1.7 s title card "Headliner line" with a snare roll, a noise riser and a crowd swell. Play with the full band. Pick a line this user is likely to land (from history) so the set ends on a peak. | P0 | S |
| 8 | "Your best moment" | On the set summary, show a card with a 6 s clip (last notes of the singer + the user's finish with band and crowd) and a Play button. It autoplays once if the sound is on. | P0 | M |
| 9 | Instant share | After a gold, offer "Clip this line for TikTok": a 9:16 video showing the line, the gray flash and the flood, with the voice only and no face. The Daily Drop card is spoiler-free, like Wordle. | P1 | M |
| 10 | Silence before your turn | Hard cut (tail killed within 80 ms), instant gray, one haptic tick, mic opens at 150 ms. On the headliner, hold the silence a little longer. | P0 | S |

Content note (28.11): hooks use real 3–5 word English lyrics, not "oo / ah / na". The cut lands on the last, open-vowel word ("home", "night", "go"). No Solo score 0–100 anywhere. Arena = 4 drops in a row inside one continuous chorus.

Ethics, as hard rules:
- Never fake a near-miss.
- No paid retries, continues or loot boxes.
- Sets end at 5 rounds.
- Streaks never threaten the user.
- The hit/miss decision is made on the raw voice, before any effects.

Metrics:
- Share of sets that reach round 5 (≥80%).
- Try-again rate after "So close" (≥70%) and how many of those tries succeed.
- Clip rate per gold (5–8%).
- D1 retention with and without Encore (A/B).
- How many people play "best moment" after a set.
