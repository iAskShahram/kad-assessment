# syntax=docker/dockerfile:1

# Builder: install all deps and compile TypeScript to JavaScript.
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Production deps only, resolved in an isolated layer for the runtime stage.
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Runtime: minimal image, non-root, compiled output + prod deps only.
FROM node:22-alpine AS runner

WORKDIR /app

RUN addgroup -g 10001 -S nodejs && \
    adduser -u 10001 -S nodejs -G nodejs

COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --chown=nodejs:nodejs package.json ./

ENV NODE_ENV=production
ENV PORT=8000

USER nodejs

EXPOSE 8000

CMD ["node", "dist/index.js"]
