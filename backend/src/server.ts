import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "@/env";
import authRoutes from "@/routes/auth";
import taskRoutes from "@/routes/tasks";
import dashboardRoutes from "@/routes/dashboard";
import type { Request, Response, NextFunction } from "express";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(morgan("dev"));

/**
 * better-auth handler must receive the raw request body, so it is mounted
 * BEFORE express.json(). Non-auth routes mount express.json() themselves
 * via the sub-routers' body parsing below.
 */
app.use("/api/auth", authRoutes);

// JSON body parsing only for non-auth API routes.
app.use("/api/tasks", express.json(), taskRoutes);
app.use("/api/dashboard", express.json(), dashboardRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(env.PORT, () => {
  console.log(`Backend running on http://localhost:${env.PORT}`);
});