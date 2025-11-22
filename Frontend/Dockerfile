FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ENV VITE_NODE_ENV=production
ENV NODE_ENV=production
ENV VITE_TS_NODE_TRANSPILE_ONLY=true
RUN npm run build:force

FROM node:18-alpine

WORKDIR /app

# Copy built app from builder stage
COPY --from=builder /app/dist ./dist

RUN npm install -g serve

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]