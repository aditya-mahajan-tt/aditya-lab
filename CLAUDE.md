@AGENTS.md

## Claude Code

- After UI changes, run `npm run shot` and open the PNGs in `.screenshots/` with the Read tool before describing any UI.
- A `Stop` hook (`.claude/settings.json` → `scripts/hooks/stop-typecheck.sh`) runs `npm run typecheck`; if it blocks you, fix the type errors before finishing.
- Pushes to main, force-pushes and production Vercel deploys are denied in `.claude/settings.json`; merge through a reviewed PR.
- `.env*` and `*.pem` files are deny-listed for Read; ask Aditya for any value you need from them.
