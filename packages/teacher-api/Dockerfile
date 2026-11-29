# Teacher API - Multi-stage build
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json ./packages/core/
COPY packages/sim-kernels/package.json ./packages/sim-kernels/
COPY packages/three-world/package.json ./packages/three-world/
COPY packages/teacher-api/package.json ./packages/teacher-api/

# Install ALL dependencies (not filtered) so all packages can be built
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Copy prisma schema and generate client
COPY packages/teacher-api/prisma ./packages/teacher-api/prisma/
RUN cd packages/teacher-api && pnpm db:generate

# Build the application
FROM base AS builder
WORKDIR /app
RUN corepack enable pnpm
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build core packages first
RUN cd packages/core && pnpm build
RUN cd packages/sim-kernels && pnpm build
RUN cd packages/three-world && pnpm build

# Build teacher-api
RUN cd packages/teacher-api && pnpm build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

# Copy built application
COPY --from=builder /app/packages/teacher-api/dist ./dist
COPY --from=builder /app/packages/teacher-api/node_modules ./node_modules
COPY --from=builder /app/packages/teacher-api/package.json ./package.json
COPY --from=builder /app/packages/teacher-api/prisma ./prisma

# Copy built core packages
COPY --from=builder /app/packages/core/dist ./packages/core/dist
COPY --from=builder /app/packages/sim-kernels/dist ./packages/sim-kernels/dist
COPY --from=builder /app/packages/three-world/dist ./packages/three-world/dist

USER nestjs

EXPOSE 3001

ENV PORT=3001

CMD ["node", "dist/main.js"]
