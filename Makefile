PORT ?= 4317

.PHONY: studio serve setup check

# Use "make" ou "make studio" para abrir o seletor de projetos.
studio: node_modules/three/package.json
	@pnpm studio "$(PORT)" --open

serve: node_modules/three/package.json
	@pnpm studio "$(PORT)"

setup node_modules/three/package.json:
	@pnpm install --frozen-lockfile

check: node_modules/three/package.json
	@pnpm typecheck
	@pnpm test
	@pnpm test:studio
