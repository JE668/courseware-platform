# Console UI - Optimized Multi-stage Build (Nginx + Vite)
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

# Copy package files and lockfile
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json ./packages/core/
COPY packages/sim-kernels/package.json ./packages/sim-kernels/
COPY packages/three-world/package.json ./packages/three-world/
COPY packages/console-ui/package.json ./packages/console-ui/
COPY tsconfig.base.json ./

# Install ALL dependencies (cached layer)
RUN corepack enable pnpm && pnpm install --frozen-lockfile --prefer-offline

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

# Build console-ui
RUN cd packages/console-ui && pnpm build

# Ensure models directory exists in builder for copy
RUN mkdir -p /app/packages/console-ui/public/models

# Production stage - Nginx
FROM nginx:alpine AS runner

# Install dumb-init for signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup --system --gid 1001 nginx && adduser --system --uid 1001 -G nginx nginx

# Copy nginx config
COPY packages/console-ui/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets
COPY --from=builder --chown=nginx:nginx /app/packages/console-ui/dist /usr/share/nginx/html

# Copy models (empty dir if none exist)
COPY --from=builder --chown=nginx:nginx /app/packages/console-ui/public/models /usr/share/nginx/html/models

# Create cache directories
RUN mkdir -p /var/cache/nginx /var/log/nginx /tmp/nginx && chown -R nginx:nginx /var/cache/nginx /var/log/nginx /tmp/nginx

USER nginx

EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/health || exit 1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["nginx", "-g", "daemon off;"]
