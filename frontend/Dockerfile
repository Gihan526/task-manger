# Frontend (Next.js) on Bun. Context is the repo root for workspaces.
FROM oven/bun:1-alpine
WORKDIR /app

COPY package.json bun.lock ./
COPY frontend/package.json frontend/tsconfig.json frontend/components.json frontend/postcss.config.mjs frontend/eslint.config.mjs frontend/next.config.ts frontend/
COPY frontend/src ./frontend/src
COPY frontend/public ./frontend/public

ENV NEXT_TELEMETRY_DISABLED=1
RUN bun install --frozen-lockfile

WORKDIR /app/frontend
RUN bun run build

EXPOSE 3000
CMD ["bunx", "next", "start", "-p", "3000"]