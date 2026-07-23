import "dotenv/config";

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  FRONTEND_URL: required("FRONTEND_URL", "http://localhost:3000"),
  BACKEND_URL: required("BACKEND_URL", "http://localhost:4000"),
  BETTER_AUTH_SECRET: required("BETTER_AUTH_SECRET"),
  DATABASE_URL: required("DATABASE_URL"),
  DATABASE_URL_POOLED: process.env.DATABASE_URL_POOLED ?? required("DATABASE_URL"),
  NODE_ENV: process.env.NODE_ENV ?? "development",
} as const;