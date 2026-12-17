#!/bin/sh
set -e

cd /app/backend
pnpm exec prisma migrate deploy

exec node src/server.js
