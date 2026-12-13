PORT ?= 4317
APP = ThreeDim\ Studio.app/Contents/MacOS/ThreeDim
DEPS = node_modules/@modelcontextprotocol/sdk/package.json

.PHONY: studio app desktop check-app web serve setup check mcp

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

serve: $(DEPS)
	@pnpm studio "$(PORT)"

mcp:
	@node studio/mcp.ts

setup $(DEPS):
	@pnpm install --frozen-lockfile

check: $(DEPS)
	@pnpm typecheck
	@pnpm test
	@pnpm test:studio
