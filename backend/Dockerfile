# Backend (Express + better-auth) on Bun.
# Context is the repo root so bun workspaces install correctly.
FROM oven/bun:1-alpine
WORKDIR /app

COPY package.json bun.lock ./
COPY backend/package.json backend/tsconfig.json backend/drizzle.config.ts backend/
COPY backend/src ./backend/src

RUN bun install --frozen-lockfile

WORKDIR /app/backend
EXPOSE 4000

# Bun runs TypeScript natively and resolves tsconfig path aliases.
CMD ["bun", "src/server.ts"]