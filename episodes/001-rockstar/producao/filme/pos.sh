#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
tmp=/private/tmp/rock-doc
mkdir -p "$tmp"
swiftc -O -module-cache-path /private/tmp/rock-swift-cache arte.swift -o "$tmp/titulos"
if (( $# == 0 )); then set -- 11 18 25 32 40 46; fi
for n in "$@";do
  case $n in
   11) start=35;end=80;;
   18) start=80;end=125;;
   25) start=125;end=170;;
   32) start=170;end=220;;
   40) start=220;end=260;;
   46) start=260;end=300;;
   *) exit 2;;
  esac
  echo "Composição $n $(date)"
  ffmpeg -v error -threads 3 -i "$tmp/ch$n.mp4" -filter_threads 4 -vf scale=1920:1080:flags=lanczos -pix_fmt rgba -f rawvideo - | "$tmp/titulos" $((24*start)) $((24*end)) | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -framerate 24 -video_size 1920x1080 -i - -filter_threads 3 -c:v libx264 -threads 5 -crf 17 -preset veryfast -pix_fmt yuv420p -g 96 -video_track_timescale 12288 "$tmp/v$n.tmp.mp4"
  mv "$tmp/v$n.tmp.mp4" "$tmp/v$n.mp4"
done
