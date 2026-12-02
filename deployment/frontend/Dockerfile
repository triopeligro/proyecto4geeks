# ============================================================
# MIVIA — Frontend (Next.js 15)
# Build desde la RAÍZ del repo:
#   docker build -f deployment/frontend/Dockerfile -t mivia-frontend .
# ============================================================

# ── Etapa 1: dependencias ────────────────────────────────────
FROM node:24-alpine AS deps
WORKDIR /app/deployment/frontend
COPY deployment/frontend/package.json deployment/frontend/package-lock.json ./
RUN npm ci

# ── Etapa 2: build de producción ─────────────────────────────
FROM node:24-alpine AS builder
WORKDIR /app/deployment/frontend
COPY --from=deps /app/deployment/frontend/node_modules ./node_modules
COPY deployment/frontend/ .

# NEXT_PUBLIC_API_URL=/api → el navegador llama al mismo origen
# y el rewrite de next.config.ts proxea al backend en la red de Docker.
# HTTPAPI se inyecta en build porque los rewrites se serializan ahí.
# NEXT_BASE_PATH=/mivia → la app se sirve bajo esa subruta (Nginx multiproyecto);
# vacío = raíz (comportamiento por defecto local).
# NEXT_PUBLIC_BASE_PATH → lo mismo, pero para el cliente: Next lo inlina en el
# bundle y services/assets.ts lo usa para prefijar iconos/rutas públicas.
ARG NEXT_PUBLIC_API_URL=/api
ARG HTTPAPI=http://backend:8000
ARG NEXT_BASE_PATH=
ARG NEXT_PUBLIC_BASE_PATH=
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    HTTPAPI=$HTTPAPI \
    NEXT_BASE_PATH=$NEXT_BASE_PATH \
    NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH \
    NODE_ENV=production

RUN npm run build

# ── Etapa 3: runtime ─────────────────────────────────────────
FROM node:24-alpine AS runner
WORKDIR /app/deployment/frontend
# NEXT_BASE_PATH debe estar AQUÍ también: `next start` re-evalúa next.config.ts
# en runtime y sin esta variable arrancaría sin basePath (la home /mivia
# respondería 404 aunque el build lo tuviera).
ARG NEXT_BASE_PATH=
ENV NODE_ENV=production \
    HTTPAPI=http://backend:8000 \
    NEXT_BASE_PATH=$NEXT_BASE_PATH
COPY --from=builder /app/deployment/frontend ./

EXPOSE 3000

# -H 0.0.0.0: escucha en todas las interfaces (requerido en contenedores)
CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
