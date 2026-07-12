FROM node:20-alpine AS deps
WORKDIR /app

COPY package*.json ./
COPY pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN corepack enable && corepack prepare pnpm@10.14.0 --activate && pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN corepack enable && corepack prepare pnpm@10.14.0 --activate && pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app .

RUN corepack enable && corepack prepare pnpm@10.14.0 --activate

EXPOSE 3000 4000

CMD ["pnpm", "--filter", "@groweasy/api", "start"]