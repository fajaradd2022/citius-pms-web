# Citius PMS - satu image untuk `app` (Next.js) dan `worker` (pg-boss). PRD §13.1.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 TZ=Asia/Jakarta
RUN apk add --no-cache tzdata
COPY --from=build /app ./
EXPOSE 3000
# Default: aplikasi web. Worker: `command: npx tsx src/worker/index.ts` (lihat docker-compose.yml).
CMD ["npx", "next", "start", "-p", "3000"]
