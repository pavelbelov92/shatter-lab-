# AI-sung hooks v1 (28.11.2026)

Bundle: the original zip was on the Higgsfield CDN (link removed). The vocal and backing stems plus hooks.json are in /audio/hooks/ of this repo; the full mixes are here.
Contents: for each hook `NN-id-mix.mp3`, `NN-id-vocal.mp3` (isolated lead vocal), `NN-id-backing.mp3` (no vocals), mono 96 kbps, same length and start, plus `hooks.json`.
Source: ElevenLabs Music v2.5 via Higgsfield (paid Plus plan), stems by htdemucs, notes measured with YIN on the vocal stem (median of the stable core).
Times are seconds from the start of each file. Play mix (or vocal+backing) until `cut`, mute the vocal, keep backing; the player sings the target notes. Judge octave-equivalent (hook 4 is sung low, G3-B3).

| file | lyric (drop in caps) | cut | lead notes before the cut | target notes (midi, t0-t1, measured cents) | dur |
|---|---|---|---|---|---|
| 01-neon-mile | Drive me down the neon MILE | 3.20 | E4 1.36-1.77, D4 2.14-3.08 | C4 60, 3.28-4.70, -2 | 5.3 |
| 02-paper-lanterns | Hang the lanterns in the window LIGHT | 4.41 | E4 3.79-4.38 | A3 57, 4.49-5.29, -3 | 5.9 |
| 03-late-bloom | I'm a late bloom, all the way HOME | 6.85 | G4 4.40-6.11 | F4 65, 6.93-7.80, +1 | 8.4 |
| 04-dust-road-radio | Dust road radio, play IT SLOW | 2.60 | B3 2.13-2.60 | A3 57, 2.65-3.21, +4; G3 55, 3.90-4.56, +7 | 5.2 |
| 05-hold-the-night | We were made to hold the NIGHT | 2.67 | G#4 2.47-2.60 (after a G#5 peak on "hold") | E4 64, 2.75-3.71, -4 | 4.3 |

Keys as sung (the model did not always follow the prompt): 1 C major, 2 A minor, 3 F major, 4 G major, 5 E major.
Endings: 4 of 5 land on the home note, but each from a different direction (step down, fifth down, step down from a long G4, two-step descent, third down after a high peak).
License: Higgsfield says outputs are owned by the user and can be used commercially. ElevenLabs Music terms allow commercial use in apps/ads for indie developers (Studio Games, film, TV and radio need higher tiers). Not legal advice.
