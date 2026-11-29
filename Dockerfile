# Multi-stage Dockerfile for DevBrain (Node 22 LTS for Vite & Tailwind v4)
FROM node:22-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Production Server Stage
FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
COPY server/package*.json ./server/
RUN npm install --prefix server --production

COPY server/ ./server/
COPY --from=client-builder /app/client/dist ./client/dist

EXPOSE 5000
ENV PORT=5000
ENV NODE_ENV=production

CMD ["node", "server/src/index.js"]
