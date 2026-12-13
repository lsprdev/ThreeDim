#!/bin/zsh
# https://github.com/elevenlabs/plugin/blob/main/INSTALL.md#codex
set -euo pipefail

# Use o perfil deste agente, mesmo quando o Finder abrir outro shell.
export CODEX_HOME="$HOME/.codex-work"
cd "$HOME"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v codex >/dev/null || ! command -v node >/dev/null; then
  bins=("$HOME"/.nvm/versions/node/*/bin/codex(NnOn))
  if (( ${#bins} )); then export PATH="${bins[1]:h}:$PATH"; fi
fi
if [[ ! -d "$CODEX_HOME" ]] || ! command -v codex >/dev/null; then
  print -u2 'O perfil .codex-work ou a CLI do Codex não foi encontrado neste Mac.'
  exit 1
fi

print "Configurando o ElevenLabs em $CODEX_HOME"
codex --version
print '1/3   Verificando o catálogo oficial do ElevenLabs…'
if ! codex plugin marketplace list --json | python3 -c '
import json, sys
sys.exit(not any(m["name"] == "elevenlabs" for m in json.load(sys.stdin)["marketplaces"]))
'; then
  codex plugin marketplace add elevenlabs/plugin
fi

print '2/3   Verificando a instalação do plugin…'
if ! codex plugin list --marketplace elevenlabs --json | python3 -c '
import json, sys
sys.exit(not json.load(sys.stdin)["installed"])
'; then
  codex plugin add elevenlabs@elevenlabs
fi

print '3/3   Autorize o ElevenLabs no navegador. Mantenha esta janela aberta.'
# O comando "get" de algumas versões da CLI só lista servidores explícitos.
# Se houver um servidor com o mesmo nome, confira o destino antes do login.
if codex mcp get elevenlabs --json >/dev/null 2>&1; then
  codex mcp get elevenlabs --json | python3 -c '
import json, sys
server = json.load(sys.stdin)
if not server["enabled"] or server["transport"].get("url") != "https://api.us.elevenlabs.io/v1/mcp":
    sys.exit("O servidor elevenlabs está desativado ou usa outro endereço. Login interrompido.")
'
fi
codex mcp login elevenlabs
print 'Login concluído. Abra uma nova conversa neste projeto para carregar o plugin.'
