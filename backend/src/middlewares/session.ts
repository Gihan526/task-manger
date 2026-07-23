import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "@/auth";

type SessionResult = typeof auth.$Infer.Session;

export interface AuthedRequest extends Request {
  user?: SessionResult["user"];
  session?: SessionResult["session"];
}

/**
 * Express middleware that rejects requests without a valid better-auth session.
 * Attaches `user` and `session` to the request for downstream handlers.
 */
export async function requireSession(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!result) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = result.user;
    req.session = result.session;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Unauthorized", detail: String(err) });
  }
}

export type SessionUser = SessionResult["user"];