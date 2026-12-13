#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
export DYLD_LIBRARY_PATH="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64"
dir=/private/tmp/rock-doc
mkdir -p "$dir"
r="$dir/renderer"
if [[ ! -x "$r" || ../render.cpp -nt "$r" ]]; then clang++ -std=c++17 -O3 ../render.cpp -o "$r";fi
a=${1:-11};b=${2:-52};mode=${3:-render}
if [[ "$mode" == sample || "$mode" == edges ]];then
 n=$((b-a+1));cols=3
 if [[ "$mode" == edges ]];then n=$((n*3));fi
 node quadros.cjs 640 360 "$a" "$b" "$mode" | "$r" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -video_size 640x360 -i - -vf "vflip,scale=416:234,tile=${cols}x$(((n+cols-1)/cols))" -frames:v 1 -q:v 2 "$dir/test$a.jpg"
else
 W=${WIDTH:-1280};H=$((W*9/16))
 node quadros.cjs "$W" "$H" "$a" "$b" "$mode" | "$r" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -framerate 24 -video_size "${W}x${H}" -i - -vf vflip -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p -threads 5 "$dir/ch$a.tmp.mp4"
 mv "$dir/ch$a.tmp.mp4" "$dir/ch$a.mp4"
fi
