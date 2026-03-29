FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY worker/package*.json ./worker/
COPY backend/package*.json ./backend/
RUN npm ci --workspace=worker --workspace=backend
COPY tsconfig.base.json ./
COPY worker ./worker
COPY backend/prisma ./backend/prisma
RUN cd backend && npx prisma generate
RUN cd worker && npx tsc

FROM node:20-alpine AS runner
WORKDIR /app
COPY package*.json ./
COPY worker/package*.json ./worker/
COPY backend/package*.json ./backend/
RUN npm ci --workspace=worker --workspace=backend --omit=dev
COPY --from=builder /app/worker/dist ./worker/dist
COPY --from=builder /app/backend/node_modules/.prisma ./backend/node_modules/.prisma
CMD ["node", "worker/dist/index.js"]
