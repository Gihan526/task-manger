# Task Management System

A full-stack task management application with user authentication, a dashboard,
and complete task CRUD with search, filtering, sorting, and pagination.

- **Frontend URL:** http://localhost:3000
- **Backend URL:** http://localhost:4000

---

## Project Overview

A single-user task manager. A user logs in with default credentials, views a
dashboard summarising their tasks, and manages their tasks (create, read,
update, delete) with search, status/priority filters, sorting, and pagination.
The app is fully responsive with light/dark mode and toast notifications.

## Technology Stack

| Layer      | Technology                                                        |
| ---------- | ---------------------------------------------------------------- |
| Frontend   | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4   |
| UI         | shadcn/ui (Base UI primitives), lucide-react, sonner (toasts)    |
| Backend    | Node.js + Express 4, TypeScript, REST APIs                        |
| Auth       | better-auth (email/password, session cookies)                    |
| ORM        | Drizzle ORM (`pg` adapter)                                       |
| Database   | PostgreSQL (Supabase hosted Postgres)                             |
| Validation  | zod (shared-style schemas on both backend and frontend)          |
| Tooling    | Bun (install + dev runtime), drizzle-kit (migrations)           |
| Theming    | next-themes (dark mode)                                          |

## Architecture

```
task-manager/
├── backend/                 Express + TypeScript API
│   ├── src/
│   │   ├── auth/            better-auth config
│   │   ├── db/              Drizzle client + schema
│   │   ├── routes/          auth, tasks, dashboard
│   │   ├── middlewares/     session guard
│   │   ├── validations/     zod schemas
│   │   ├── scripts/         seed admin user
│   │   ├── env.ts
│   │   └── server.ts
│   ├── drizzle.config.ts
│   ├── .env.example
│   └── package.json
├── frontend/               Next.js (App Router) + shadcn/ui
│   ├── src/
│   │   ├── app/             (auth)/login, (app)/, (app)/tasks
│   │   ├── components/      ui + tasks
│   │   └── lib/             auth client, api client, types
│   ├── next.config.ts       rewrites /api/* -> backend (same-origin cookies)
│   ├── .env.example
│   └── package.json
├── database/migrations/    drizzle-kit generated SQL
├── docker-compose.yml
└── README.md
```

### Cross-origin cookie strategy

The browser talks only to Next.js (`:3000`). `next.config.ts` rewrites
`/api/*` to the Express backend (`:4000`), so better-auth session cookies are
**same-origin** (no `SameSite=None;Secure` + HTTPS requirement on localhost).

## Installation Instructions

Prerequisites: **Node.js >= 20** and **Bun** (tested with Bun 1.3.x). Install
Bun: `curl -fsSL https://bun.sh/install | bash`.

```bash
git clone <your-repo-url>
cd task-manager

# Install all workspace dependencies at once
bun install
```

## Environment Variables

Copy the example files and fill them in.

```bash
cp backend/.env.example backend/.env        # server + DB
cp frontend/.env.example frontend/.env      # Next.js proxy target
```

### `backend/.env`

| Variable               | Description                                              |
| ---------------------- | ------------------------------------------------------- |
| `PORT`                 | Express port (default `4000`)                           |
| `FRONTEND_URL`         | Browser origin, used for CORS + better-auth trustedOrigins |
| `BACKEND_URL`          | Public backend URL, better-auth `baseURL`                 |
| `BETTER_AUTH_SECRET`   | Secret to sign sessions — **generate a long random string** |
| `DATABASE_URL`         | Postgres connection string (see Database Setup)          |
| `DATABASE_URL_POOLED`  | Optional pooled URL; falls back to `DATABASE_URL`       |

> Generate a secret: `openssl rand -hex 32` (or `bun -e 'console.log(crypto.randomUUID())'`).

### `frontend/.env`

| Variable     | Description                                  |
| ------------ | -------------------------------------------- |
| `BACKEND_URL`| Backend the Next.js proxy targets (`http://localhost:4000`) |

## Database Setup

The schema is defined in Drizzle (`backend/src/db/schema.ts`) and migrations
are generated to `database/migrations/`.

### Create the schema (recommended)

```bash
cd backend
bun run db:push      # pushes schema to your DATABASE_URL
```

### Or apply the generated SQL manually

The generated migration is in `database/migrations/0000_*.sql`; run it against
your Postgres/Supabase project via the SQL editor or `psql`.

## Authentication — Seed the admin user

Registration is intentionally **disabled** (no sign-up page). Seed the default
admin user:

```bash
cd backend
bun run db:seed
```

Default credentials:

| Email            | Password |
| ---------------- | -------- |
| `admin@test.com` | `123456` |

## Running the Backend

```bash
cd backend
bun run dev      # hot-reload via `bun --watch`
# or
bun run build && bun run start   # compile + run with node
```

The API starts on `http://localhost:4000`.

## Running the Frontend

```bash
cd frontend
bun run dev      # http://localhost:3000
```

Open http://localhost:3000 — you will be redirected to `/login`. Default
credentials are pre-filled; click **Sign in**.

### Run everything at once (from repo root)

```bash
bun dev:backend    # terminal 1
bun dev:frontend   # terminal 2
```

## API Documentation

Base URL: `http://localhost:4000` (or `http://localhost:3000` via the proxy).

### Auth (better-auth)

| Method | Endpoint                        | Description            |
| ------ | ------------------------------- | --------------------- |
| POST   | `/api/auth/sign-in/email`       | Sign in (sets cookie)  |
| POST   | `/api/auth/sign-out`            | Sign out               |
| GET    | `/api/auth/get-session`         | Current session/user   |

### Tasks (session required)

| Method | Endpoint             | Description                                  |
| ------ | -------------------- | ------------------------------------------- |
| GET    | `/api/tasks`         | List tasks (search/filter/sort/paginate)    |
| GET    | `/api/tasks/:id`     | Get a task                                   |
| POST   | `/api/tasks`         | Create a task                                |
| PUT    | `/api/tasks/:id`     | Update a task                                |
| DELETE | `/api/tasks/:id`     | Delete a task                                |

**`GET /api/tasks` query parameters**

| Param    | Values                                           | Default   |
| -------- | ------------------------------------------------ | --------- |
| `search` | title substring                                  | —         |
| `status` | `pending` \| `in_progress` \| `completed`         | —         |
| `priority`| `low` \| `medium` \| `high`                       | —         |
| `sort`   | `newest` \| `oldest` \| `dueDate`                 | `newest`  |
| `page`   | integer ≥ 1                                      | `1`       |
| `limit`  | integer 1–100                                    | `10`      |

Returns `{ data: Task[], meta: { page, limit, total, totalPages } }`.

### Dashboard

| Method | Endpoint                | Description                                               |
| ------ | ----------------------- | -------------------------------------------------------- |
| GET    | `/api/dashboard/stats`  | `{ total, pending, inProgress, completed, overdue }`     |

`overdue` = tasks whose due date is in the past and are **not** completed.

### Validation (both ends)

| Field       | Rule                                                    |
| ----------- | ------------------------------------------------------ |
| `title`     | required, ≤ 255 characters                             |
| `priority`  | required, one of `low` / `medium` / `high`             |
| `status`    | required, one of `pending` / `in_progress` / `completed` |
| `dueDate`   | required, cannot be earlier than today                 |
| `description` | optional, ≤ 2000 characters                          |

## Docker

```bash
# Ensure backend/.env exists first (DATABASE_URL + BETTER_AUTH_SECRET)
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000

The compose file loads secrets from `backend/.env` and overrides
`FRONTEND_URL`/`BACKEND_URL` for the container network while keeping the
browser origin `http://localhost:3000` trusted.

## Assumptions Made

1. **better-auth native schema**: the spec's `users` table with a `password`
   column differs from better-auth's model — password is stored in the
   `account` table (credential provider). Spec allows structural variation
   when justified; the README documents it.
2. **Single user / no registration**: signup is disabled; the seeded admin is
   the only account (spec explicitly says no registration page).
3. **Session-mode Supabase pooler**: the transaction-mode pooler (`:6543`)
   breaks `node-postgres` prepared statements; the app uses the session-mode
   pooler (`:5432`) for both migrations and runtime.
4. **Same-origin cookies via Next proxy**: avoids cross-origin `SameSite`
   complications during local development.
5. **`dueDate` cannot be earlier than today** applies on create **and** edit, so
   an already-overdue task must have its future due date corrected to be saved.
6. **Overdue** counts non-completed tasks past their due date.

## Bonus Features Implemented

- ✅ Pagination (backend + UI)
- ✅ Dark mode (`next-themes`)
- ✅ Docker support (`docker-compose.yml` + per-app Dockerfiles)
- ✅ Loading indicators (skeletons + spinners)
- ✅ Toast notifications (`sonner`)
- ✅ Refresh/session rotation (better-auth sessions with `session.updateAge`)

Not implemented (out of scope for the deadline): unit tests, deployment.

## Known Limitations

- No registration flow (by design).
- Due-date validation disallows saving edits to already-overdue tasks without
  moving the date forward (see Assumption 5).
- Docker images are provided but not exhaustively integration-tested in CI.
- Delete confirmation uses a small in-app dialog (no undo).

## Submission

- Repository: `<your GitHub repo link>`
- Frontend URL: http://localhost:3000
- Backend URL: http://localhost:4000
- Default login: `admin@test.com` / `123456`