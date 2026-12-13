#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
tmp=/private/tmp/rock-doc
mkdir -p "$tmp"
swiftc -O -module-cache-path /private/tmp/rock-swift-cache legenda.swift -o /private/tmp/rock-titles
ffmpeg -v error -i /private/tmp/rock-clean.mp4 -pix_fmt rgba -f rawvideo - | /private/tmp/rock-titles | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -framerate 24 -video_size 1920x1080 -i - -i abertura/trilha.m4a -map 0:v -map 1:a -c:a copy -c:v libx264 -threads 6 -crf 16 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$tmp/abertura.mp4"
python3 mixar.py
