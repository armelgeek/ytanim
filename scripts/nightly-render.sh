#!/usr/bin/env bash
# Render series episodes FR + EN one after the other, then check each MP4 (duration, loudness) and make a
# contact sheet (1 image every 6 s) to look at before delivering.
#   bash scripts/nightly-render.sh ms12 ms13 ms14
#   LANGS=en bash scripts/nightly-render.sh ms24      (one language only)
# Output: out/<id>-<lang>/{mp4,jpg,txt} + out/<id>-<lang>/sheet.png ; one summary line per video.
cd "$(dirname "$0")/.."
mkdir -p out
LOG=out/nightly-render.log
: > "$LOG"
LANGS=${LANGS:-fr,en}
for e in "$@"; do
  for l in ${LANGS//,/ }; do rm -rf "out/$e-$l"; done
  if npm run render -- "$e" --lang "$LANGS" >> "$LOG" 2>&1; then
    for l in ${LANGS//,/ }; do
      f="out/$e-$l/$e-$l.mp4"
      d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
      lufs=$(ffmpeg -nostats -i "$f" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}')
      ffmpeg -v error -y -i "$f" -vf "fps=1/6,scale=270:480,tile=6x2" -frames:v 1 "out/$e-$l/sheet.png"
      echo "OK $e-$l duration=${d%.*}s loudness=${lufs}LUFS sheet=out/$e-$l/sheet.png"
    done
  else
    echo "FAILED $e (see $LOG)"
  fi
done
