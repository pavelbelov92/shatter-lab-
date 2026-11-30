---
name: game-tour-analytics
description: What PR #8 (29.11) built — tour/venues, tour pass fake door A/B, Daily Drop, Supabase analytics — and where it lives
metadata:
  type: project
  modified: 2026-11-29T13:45:53.731Z
---
PR #8 (branch claude/project-thread-ydjal9), 29.11.2026, "finish the game before music". Merged + live 29.11 13:47 UTC with Pavel's yes; live event send to Supabase verified.
- Tour = `TOUR` table in src/app.js (songs swappable there). Garage 2 sets free; Bar, Club, Theater, Arena 1 set each. Set = 3 quick drops, line (LH entries l1-l3: earlier cut, 2 notes), Headliner (hook or chorus). Garage set 2 ends with Lights Up 3 turns (singer finishes); Theater River Road 4 turns; Arena Lights Up 4 turns. setNo = flat index in tour (old sih-set carries over).
- Tour pass fake door: auto-opens once after Garage done (7 s, after best moment), and on "On to the Bar". A/B per phone in localStorage sih-ab; ?pw=a|b. Nothing charged; door says so. Test links: ?tour=all&venue=arena.
- Daily Drop: dayNo from 2026-11-29 local, pool DAILY_POOL, 3 tries, ?daily.
- Analytics: Supabase project "sing-it-home" (id jepgiymherrulvscuysr, us-east-1, free tier; created with Pavel's OK 29.11). Table public.events insert-only; RPC funnel(p_days), daily_stats(p_day). Schema in tools/supabase-events.sql. /stats/ reads funnel. Free tier pauses after ~7 days with no traffic. Cloud container can't reach supabase.co (proxy 403) — test via Supabase MCP execute_sql with `set local role anon`.
- 29.11 PR #10 merged + live 15:04 UTC (Pavel's yes): less on screen (one status, no meter/tally, venue-only label), auto next line after hit (autoNext/stopAuto), color flood from word, crowdK() by venue, venue title card (titleCard), "Your chorus" replay after chorus Headliner (yourChorus/endReplay, takes grabbed per drop), one-screen tour pass.
- "Five visual fixes" = commit fe0eb92, already in main. Closed.
See [[review-2026-11-29]], [[song-pipeline]].
