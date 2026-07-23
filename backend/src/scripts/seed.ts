/**
 * Seeds the default admin user (admin@test.com / 123456).
 * Run with `npm run db:seed`.
 *
 * Because `emailAndPassword.disableSignUp` is true, we cannot use
 * `auth.api.signUpEmail` (it throws EMAIL_PASSWORD_SIGN_UP_DISABLED), so we
 * replicate the signup flow with a direct insert: hash the password with
 * better-auth's scrypt `hashPassword`, then create the `user` and `account`
 * (credential provider) rows — exactly the shape better-auth's sign-up route
 * produces.
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db, schema } from "@/db";

const ADMIN_EMAIL = "admin@test.com";
const ADMIN_PASSWORD = "123456";
const ADMIN_NAME = "Admin";

async function seedAdmin() {
  const existing = await db.query.user.findFirst({
    where: eq(schema.user.email, ADMIN_EMAIL),
  });

  if (existing) {
    console.log(`Admin user already exists: ${ADMIN_EMAIL}`);
    return;
  }

  const userId = randomUUID();
  const now = new Date();

  await db.insert(schema.user).values({
    id: userId,
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    emailVerified: true,
    createdAt: now,
    updatedAt: now,
  });

  const hash = await hashPassword(ADMIN_PASSWORD);

  await db.insert(schema.account).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: hash,
    createdAt: now,
    updatedAt: now,
  });

  console.log(`Seeded admin user: ${ADMIN_EMAIL} (id: ${userId})`);
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });