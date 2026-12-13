#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
export DYLD_LIBRARY_PATH="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64"
r=/private/tmp/rock-render
if [[ ! -x "$r" || render.cpp -nt "$r" ]]; then clang++ -std=c++17 -O3 render.cpp -o "$r"; fi
if [[ "$1" == "sample" ]]; then
 shift
 node frames.cjs 480 270 "$@" | "$r" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -video_size 480x270 -i - -vf "vflip,tile=3x$((($#+2)/3))" -frames:v 1 -q:v 2 /private/tmp/rock-sample.jpg
else
 node frames.cjs 1920 1080 | "$r" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -framerate 24 -video_size 1920x1080 -i - -vf vflip -c:v libx264 -preset veryfast -crf 15 -pix_fmt yuv420p -threads 5 /private/tmp/rock-clean.mp4
fi
