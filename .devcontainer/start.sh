#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
# Start on connection and on resume. No polling or keep-alive while idle.
if ! curl -fsS --max-time 2 http://127.0.0.1:4321/_preview/health >/dev/null 2>&1; then
  nohup node scripts/private-preview.mjs </dev/null >"$HOME/website-preview.log" 2>&1 &
fi
echo "Website preview: http://localhost:4321/"
