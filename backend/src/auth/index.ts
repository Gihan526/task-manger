import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "@/env";
import { db } from "@/db";
import * as schema from "@/db/schema";

/**
 * better-auth configuration.
 * - email/password enabled (login + logout)
 * - signup DISABLED — the admin user is seeded via `npm run db:seed`.
 * - trustedOrigins includes the frontend so cross-origin cookies resolve.
 */
export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BACKEND_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  trustedOrigins: [env.FRONTEND_URL],
});