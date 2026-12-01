# Gateway Nginx - Security Hardened
FROM nginx:alpine3.20

# Install security updates, dumb-init, and wget for health checks
RUN apk add --no-cache --upgrade dumb-init wget

# Copy nginx config (build context is repo root)
COPY gateway/nginx.conf /etc/nginx/nginx.conf

# Create cache directories with proper permissions
RUN mkdir -p /var/cache/nginx /var/log/nginx /tmp/nginx && chown -R nginx:nginx /var/cache/nginx /var/log/nginx /tmp/nginx

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/health || exit 1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["nginx", "-g", "daemon off;"]
