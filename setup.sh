#!/usr/bin/env bash
set -euo pipefail

require() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1" >&2
    exit 1
  fi
}

require docker
require docker compose || true

DOMAIN_DEFAULT="intimacy.local"
read -p "Enter domain (default: ${DOMAIN_DEFAULT}): " DOMAIN
DOMAIN=${DOMAIN:-$DOMAIN_DEFAULT}

read -p "Admin email (for ACME notices, default: you@example.com): " EMAIL_FOR_ACME
EMAIL_FOR_ACME=${EMAIL_FOR_ACME:-you@example.com}

read -p "User #1 email: " USER1_EMAIL
read -p "User #2 email: " USER2_EMAIL
read -p "Admin login email (one of the two above): " ADMIN_EMAIL

rand() { openssl rand -hex 24; }

cat > .env <<EOF
DOMAIN=${DOMAIN}
EMAIL_FOR_ACME=${EMAIL_FOR_ACME}
TLS_INTERNAL=false

ADMIN_EMAIL=${ADMIN_EMAIL}
USER1_EMAIL=${USER1_EMAIL}
USER2_EMAIL=${USER2_EMAIL}

JWT_SECRET=$(rand)
JWT_EXPIRES=2h

POSTGRES_USER=intimacy
POSTGRES_PASSWORD=$(rand)
POSTGRES_DB=intimacy
POSTGRES_HOST=db
POSTGRES_PORT=5432

MINIO_ROOT_USER=intimacy$(openssl rand -hex 2)
MINIO_ROOT_PASSWORD=$(rand)
MINIO_ENDPOINT=http://minio:9000
MINIO_BUCKET=media

REDGIFS_CLIENT_ID=

VOCECHAT_URL=http://vocechat:3009

OPENWEBUI_URL=http://openwebui:8080
OLLAMA_URL=http://ollama:11434
PIPER_REST_URL=http://piper-rest:8081
EOF

echo "Launching containers..."
docker compose pull
docker compose build
docker compose up -d

echo "Waiting for core services to be healthy..."
# Simple waits
sleep 5
RETRIES=60
until docker inspect --format='{{json .State.Health.Status}}' intimacy-two-api-1 2>/dev/null | grep -q "healthy"; do
  sleep 2
  ((RETRIES--)) || { echo "API health check failed"; docker compose logs api; exit 1; }
done

echo "Seeding users..."
docker compose exec -T api node dist/seed.js

echo "Creating MinIO bucket if missing..."
docker compose exec -T api node dist/make-bucket.js

echo "All set!"
echo "Open: https://${DOMAIN}"
echo "Onboarding: https://${DOMAIN}/onboarding"
echo "Health: https://${DOMAIN}/health"
