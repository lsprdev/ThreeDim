#!/usr/bin/env bash
# Etapa interna do motor. Os planos H.264 chegam pelo pipe, sem MP4 intermediário.
set -euo pipefail
source_dir=$(cd "$(dirname "$0")" && pwd -P)
root=$(cd "$source_dir/../../.." && pwd -P)
cache="$root/.cache/threedim/001-rockstar"
work=$(pwd -P)
if [[ "$work" != "$cache"/work-* || $# != 1 ]]; then
  echo 'Execute pnpm threedim render rockstar na raiz.' >&2
  exit 1
fi
case "$1" in
  vermelho) set -- ;;
  amarelo) set -- amarelo ;;
  *) echo 'Escolha vermelho ou amarelo.' >&2; exit 1 ;;
esac

key=$({ swiftc --version; cat "$source_dir/card.swift"; } | shasum -a 256 | cut -d' ' -f1)
card="$cache/card-$key"
if [[ ! -x "$card" ]]; then
  swiftc -O -module-cache-path "$work/swift-cache" "$source_dir/card.swift" -o "$work/card"
  mv "$work/card" "$card"
fi
ffmpeg -nostdin -v error -xerror -f h264 -framerate 30 -i pipe:0 -pix_fmt rgba -f rawvideo - |
  "$card" "$@" |
  ffmpeg -nostdin -v error -xerror -f rawvideo -framerate 30 -pixel_format rgba -video_size 720x1280 \
    -i - -i "$source_dir/rockstar-vertical.mp4" -map 0:v:0 -map 1:a:0 -map_chapters -1 \
    -map_metadata -1 -c:a copy -c:v libx264 -threads 5 -crf 16 -preset veryfast \
    -pix_fmt yuv420p -movflags +faststart "$work/reel.mp4"
