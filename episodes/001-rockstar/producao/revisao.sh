#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
export DYLD_LIBRARY_PATH="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64"
out=../assets/modelo
node revisao.cjs --build
clang++ -std=c++17 -O3 render.cpp -o /private/tmp/rock-revisao
node revisao.cjs 1920 1200 | /private/tmp/rock-revisao | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -video_size 1920x1200 -i - -vf 'vflip,scale=1440:900:flags=lanczos' -q:v 2 "$out/%02d.jpg"
node revisao.cjs 1920 1200 --portrait | /private/tmp/rock-revisao | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -video_size 1920x1200 -i - -vf 'vflip,scale=1440:900:flags=lanczos' -frames:v 1 -q:v 2 "$out/mascara.jpg"
ffmpeg -v error -y -i "$out/%02d.jpg" -vf 'scale=360:225,tile=3x4' -frames:v 1 -q:v 2 /private/tmp/assets-check.jpg
film=${1:-../rockstar.mp4}
node -e 'const fs=require("fs"),vm=require("vm"),{execFileSync}=require("child_process");const data=vm.runInNewContext(fs.readFileSync("../assets/dados.js","utf8")+";galeria");for(const a of data.assets){execFileSync("ffmpeg",["-loglevel","error","-y","-ss",String(Math.round(24*a.t)/24),"-i",process.argv[1],"-frames:v","1","-q:v","2","../assets/cena/"+a.id+".jpg"])}' "$film"
swiftc -O -module-cache-path /private/tmp/rock-swift-cache prancha.swift -o /private/tmp/rock-prancha
node -e 'const data=require("vm").runInNewContext(require("fs").readFileSync("../assets/dados.js","utf8")+";galeria");console.log(JSON.stringify(data.assets.map(a=>a.label)))' | /private/tmp/rock-prancha
