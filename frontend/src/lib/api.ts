import "client-only";
import type {
  ApiError,
  DashboardStats,
  SortOption,
  Task,
  TaskInput,
  TaskListResponse,
  TaskPriority,
  TaskStatus,
} from "./types";

/** Custom error carrying the backend's validation payload. */
export class RequestError extends Error {
  status: number;
  body: ApiError;
  constructor(status: number, body: ApiError) {
    super(body.message ?? "Request failed");
    this.status = status;
    this.body = body;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (init?.headers) {
    const incoming = init.headers as Record<string, string>;
    for (const [k, v] of Object.entries(incoming)) headers[k] = v;
  }

  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers,
  });

  if (!res.ok) {
    let body: ApiError = { message: res.statusText };
    try {
      body = (await res.json()) as ApiError;
    } catch {
      /* keep default */
    }
    throw new RequestError(res.status, body);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export interface ListTasksParams {
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

function buildQuery(params: ListTasksParams): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== null) {
      q.set(key, String(value));
    }
  }
  const qs = q.toString();
  return qs ? `?${qs}` : "";
}

export const tasksApi = {
  list: (params: ListTasksParams = {}) =>
    request<TaskListResponse>(`/api/tasks${buildQuery(params)}`),

  get: (id: string) => request<Task>(`/api/tasks/${id}`),

  create: (input: TaskInput) =>
    request<Task>(`/api/tasks`, {
      method: "POST",
      body: JSON.stringify(input),
    }),

  update: (id: string, input: Partial<TaskInput>) =>
    request<Task>(`/api/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    request<void>(`/api/tasks/${id}`, { method: "DELETE" }),
};

export const dashboardApi = {
  stats: () => request<DashboardStats>(`/api/dashboard/stats`),
};