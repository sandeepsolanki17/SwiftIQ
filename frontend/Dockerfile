# SwiftIQ — Frontend Dockerfile
# Multi-stage: Node build + Nginx serve

# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install deps first (layer cache friendly)
COPY package*.json ./
RUN npm ci --prefer-offline

# Copy source and build
COPY . .
# VITE_API_URL defaults to empty — nginx proxy handles /api/ routing
RUN npm run build

# ── Stage 2: Serve ────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Copy Vite build output
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx config (SPA routing + API proxy)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Nginx runs on port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
