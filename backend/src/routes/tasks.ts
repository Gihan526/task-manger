import { Router } from "express";
import { and, asc, desc, eq, ilike, count } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireSession, type AuthedRequest } from "@/middlewares/session";
import { createTaskSchema, updateTaskSchema } from "@/validations/task";

const router = Router();

router.use(requireSession);

const listQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  sort: z.enum(["newest", "oldest", "dueDate"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

/**
 * GET /api/tasks
 * Supports search (title), status/priority filters, sort, and pagination.
 */
router.get("/", async (req: AuthedRequest, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid query parameters",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const { search, status, priority, sort, page, limit } = parsed.data;
  const userId = req.user!.id;

  const conditions = [eq(tasks.userId, userId)];
  if (search) conditions.push(ilike(tasks.title, `%${search}%`));
  if (status) conditions.push(eq(tasks.status, status));
  if (priority) conditions.push(eq(tasks.priority, priority));

  const order =
    sort === "oldest"
      ? asc(tasks.createdAt)
      : sort === "dueDate"
        ? asc(tasks.dueDate)
        : desc(tasks.createdAt);

  const offset = (page - 1) * limit;

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(and(...conditions))
      .orderBy(order)
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(tasks).where(and(...conditions)),
  ]);

  res.json({
    data: rows,
    meta: {
      page,
      limit,
      total: Number(totalRows[0]?.value ?? 0),
      totalPages: Math.ceil(Number(totalRows[0]?.value ?? 0) / limit),
    },
  });
});

/**
 * GET /api/tasks/:id
 */
router.get("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, req.params.id), eq(tasks.userId, userId)))
    .limit(1);

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  res.json(task);
});

/**
 * POST /api/tasks
 */
router.post("/", async (req: AuthedRequest, res) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const userId = req.user!.id;
  const [task] = await db
    .insert(tasks)
    .values({
      userId,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      priority: parsed.data.priority,
      status: parsed.data.status,
      dueDate: parsed.data.dueDate,
    })
    .returning();

  res.status(201).json(task);
});

/**
 * PUT /api/tasks/:id
 */
router.put("/:id", async (req: AuthedRequest, res) => {
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const userId = req.user!.id;
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, req.params.id), eq(tasks.userId, userId)))
    .limit(1);

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const [updated] = await db
    .update(tasks)
    .set(parsed.data)
    .where(eq(tasks.id, req.params.id))
    .returning();

  res.json(updated);
});

/**
 * DELETE /api/tasks/:id
 */
router.delete("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, req.params.id), eq(tasks.userId, userId)))
    .limit(1);

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  await db.delete(tasks).where(eq(tasks.id, req.params.id));
  res.status(204).send();
});

export default router;