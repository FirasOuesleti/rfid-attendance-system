# ---------- STAGE 1 : BUILDER ----------
FROM node:20-alpine AS builder

# Dossier de travail racine pour le repo
WORKDIR /app

# Copie des fichiers package et config depuis backend
COPY backend/package*.json backend/tsconfig.json backend/next.config.* ./backend/
# Prisma (schéma + migrations si besoin)
COPY backend/prisma ./backend/prisma

# Installation des dépendances
RUN cd backend && npm install

# Copie du reste du code backend
COPY backend ./backend

# Build Prisma client + Next.js
RUN cd backend && \
    npx prisma generate && \
    npm run build

# ---------- STAGE 2 : RUNNER ----------
FROM node:20-alpine AS runner

WORKDIR /app/backend

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copier uniquement ce qui est nécessaire au runtime
COPY --from=builder /app/backend/.next ./.next
COPY --from=builder /app/backend/node_modules ./node_modules
COPY --from=builder /app/backend/package*.json ./
COPY --from=builder /app/backend/prisma ./prisma

# Port par défaut de Next.js
EXPOSE 3000

# Commande de démarrage
CMD ["npm", "run", "start"]
