FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/
RUN npm ci --workspace=backend
COPY tsconfig.base.json ./
COPY backend ./backend
RUN cd backend && npx prisma generate && npx tsc

FROM node:20-alpine AS runner
WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/
RUN npm ci --workspace=backend --omit=dev
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/node_modules/.prisma ./backend/node_modules/.prisma
EXPOSE 4000
CMD ["node", "backend/dist/index.js"]
