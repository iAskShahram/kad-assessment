.PHONY: setup run stop test

setup:
	docker compose build

run:
	docker compose up -d

stop:
	docker compose down

test:
	cd harness && npm install && npx playwright test
