#!/bin/sh
# Seed the CMS on the VPS: sample content, legal pages, admin account and images (→ ./media).
# Run once from the project folder after .env is filled in:  sh scripts/vps-seed.sh
# Runs in a throwaway Node container on the host network (Supabase pooler on 127.0.0.1).
set -e
cd "$(dirname "$0")/.."
mkdir -p media
docker run --rm --network host -v "$PWD":/app -w /app node:22-alpine \
  sh -c "npm ci --no-audit --no-fund && npm run seed && npm run seed:legal"
# the app runs as uid 1001 (nextjs) and must be able to write new uploads
chown -R 1001:1001 media
