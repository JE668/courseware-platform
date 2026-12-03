# Console UI - Security Hardened Multi-stage Build (Nginx + Vite)
FROM node:20-alpine3.21 AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache --upgrade libc6-compat
WORKDIR /app

# Copy package files and lockfile
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json ./packages/core/
COPY packages/sim-kernels/package.json ./packages/sim-kernels/
COPY packages/three-world/package.json ./packages/three-world/
COPY packages/console-ui/package.json ./packages/console-ui/
COPY tsconfig.base.json ./

# Install ALL dependencies (cached layer)
RUN corepack enable pnpm && pnpm install --frozen-lockfile --prefer-offline --prod=false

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

# Production stage - Nginx with security updates
FROM nginx:alpine3.21 AS runner

# Install security updates, dumb-init, and wget for health checks
RUN apk add --no-cache --upgrade dumb-init wget

# Copy nginx config
COPY packages/console-ui/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets (nginx user already exists in nginx:alpine)
COPY --from=builder /app/packages/console-ui/dist /usr/share/nginx/html

# Copy models (empty dir if none exist)
COPY --from=builder /app/packages/console-ui/public/models /usr/share/nginx/html/models

# Create cache directories with proper permissions
RUN mkdir -p /var/cache/nginx /var/log/nginx /tmp/nginx && chown -R nginx:nginx /var/cache/nginx /var/log/nginx /tmp/nginx /usr/share/nginx/html

# NOTE: the nginx master process must run as root here: the base image writes its pid
# file to /run/nginx.pid (root owned). Worker processes still drop to the nginx user
# through the "user nginx;" directive of the stock main nginx.conf.

EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/health || exit 1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["nginx", "-g", "daemon off;"]
