#!/bin/bash
set -euo pipefail
export DYLD_LIBRARY_PATH="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64"
if ! test -e renderer;then clang++ -std=c++17 -O3 "$SRC/render.cpp" -o renderer;fi
w=$1; mode=$2
for i in 0 1 2 3 4; do
  if [[ $mode == 1 ]];then
    node film.cjs "$w" "$i" 1 | ./renderer 2>/dev/null | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -framerate 30 -video_size "${w}x$((w*16/9))" -i - -vf "vflip,scale=160:284,tile=3x1" -frames:v 1 -q:v 2 "p$i.jpg"
  else
    node film.cjs "$w" "$i" 0 | ./renderer 2>/dev/null | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -framerate 30 -video_size "${w}x$((w*16/9))" -i - -vf vflip -pix_fmt yuv420p -c:v libx264 -preset veryfast -crf 13 -threads 4 "p$i.mp4"
  fi
done
if [[ $mode == 1 ]];then
ffmpeg -loglevel error -y -i "p%d.jpg" -vf "tile=1x5:padding=1" -frames:v 1 -q:v 2 preview.jpg
fi
