#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
tmp=/private/tmp/rock-doc
mkdir -p "$tmp"
[[ ${1:-} == reusar ]] || python3 voz.py
clang -O3 -I "$tmp" trilha.c -o "$tmp/trilha"
"$tmp/trilha" | ffmpeg -v error -y -f f32le -ar 48000 -ac 2 -i - -af "loudnorm=I=-26.2:TP=-5:LRA=9,aresample=48000,apad,atrim=end=265" "$tmp/musica.wav"
ffmpeg -v error -y -i "$tmp/abertura-narrada.mp4" -i "$tmp/fala.wav" -i "$tmp/musica.wav" -i ../abertura/trilha.m4a -filter_complex "
[0:a]aresample=48000,atrim=end=35,asetpts=PTS-STARTPTS[prologo];
[2:a]asplit[stereo][solo];
[stereo][1:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.93:level=false:latency=true[mix];
[prologo][mix]concat=n=2:v=0:a=1[master];
[3:a]aresample=48000,atrim=end=35,asetpts=PTS-STARTPTS[intro];
[intro][solo]concat=n=2:v=0:a=1[instr]" -map "[master]" -c:a aac -b:a 192k "$tmp/master.m4a" -map "[instr]" -c:a aac -b:a 160k "$tmp/sem-voz.m4a"
