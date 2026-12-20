PORT ?= 4317
APP = ThreeDim\ Studio.app/Contents/MacOS/ThreeDim
DEPS = node_modules/@modelcontextprotocol/sdk/package.json

.PHONY: studio app desktop check-app web painel serve setup check mcp acervo check-acervo check-audio check-pautas check-roteiro-htis check-finais

studio: app

app: desktop
	@open "ThreeDim Studio.app"

desktop: $(APP)

$(APP): desktop/main.swift desktop/build.sh desktop/icon.ts studio/mark.svg | $(DEPS)
	@sh desktop/build.sh

check-app: desktop
	@$(APP) --check

web: $(DEPS)
	@pnpm studio "$(PORT)" --open

painel: $(DEPS)
	@pnpm studio "$(PORT)" --painel --open

serve: $(DEPS)
	@pnpm studio "$(PORT)"

acervo: $(DEPS)
	@node library/registrar.ts

check-acervo: $(DEPS)
	@node --test studio/parts.integration.ts

mcp:
	@node studio/mcp.ts

setup $(DEPS):
	@pnpm install --frozen-lockfile

check-audio:
	@python3 -B -m unittest engine.production.test_elevenlabs

check-pautas: $(DEPS)
	@python3 -B .agents/skills/pautas-tech/scripts/test_coletar.py
	@node --test channels/hightechinseconds/pautas/montar.test.mjs

check-roteiro-htis: $(DEPS)
	@node --test channels/hightechinseconds/revisar.test.mjs

check-finais: $(DEPS)
	@node --test channels/hightechinseconds/motion/finalizar.test.mjs episodes/026-giroscopio/giro.test.mjs

check: $(DEPS) check-audio check-pautas check-roteiro-htis check-finais
	@pnpm typecheck
	@pnpm test
	@pnpm test:studio
