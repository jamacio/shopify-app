# Production
up:
	docker compose -f docker-compose.yml up -d --remove-orphans

prod:
	docker compose -f docker-compose.yml up --remove-orphans

stop:
	docker compose -f docker-compose.yml stop

down:
	docker compose -f docker-compose.yml down -v

rebuild:
	docker compose -f docker-compose.yml down -v
	docker compose -f docker-compose.yml build --no-cache
	docker compose -f docker-compose.yml up -d --remove-orphans

# Utils
logs:
	docker compose -f docker-compose.yml logs -f

dev-logs:
	docker compose -f docker-compose.dev.yml logs -f

bash:
	docker exec -it shopify-app sh

dev-bash:
	docker exec -it shopify-app-dev sh

docker-clean:
	docker network prune -f
	docker system prune -af --volumes

run-dev:
	shopify app dev
