import { Router } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "@/auth";

const router = Router();

/**
 * Mounts better-auth's handler for all /api/auth/* endpoints
 * (sign-in, sign-out, get-session, etc.). Signup is disabled in auth config.
 *
 * NOTE: express.json() must NOT run before this handler — configured in server.ts
 * so json parsing only applies to non-auth routes.
 */
router.all("/*", toNodeHandler(auth));

export default router;