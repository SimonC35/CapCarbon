# syntax=docker/dockerfile:1
# Build context must be the monorepo root: docker build -f apps/api/Dockerfile .

FROM node:20-alpine

# Prisma schema engine requires OpenSSL on Alpine
RUN apk add --no-cache openssl

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy manifests first for layer caching
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY packages/types/package.json ./packages/types/package.json
COPY apps/api/package.json ./apps/api/package.json

RUN pnpm install --frozen-lockfile

# Copy sources
COPY packages/types ./packages/types
COPY apps/api ./apps/api

# Build in dependency order
RUN pnpm --filter @carbonsite/types build \
 && pnpm --filter @carbonsite/api exec prisma generate \
 && pnpm --filter @carbonsite/api build

ENV NODE_ENV=production
EXPOSE 3001

# Run migrations then start the server
CMD ["sh", "-c", "pnpm --filter @carbonsite/api exec prisma db push --accept-data-loss && node apps/api/dist/server.js"]
