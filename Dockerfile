# Multi-stage Dockerfile for Render Free Tier deployment
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package manifests and lockfile
COPY package*.json bun.lock ./

# Install all dependencies
RUN npm ci || npm install

# Copy source files
COPY . .

# Run tests and production build
RUN npm run test && npm run build

# Production runtime stage
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy package manifests
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev || npm install --omit=dev

# Copy compiled server and client distribution from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/services/ingest/clickbait_config.json ./services/ingest/clickbait_config.json

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["npm", "run", "start"]
