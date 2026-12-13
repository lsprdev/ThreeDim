#!/bin/bash
# Local rebuild. No generation or web requests.
set -euo pipefail
cd "$(dirname "$0")"
python3 montar.py
bash ../render.sh
bash ../finalizar.sh
bash audio.sh
for interval in "11 17" "18 24" "25 31" "32 39" "40 45" "46 52";do
  read -r a b <<< "$interval"
  W=1152
  if [[ "$a" == 11 || "$a" == 32 ]];then W=1280;fi
  WIDTH="${WIDTH:-$W}" bash render.sh "$a" "$b"
done
bash pos.sh
python3 exportar.py
python3 conferir.py
bash compacto.sh
node validar.cjs
