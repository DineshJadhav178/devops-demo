
# Stage 1: Build frontend
FROM node:22-alpine AS frontend-build

WORKDIR /app/client

COPY client/package*.json ./

RUN npm ci

COPY client/ .

RUN npm run build


# Stage 2: Build backend
FROM node:22-alpine

WORKDIR /app

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY backend/ ./backend/

# Copy frontend build output
COPY --from=frontend-build /app/client/dist ./backend/dist

WORKDIR /app/backend

ENV NODE_ENV=production

EXPOSE 3000

CMD ["npm", "start"]

