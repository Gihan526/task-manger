import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/env";
import * as schema from "./schema";

/**
 * Runtime pool uses the pooled Supabase connection (port 6543) for concurrency.
 * drizzle-kit migrations use the direct DATABASE_URL (port 5432) via drizzle.config.ts.
 */
const pool = new Pool({
  connectionString: env.DATABASE_URL_POOLED,
  max: 10,
});

export const db = drizzle(pool, { schema });
export { schema };
export type DB = typeof db;