# Multi-stage Dockerfile
# 1) Build the React client
# 2) Install server dependencies and copy built client into `server/public`
# 3) Run the Express server

FROM node:20-slim AS builder-client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:20-slim AS builder-server
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ ./
# Copy built client into server/public
COPY --from=builder-client /app/client/dist ./public

FROM node:20-slim
WORKDIR /app/server
COPY --from=builder-server /app/server ./
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "index.js"]
