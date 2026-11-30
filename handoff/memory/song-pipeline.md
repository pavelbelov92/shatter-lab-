---
name: song-pipeline
description: State of AI song pipeline after 29.11 PR #7 — what works, what failed, where notes live
metadata:
  type: project
  modified: 2026-11-29T13:12:20.483Z
---
29.11.2026: PR #7 adds 11 hooks (AI voice left untouched: Pavel heard code tuning as low quality and chose "as is"; ACE/SynthV still the paid fallback) (10 own + Happy Birthday), Lights Up/River Road choruses, nights 2-3 on real AI voice. Live deploy waits for Pavel's "yes".
Env "shatter-lab-" reaches Higgsfield CDN and demucs weights; Hugging Face blocked (no Whisper).
PD melodies the AI gets wrong: Ode to Joy, Take Me Out, Amazing Grace, When the Saints (3 tries). Twinkle dropped as childish (coordinator call, Pavel asked "как лучше").
Research 29.11 (thread "Find less AI-sounding song options"): recommended Synthesizer V 2 Pro ($99 + ~$90 voice, one-time, commercial OK for most voices; check each voice's label) or ACE Studio (~$199/yr or $398 own) — we feed MIDI from our JSON, notes exact by design; keep AI band, replace only vocal + reverb/double. Rejected: Udio (downloads off after UMG deal), Suno (terms shifting, notes inexact), Kits ($45/mo, needs a guide singer), stock acapellas (can't pick words). Fiverr singer ~$50–150/hook only as comparison (Pavel said no singer). 29.11 test: ACE has NO free trial (pay + refund only) -> dropped. Synthesizer V 2 Pro 14-day trial installed on Pavel's Mac (signed in), trial voice SOLARIA II (7 days); trial CANNOT export audio, so Pavel listens in-app. Test files in ~/shatter-lab/ace-test/ on Mac (+ /mnt/project-files/ace-test/). Pavel 29.11: SynthV Solaria "лучше, не так синтетически". Export needs paid SynthV Pro $99 + voice; waiting Pavel's buy decision. Only community MCP (ocadaruma/mcp-svstudio, local Claude Desktop) exists; not needed — we generate MIDI+lyrics and import.
Details + how-to: /mnt/project-files/song-pipeline/NEXT.md and tools/README.md in repo. See [[review-2026-11-29]].
