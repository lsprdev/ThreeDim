#!/bin/bash
# Atualiza a capa a partir da abertura sem legendas.
set -eo pipefail
cd "$(dirname "$0")"
clean=/private/tmp/rock-clean.mp4
ffmpeg -v error -y -ss 25.54 -i "$clean" -frames:v 1 -q:v 2 ../poster.jpg
