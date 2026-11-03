#!/usr/bin/env bash
# Prepare a fresh container (cloud session) for rendering: node modules, numpy, ffmpeg. Safe to run twice.
set -e
cd "$(dirname "$0")/.."
[ -d node_modules/remotion ] || npm ci --no-audit --no-fund
python3 -c "import numpy" 2>/dev/null || pip install -q numpy
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
echo "setup ok"
