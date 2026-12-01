.PHONY: serve test test-audit bench docker-up docker-down

serve:
	python3 99_server.py

test:
	npm test

test-audit:
	npm run test:audit-regressions

bench:
	node scripts/bench-core.cjs

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down
