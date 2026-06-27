FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# .dockerignore should exclude node_modules, .git, .env*, etc.
COPY . ./

# ── final image ──────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache ca-certificates curl && \
    addgroup -S appgroup && adduser -S appuser -G appgroup

# copy only the production deps and source — not the full builder fs
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/index.js ./
COPY --from=builder /app/public ./public

RUN chown -R appuser:appgroup /app
USER appuser

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

CMD ["node", "index.js"]