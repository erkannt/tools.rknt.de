# Sync server the built bundle connects to: the one deployed for worktimer.
# Vite inlines this at build time; `make dev` falls back to ws://localhost:1234.
SYNC_URL ?= wss://worktimer-sync.rknt.de

# Runs worktimer's sync server locally alongside the vite dev server.
.PHONY: dev
dev: node_modules
	@$(MAKE) -C ../worktimer dev-server & \
	SERVER_PID=$$!; \
	trap "kill $$SERVER_PID 2>/dev/null" EXIT INT TERM; \
	npx vite --port 8080

.PHONY: build
build: node_modules
	VITE_SYNC_URL=$(SYNC_URL) npx vite build

.PHONY: prod
prod: node_modules build
	npx vite preview --port 8080

.PHONY: svelte-check
svelte-check: node_modules
	npx svelte-check --tsconfig ./tsconfig.app.json && npx tsc -p tsconfig.node.json

.PHONY: test
test: node_modules
	pnpm test

.PHONY: check
check: svelte-check test

node_modules: package.json pnpm-lock.yaml
	pnpm install --frozen-lockfile

.PHONY: clean
clean:
	rm -rf node_modules dist

.PHONY: release
release: build
	mc mirror --overwrite --remove ./dist rknt/tools/adventofgains
