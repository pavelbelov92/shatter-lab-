# AGENTS.md

Instructions for AI coding agents (OpenAI Codex and others) working in this repo.

1. **Read [`CLAUDE.md`](CLAUDE.md) first and follow it.** It is the single source of truth: what the game is, the owner's decisions, how he likes to work, what is live, what is next, and the code map. The name says "Claude", but it applies to every agent.
2. Then read `handoff/memory/MEMORY.md` and the topic notes next to it in `handoff/memory/` for details.
3. Where older files disagree (`handoff/HANDOFF.md`, `research/` on branch `research/market-and-product-audit`), `CLAUDE.md` wins.

Key rules from CLAUDE.md, in short:
- Reply to the owner (Pavel) in Russian, short, very simple words. Product UI stays in English.
- Push to `main` = deploy to the live site. Work on a branch, open a PR, and merge only after Pavel says "да". Same for spending money or publishing anything.
- The repo is public: never commit keys, emails or personal data.
- After big changes, update `CLAUDE.md` so the next agent sees the current state.
