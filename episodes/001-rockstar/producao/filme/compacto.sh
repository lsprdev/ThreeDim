#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
ffmpeg -nostdin -xerror -v error -y -i rockstar.mp4 -map 0:v -map 0:a -map_chapters 0 -filter_threads 4 -vf 'scale=1280:720:flags=lanczos' -c:v libx264 -preset veryfast -crf 22 -maxrate 3300k -bufsize 6600k -pix_fmt yuv420p -threads 6 -g 72 -c:a copy -movflags +faststart rockstar-720p.tmp.mp4
mv rockstar-720p.tmp.mp4 rockstar-720p.mp4
