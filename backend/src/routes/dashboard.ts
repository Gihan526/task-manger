import { Router } from "express";
import { and, eq, lt, count, ne, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import type { TaskStatus } from "@/db/schema";
import { requireSession, type AuthedRequest } from "@/middlewares/session";

const router = Router();

router.use(requireSession);

async function countWhere(userId: string, ...extra: SQL[]) {
  const [row] = await db
    .select({ value: count() })
    .from(tasks)
    .where(and(eq(tasks.userId, userId), ...extra));
  return Number(row?.value ?? 0);
}

/**
 * GET /api/dashboard/stats
 * Returns task counts grouped by status plus overdue (not completed, past due).
 */
router.get("/stats", async (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const now = new Date();

  const statuses: TaskStatus[] = ["pending", "in_progress", "completed"];

  const [total, pending, inProgress, completed, overdue] = await Promise.all([
    countWhere(userId),
    countWhere(userId, eq(tasks.status, statuses[0])),
    countWhere(userId, eq(tasks.status, statuses[1])),
    countWhere(userId, eq(tasks.status, statuses[2])),
    countWhere(userId, lt(tasks.dueDate, now), ne(tasks.status, statuses[2])),
  ]);

  res.json({
    total,
    pending,
    inProgress,
    completed,
    overdue,
  });
});

export default router;