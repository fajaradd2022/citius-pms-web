import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins/username";
import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { audit } from "@/server/audit";

const DAY = 60 * 60 * 24;

/**
 * Better Auth (PRD §11.6): login username + password saja, sesi 90 hari bergulir,
 * sign-up publik dimatikan (akun dibuat Super Admin / L1 lewat Master Data → User).
 */
export const auth = betterAuth({
  appName: "Citius PMS",
  baseURL: process.env.BETTER_AUTH_URL,
  // Domain tambahan yang boleh login (pisah koma), mis. domain lama selama masa transisi ganti domain:
  // APK lama masih memuat domain lama sampai pengguna memasang APK baru.
  trustedOrigins: (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.users, session: schema.sessions, account: schema.accounts, verification: schema.verifications },
  }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  // Kolom PMS di tabel user yang wajib diisi - dikenalkan ke Better Auth, tapi tidak bisa diisi dari input
  // (user hanya dibuat lewat Master Data → User, sign-up publik dimatikan).
  user: {
    additionalFields: {
      orgId: { type: "number", required: true, input: false },
      roleId: { type: "number", required: true, input: false },
    },
  },
  session: {
    expiresIn: 90 * DAY,
    updateAge: DAY,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  advanced: {
    cookiePrefix: "pms",
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
  },
  rateLimit: { enabled: true, window: 60, max: 100, customRules: { "/sign-in/username": { window: 60, max: 10 } } },
  databaseHooks: {
    session: {
      create: {
        /** User nonaktif (resign / dinonaktifkan Super Admin) tidak bisa login. */
        before: async (session) => {
          const [u] = await db.select({ isActive: schema.users.isActive }).from(schema.users).where(eq(schema.users.id, session.userId));
          if (!u?.isActive) return false;
        },
        /** Login tercatat di Audit Log (PRD §11.8). */
        after: async (session) => {
          const [u] = await db
            .select({ name: schema.users.name, role: schema.roles.name })
            .from(schema.users)
            .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
            .where(eq(schema.users.id, session.userId));
          await audit(
            db,
            { userId: session.userId, name: u?.name ?? "?", roleName: u?.role, ip: session.ipAddress, userAgent: session.userAgent },
            { module: "Auth", entity: "session", entityId: session.id, action: "login" },
          );
        },
      },
    },
  },
  // nextCookies harus plugin terakhir agar Set-Cookie dari server action ikut terkirim.
  plugins: [username({ minUsernameLength: 3, maxUsernameLength: 32 }), nextCookies()],
});

export type Auth = typeof auth;
