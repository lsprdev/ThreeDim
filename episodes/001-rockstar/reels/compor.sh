#!/bin/bash
set -eo pipefail
printf "file 'p%s.mp4'\n" 0 1 2 3 4 > lista.txt
ffmpeg -nostdin -loglevel error -f concat -safe 0 -i lista.txt -pix_fmt rgba -f rawvideo - | ./card "$@" | ffmpeg -nostdin -y -loglevel error -f rawvideo -framerate 30 -pixel_format rgba -video_size 720x1280 -i - -i "$SRC/../rockstar.mp4" -map 0:v:0 -map 1:a:0 -map_chapters -1 -map_metadata -1 -t 10 -af "afade=t=out:st=9.80:d=0.2" -c:a aac -b:a 160k -c:v libx264 -threads 5 -crf 16 -preset veryfast -pix_fmt yuv420p -movflags +faststart "rockstar-${1:-vertical}.mp4"
