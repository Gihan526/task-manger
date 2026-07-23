import { z } from "zod";

export const priorityValues = ["low", "medium", "high"] as const;
export const statusValues = ["pending", "in_progress", "completed"] as const;

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title must be 255 characters or fewer"),
  description: z.string().max(2000).optional(),
  priority: z.enum(priorityValues, {
    required_error: "Priority is required",
    invalid_type_error: "Priority must be low, medium, or high",
  }),
  status: z.enum(statusValues, {
    required_error: "Status is required",
    invalid_type_error: "Status must be pending, in_progress, or completed",
  }),
  dueDate: z
    .coerce
    .date({ required_error: "Due date is required" })
    .min(startOfToday(), "Due date cannot be earlier than today"),
});

export const updateTaskSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title must be 255 characters or fewer")
    .optional(),
  description: z.string().max(2000).optional(),
  priority: z.enum(priorityValues).optional(),
  status: z.enum(statusValues).optional(),
  dueDate: z
    .coerce
    .date()
    .min(startOfToday(), "Due date cannot be earlier than today")
    .optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;