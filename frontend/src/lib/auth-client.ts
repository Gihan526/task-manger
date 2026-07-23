import { createAuthClient } from "better-auth/react";

/**
 * better-auth client. baseURL is intentionally unset so requests resolve against
 * the current origin (Next.js), which `next.config.ts` rewrites to the Express
 * backend. This keeps session cookies same-origin.
 */
export const authClient = createAuthClient();

export const {
  signIn,
  signOut,
  useSession,
} = authClient;