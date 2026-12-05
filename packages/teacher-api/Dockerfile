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

# Generate Prisma client (platform specific engine) - reused by the runner stage
COPY packages/db/prisma ./packages/db/prisma/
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

# Install security updates, dumb-init, su-exec (drop privileges for the API after
# running first-boot init as root) + openssl + musl compat (Prisma engines need them)
RUN apk add --no-cache --upgrade dumb-init su-exec openssl libc6-compat

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nestjs

# --- workspace skeleton: manifests only, so pnpm rebuilds the exact locked dependency graph ---
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nestjs:nodejs /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder --chown=nestjs:nodejs /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder --chown=nestjs:nodejs /app/.npmrc ./.npmrc
COPY --from=builder --chown=nestjs:nodejs /app/packages/core/package.json ./packages/core/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/sim-kernels/package.json ./packages/sim-kernels/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/three-world/package.json ./packages/three-world/package.json
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/package.json ./packages/teacher-api/package.json

# --- all dependencies (need prisma CLI + tsx for first-run auto-init) ---
# pnpm workspace layout: each package keeps its own node_modules, so the app must run
# from /app/packages/teacher-api (node resolves packages/teacher-api/node_modules first).
RUN corepack enable pnpm && pnpm install --frozen-lockfile --prefer-offline --ignore-scripts && pnpm store prune

# --- Prisma client generated in the deps stage (alpine engine) ---
COPY --from=deps /app/node_modules/.pnpm/@prisma+client@*/node_modules/.prisma /tmp/prisma-client
RUN set -eux; \
    target="$(ls -d node_modules/.pnpm/@prisma+client@*/node_modules | head -n 1)"; \
    test -n "$target"; \
    mkdir -p "$target/.prisma"; \
    cp -R /tmp/prisma-client/. "$target/.prisma/"; \
    rm -rf /tmp/prisma-client

# --- application code ---
COPY --from=builder --chown=nestjs:nodejs /app/packages/teacher-api/dist ./packages/teacher-api/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/core/dist ./packages/core/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/sim-kernels/dist ./packages/sim-kernels/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/three-world/dist ./packages/three-world/dist
COPY --from=builder --chown=nestjs:nodejs /app/packages/db/prisma ./packages/db/prisma

# --- first-run auto-init assets: admin/knowledge-point scripts + content data ---
COPY --from=builder --chown=nestjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nestjs:nodejs /app/packages/teaching-content ./packages/teaching-content
# Put the entrypoint on PATH with a stable absolute path, and invoke it via `sh`
# (not relying on the shebang / exec bit, which caused ENOENT under dumb-init).
COPY --from=builder /app/packages/teacher-api/docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh \
  && ls -l /usr/local/bin/entrypoint.sh \
  && sh -n /usr/local/bin/entrypoint.sh \
  && echo "entrypoint OK"

# Run from the workspace package directory so node resolves packages/teacher-api/node_modules
WORKDIR /app/packages/teacher-api
ENV PORT=3001
# NOTE: the container main process runs as root so the entrypoint's first-boot init
# (prisma db push needs to write node_modules/@prisma/engines) can succeed. The entrypoint
# drops back to the unprivileged `nestjs` user via `su-exec` right before exec'ing the API,
# so the long-running server is still non-root.

EXPOSE 3001

# Healthcheck: generous start_period because first boot auto-initializes the DB
# (schema push + knowledge-point import + optional admin creation) before listening.
HEALTHCHECK --interval=10s --timeout=10s --start-period=180s --retries=12 \
  CMD wget -q --spider http://localhost:3001/api/health || exit 1

# Use dumb-init for proper signal handling; entrypoint auto-inits empty DB then starts API
ENTRYPOINT ["dumb-init", "--", "sh", "/usr/local/bin/entrypoint.sh"]
CMD ["node", "dist/main.js"]
