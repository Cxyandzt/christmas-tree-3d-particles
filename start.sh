#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if command -v python3 >/dev/null 2>&1; then
  exec python3 server.py "$@"
elif command -v python >/dev/null 2>&1; then
  exec python server.py "$@"
elif command -v npx >/dev/null 2>&1; then
  echo "Python not found, falling back to npx serve on http://127.0.0.1:8089 ..."
  (sleep 1 && (open "http://127.0.0.1:8089" 2>/dev/null || xdg-open "http://127.0.0.1:8089" 2>/dev/null || true)) &
  exec npx --yes serve -l 8089 .
else
  echo "Please install Python 3 or Node.js to run the local server."
  exit 1
fi
