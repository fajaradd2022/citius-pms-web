import "server-only";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { can, isCustomer, type Viewer } from "@/server/access";
import { myTasks } from "@/server/services/reports";
import type { NavCounts } from "@/components/app/app-context";

/** Badge navigasi (sidebar, bottom nav, lonceng) - dihitung sekali per render halaman. */
export async function navCounts(v: Viewer): Promise<NavCounts> {
  const [{ unread }] = await db
    .select({ unread: sql<number>`count(*)::int` })
    .from(schema.notifications)
    .where(and(eq(schema.notifications.userId, v.id), isNull(schema.notifications.readAt)));

  if (isCustomer(v)) {
    const [c] = await db
      .select({
        tickets: sql<number>`count(*) filter (where ${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED'))::int`,
        action: sql<number>`count(*) filter (where ${schema.tickets.status} in ('NEED_INFO','MOU_WAITING_SIGN','UAT'))::int`,
        uat: sql<number>`count(*) filter (where ${schema.tickets.status} = 'UAT')::int`,
      })
      .from(schema.tickets)
      .where(and(eq(schema.tickets.orgId, v.orgId), isNull(schema.tickets.deletedAt)));
    const [m] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(schema.mous)
      .where(and(eq(schema.mous.orgId, v.orgId), eq(schema.mous.status, "waiting_sign"), v.roleKey === "approver" ? undefined : eq(schema.mous.signerRole, "pic")));
    return { tickets: c.tickets, ticketsAction: c.action, mou: can(v, "mou", "approve") ? m.n : 0, uat: c.uat, inbox: 0, tasks: 0, unread };
  }

  const [t] = await db
    .select({ inbox: sql<number>`count(*) filter (where ${schema.tickets.status} = 'NEW')::int`, active: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .where(and(isNull(schema.tickets.deletedAt), sql`${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED')`));
  const [m] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.mous).where(inArray(schema.mous.status, ["draft", "rejected", "dispute"]));
  const tasks = can(v, "my_tasks", "view") ? (await myTasks(v)).length : 0;
  return { tickets: t.active, ticketsAction: t.inbox, mou: m.n, uat: 0, inbox: t.inbox, tasks, unread };
}
