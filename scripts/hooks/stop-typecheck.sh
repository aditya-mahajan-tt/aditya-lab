#!/usr/bin/env bash
# Claude Code Stop hook: block the agent from finishing on a red typecheck.
# Exit 2 + stderr feeds the errors back to Claude; exit 0 lets it stop.
set -u
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

# Fresh clone without dependencies: nothing to check, don't block.
[ -d node_modules ] || exit 0

# Already continuing because of this hook: let it stop rather than loop forever.
input="$(cat)"
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

if ! out="$(npm run --silent typecheck 2>&1)"; then
  printf 'Typecheck failed — fix these before finishing:\n%s\n' "$out" >&2
  exit 2
fi
exit 0
