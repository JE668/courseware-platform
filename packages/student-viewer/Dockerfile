# Student Viewer - Multi-stage build (Nginx + Vite)
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files and lockfile
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core/package.json ./packages/core/
COPY packages/sim-kernels/package.json ./packages/sim-kernels/
COPY packages/three-world/package.json ./packages/three-world/
COPY packages/student-viewer/package.json ./packages/student-viewer/
COPY tsconfig.base.json ./

# Install ALL dependencies (not filtered) so all packages can be built
RUN corepack enable pnpm && pnpm install --frozen-lockfile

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

# Build student-viewer
RUN cd packages/student-viewer && pnpm build

# Ensure models directory exists in builder for copy
RUN mkdir -p /app/packages/student-viewer/public/models

# Production stage - Nginx
FROM nginx:alpine AS runner

# Copy nginx config
COPY packages/student-viewer/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets
COPY --from=builder /app/packages/student-viewer/dist /usr/share/nginx/html

# Copy models (empty dir if none exist)
COPY --from=builder /app/packages/student-viewer/public/models /usr/share/nginx/html/models

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
