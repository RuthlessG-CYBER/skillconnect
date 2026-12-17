# syntax=docker/dockerfile:1
FROM node:24-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable

WORKDIR /app

# Workspace manifests first for layer caching
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY backend/package.json backend/package.json

# Install only backend + its workspace deps (skips mobile/expo)
RUN pnpm install --frozen-lockfile --filter @skillconnect/backend...

COPY backend/ backend/

RUN pnpm --filter @skillconnect/backend exec prisma generate

ENV NODE_ENV=production
EXPOSE 4000

COPY backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "src/server.js"]
