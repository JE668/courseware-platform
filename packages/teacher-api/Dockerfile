# Teacher API - Security Hardened Multi-stage Build
FROM node:20-alpine3.21 AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache --upgrade libc6-compat openssl
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json ./packages/core/
COPY packages/sim-kernels/package.json ./packages/sim-kernels/
COPY packages/three-world/package.json ./packages/three-world/
COPY packages/teacher-api/package.json ./packages/teacher-api/

# Install ALL dependencies (cached layer)
RUN corepack enable pnpm && pnpm install --frozen-lockfile --prefer-offline --prod=false

# Generate Prisma client
COPY packages/teacher-api/prisma ./packages/teacher-api/prisma/
RUN cd packages/teacher-api && pnpm db:generate

# Build stage
FROM base AS builder
WORKDIR /app
RUN corepack enable pnpm
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build core packages first (cached layer if deps unchanged)
RUN cd packages/core && pnpm build
RUN cd packages/sim-kernels && pnpm build
RUN cd packages/three-world && pnpm build

# Build teacher-api
RUN cd packages/teacher-api && pnpm build

# Production image - minimal with security updates
FROM node:20-alpine3.21 AS runner
WORKDIR /app
ENV NODE_ENV=production

# Install security updates and dumb-init only
RUN apk add --no-cache --upgrade dumb-init && which dumb-init

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nestjs

# Copy built application
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/package.json ./package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/prisma ./prisma

# Copy built core packages (REQUIRED for @courseware/core imports)
COPY --from=builder --chown=nestjs:nodejs /app/packages/core/dist ./packages/core/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/core/package.json ./packages/core/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/sim-kernels/dist ./packages/sim-kernels/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/sim-kernels/package.json ./packages/sim-kernels/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/three-world/dist ./packages/three-world/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/three-world/package.json ./packages/three-world/package.json

# Install production dependencies only (no dev deps in final image)
COPY --from=builder --chown=nestjs:nodejs /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nestjs:nodejs /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder --chown=nestjs:nodejs /app/packages/core/package.json ./packages/core/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/sim-kernels/package.json ./packages/sim-kernels/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/three-world/package.json ./packages/three-world/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/package.json ./packages/teacher-api/package.json

RUN corepack enable pnpm && pnpm install --prod --frozen-lockfile --prefer-offline --ignore-scripts && pnpm store prune

USER nestjs

EXPOSE 3001
ENV PORT=3001

# Health check with better timeout
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -q --spider http://localhost:3001/api/health || exit 1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
