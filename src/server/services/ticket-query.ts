import { and, asc, desc, eq, ilike, inArray, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema, outer } from "@/server/db";
import type { TicketStatus } from "@/server/db/schema";
import { can, isCustomer, requirePermission, scopeOf, type Viewer } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { activeTimers, slaBadge, type SlaBadge } from "@/server/services/sla";
import { CR_CANCELLABLE, CR_CLOSABLE } from "@/server/services/cr";
import { SCOPE_TEAM_EDITABLE, mayDecideScope, scopeView } from "@/server/services/scope";
import { canSeeTicket, cancellableAsTicket, mayAnswer, mayCancelTicket } from "@/server/services/tickets";
import { loadCalendar, workMinutesBetween } from "@/server/work-calendar";
import { TICKET_STATUS } from "@/lib/ticket-status";

/**
 * Query tabel tiket (PRD §7.7 & §12.6) - Inbox Tiket tim & Daftar Tiket customer.
 * Customer tidak pernah menerima Status Respon, Analisis Developer, SLA, maupun komentar internal.
 */

export const TICKET_VIEWS = ["active", "action", "closed", "cancelled", "all", "mine"] as const;
export type TicketView = (typeof TICKET_VIEWS)[number];

const CLOSED: TicketStatus[] = ["CLOSED"];
const CANCELLED: TicketStatus[] = ["CANCELLED", "TERMINATED"];
const AWAITS_CUSTOMER: TicketStatus[] = ["NEED_INFO", "SCOPE_WAITING_APPROVAL", "UAT"];
/** Status yang menunggu tindakan tim (filter "Butuh tindakan" Inbox). */
const AWAITS_TEAM: TicketStatus[] = ["NEW", "TRIAGE", "ANALYSIS", "SCOPE_DRAFTING", "SCOPE_APPROVED", "DISPUTE"];

export type TicketQuery = {
  view?: TicketView;
  status?: TicketStatus[];
  classification?: string;
  moduleId?: number;
  q?: string;
  page?: number;
  size?: number;
  sort?: "number" | "reportedAt" | "module" | "title" | "status" | "updatedAt" | "priority";
  dir?: "asc" | "desc";
  /** Export/print: ambil semua hasil filter, bukan hanya halaman aktif (PRD §12.6). */
  all?: boolean;
};

/** Pisahkan input pencarian: `;`, baris baru, tab, atau koma (paste dari kolom Excel). */
export function parseSearch(q: string | undefined): { tokens: string[]; multi: boolean } {
  const raw = (q ?? "").trim();
  if (!raw) return { tokens: [], multi: false };
  const parts = raw.split(/[;\n\t\r,]+/).map((s) => s.trim()).filter(Boolean);
  const multi = parts.length > 1 || /[;\n\t]/.test(raw);
  // Kurang dari 3 karakter tidak memicu pencarian (PRD §12.6).
  return { tokens: multi ? parts : parts[0].length >= 3 ? parts : [], multi };
}

/** "C-2612-0031" (format link WA) → "C-2612/0031". */
const normalizeNumber = (token: string) => token.toUpperCase().replace(/^(C-\d{4})-/, "$1/");
const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * Token No. Tiket (PRD §12.6d no. 3): persis atau "mengandung" - `0031`, `2612/0031`, `C-2612` menemukan C-2612/0031.
 * No. Tiket Lama (hasil import) ikut dicocokkan.
 */
function tokenCondition(token: string): SQL {
  return or(ilike(schema.tickets.number, `%${escapeLike(normalizeNumber(token))}%`), ilike(schema.tickets.legacyNumber, `%${escapeLike(token)}%`))!;
}

/** Token multi-search dianggap ditemukan bila No. Tiket / No. Tiket Lama mengandungnya (sama dengan tokenCondition). */
const tokenMatches = (token: string, r: { number: string; legacyNumber: string | null }) =>
  r.number.toUpperCase().includes(normalizeNumber(token)) || (r.legacyNumber ?? "").toUpperCase().includes(token.toUpperCase());

function scopeCondition(v: Viewer): SQL | undefined {
  const scope = scopeOf(v, "tickets");
  const conds: SQL[] = [isNull(schema.tickets.deletedAt)];
  if (isCustomer(v)) conds.push(eq(schema.tickets.orgId, v.orgId));
  if (scope === "own") conds.push(or(eq(schema.tickets.reporterId, v.id), eq(schema.tickets.assigneeId, v.id))!);
  return and(...conds);
}

function viewCondition(view: TicketView | undefined, v: Viewer): SQL | undefined {
  switch (view) {
    case "active":
      return sql`${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED')`;
    case "action":
      return isCustomer(v) ? inArray(schema.tickets.status, AWAITS_CUSTOMER) : inArray(schema.tickets.status, AWAITS_TEAM);
    case "closed":
      return inArray(schema.tickets.status, CLOSED);
    case "cancelled":
      return inArray(schema.tickets.status, CANCELLED);
    case "mine":
      return or(eq(schema.tickets.assigneeId, v.id), eq(schema.tickets.reporterId, v.id));
    default:
      return undefined;
  }
}

const reporter = alias(schema.users, "reporter");
const editor = alias(schema.users, "editor");
const assignee = alias(schema.users, "assignee");

const SORT_COLUMNS = {
  number: schema.tickets.id,
  reportedAt: schema.tickets.reportedAt,
  module: schema.modules.name,
  title: schema.tickets.title,
  status: schema.tickets.status,
  updatedAt: schema.tickets.updatedAt,
  priority: sql`case ${schema.tickets.priority} when 'CRITICAL' then 0 when 'HIGH' then 1 else 2 end`,
} as const;

export type TicketListItem = Awaited<ReturnType<typeof listTickets>>["rows"][number];

export async function listTickets(v: Viewer, query: TicketQuery = {}) {
  requirePermission(v, "tickets", "view");
  const team = !isCustomer(v);
  const { tokens, multi } = parseSearch(query.q);

  const conds: (SQL | undefined)[] = [scopeCondition(v), viewCondition(query.view, v)];
  if (query.status?.length) conds.push(inArray(schema.tickets.status, query.status));
  if (query.moduleId) conds.push(eq(schema.tickets.moduleId, query.moduleId));
  if (query.classification) conds.push(sql`${schema.tickets.classification}::text = ${query.classification}`);
  if (tokens.length) {
    if (multi) conds.push(or(...tokens.map(tokenCondition)));
    else {
      // Mengandung, tanpa beda huruf besar/kecil (PRD §12.6d): No. Tiket, Judul, Modul, Deskripsi,
      // Hasil yang Diharapkan, Catatan Tindak Lanjut, Pelapor.
      const like = `%${escapeLike(tokens[0])}%`;
      conds.push(
        or(
          tokenCondition(tokens[0]),
          ilike(schema.tickets.title, like),
          ilike(schema.tickets.description, like),
          ilike(schema.modules.name, like),
          ilike(schema.tickets.expectedResult, like),
          ilike(schema.tickets.followUpNote, like),
          ilike(schema.tickets.reporterName, like),
          sql`exists (select 1 from ${schema.users} where ${schema.users.id} = ${schema.tickets.reporterId} and ${schema.users.name} ilike ${like})`,
        ),
      );
    }
  }
  const where = and(...conds.filter(Boolean));

  const size = Math.min(Math.max(query.size ?? 10, 5), 100);
  const page = Math.max(query.page ?? 1, 1);
  const dir = query.dir === "asc" ? asc : desc;
  const awaitsFirst = isCustomer(v)
    ? sql`case when ${schema.tickets.status} in ('NEED_INFO','SCOPE_WAITING_APPROVAL','UAT') then 0 else 1 end`
    : sql`case when ${schema.tickets.status} = 'NEW' then 0 else 1 end`;
  const order = query.sort ? [dir(SORT_COLUMNS[query.sort]), desc(schema.tickets.id)] : [asc(awaitsFirst), desc(schema.tickets.reportedAt), desc(schema.tickets.id)];

  const base = db
    .select({
      id: schema.tickets.id,
      number: schema.tickets.number,
      reportedAt: schema.tickets.reportedAt,
      moduleId: schema.tickets.moduleId,
      module: schema.modules.name,
      title: schema.tickets.title,
      description: schema.tickets.description,
      expectedResult: schema.tickets.expectedResult,
      baselineRef: schema.tickets.baselineRef,
      status: schema.tickets.status,
      followUpNote: schema.tickets.followUpNote,
      updatedAt: schema.tickets.updatedAt,
      updatedByName: editor.name,
      classification: schema.tickets.classification,
      classificationStage: schema.tickets.classificationStage,
      typeSuggested: schema.tickets.typeSuggested,
      urgency: schema.tickets.urgency,
      priority: schema.tickets.priority,
      reporterId: schema.tickets.reporterId,
      reporterName: sql<string>`coalesce(${reporter.name}, ${schema.tickets.reporterName}, '—')`,
      legacyNumber: schema.tickets.legacyNumber,
      responseStatus: schema.tickets.responseStatus,
      respondedAt: schema.tickets.respondedAt,
      developerAnalysis: schema.tickets.developerAnalysis,
      currentLevel: schema.tickets.currentLevel,
      assigneeId: schema.tickets.assigneeId,
      assigneeName: assignee.name,
      closedAt: schema.tickets.closedAt,
      attachments: sql<number>`(select count(*)::int from ${schema.attachments} a where a.owner_type = 'ticket' and a.owner_id = ${outer("tickets")})`,
      mandays: schema.tickets.mandays,
      releaseVersion: sql<string | null>`(select r.version from ${schema.releaseItems} ri join ${schema.releases} r on r.id = ri.release_id where ri.ticket_id = ${outer("tickets")} limit 1)`,
    })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .leftJoin(reporter, eq(reporter.id, schema.tickets.reporterId))
    .leftJoin(editor, eq(editor.id, schema.tickets.updatedBy))
    .leftJoin(assignee, eq(assignee.id, schema.tickets.assigneeId))
    .where(where)
    .orderBy(...order);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(schema.tickets)
    .innerJoin(schema.modules, eq(schema.modules.id, schema.tickets.moduleId))
    .where(where);
  const rows = query.all ? await base.limit(5000) : await base.limit(size).offset((page - 1) * size);

  // Token multi-search yang tidak ditemukan (PRD §16 tabel data).
  let notFound: string[] = [];
  if (multi && tokens.length) {
    const found = query.all || rows.length === total ? rows : await db.select({ number: schema.tickets.number, legacyNumber: schema.tickets.legacyNumber }).from(schema.tickets).where(where);
    notFound = tokens.filter((tk) => !found.some((r) => tokenMatches(tk, r)));
  }

  const cal = team ? await loadCalendar() : null;
  const timers = team ? await activeTimers(db, rows.map((r) => r.id)) : [];
  const now = new Date();

  const mapped = rows.map((r) => {
    const common = {
      id: r.id,
      number: r.number,
      reportedAt: r.reportedAt.toISOString(),
      moduleId: r.moduleId,
      module: r.module,
      title: r.title,
      description: r.description,
      expectedResult: r.expectedResult,
      baselineRef: r.baselineRef,
      attachments: r.attachments,
      status: r.status as Exclude<TicketStatus, "DRAFT">,
      customerStatus: TICKET_STATUS[r.status as Exclude<TicketStatus, "DRAFT">]?.customerLabel ?? r.status,
      followUpNote: r.followUpNote,
      updatedAt: r.updatedAt.toISOString(),
      updatedByName: r.updatedByName ?? "Sistem",
      classification: r.classification,
      classificationStage: r.classificationStage,
      typeSuggested: r.typeSuggested,
      urgency: r.urgency,
      reporterId: r.reporterId,
      reporterName: r.reporterName,
      mandays: r.mandays,
      releaseVersion: r.releaseVersion,
      legacyNumber: r.legacyNumber,
    };
    if (!team) return { ...common, team: null };
    const ts = timers.filter((t) => t.ticketId === r.id);
    const primary = ts.find((t) => t.kind === "response") ?? ts.find((t) => t.kind === "fix") ?? ts.find((t) => t.kind === "classify") ?? ts.find((t) => t.kind === "scope_draft") ?? null;
    return {
      ...common,
      team: {
        responseStatus: r.responseStatus,
        respondedAt: r.respondedAt?.toISOString() ?? null,
        developerAnalysis: r.developerAnalysis,
        priority: r.priority,
        currentLevel: r.currentLevel,
        assigneeId: r.assigneeId,
        assigneeName: r.assigneeName,
        ageMinutes: Math.round(((r.closedAt ?? now).getTime() - r.reportedAt.getTime()) / 60_000),
        sla: primary && cal ? (slaBadge(primary, cal, now) as SlaBadge) : null,
      },
    };
  });

  return { rows: mapped, total, page, size, pageCount: Math.max(1, Math.ceil(total / size)), notFound, searched: tokens.length > 0 };
}

/** Jumlah per chip filter (Aktif / Butuh tindakan / Selesai / Dibatalkan / Semua). */
export async function countTicketViews(v: Viewer) {
  requirePermission(v, "tickets", "view");
  const base = scopeCondition(v);
  const awaits = (isCustomer(v) ? AWAITS_CUSTOMER : AWAITS_TEAM).map((s) => `'${s}'`).join(",");
  const [r] = await db
    .select({
      active: sql<number>`count(*) filter (where ${schema.tickets.status} not in ('CLOSED','CANCELLED','TERMINATED'))::int`,
      action: sql<number>`count(*) filter (where ${schema.tickets.status} in (${sql.raw(awaits)}))::int`,
      closed: sql<number>`count(*) filter (where ${schema.tickets.status} = 'CLOSED')::int`,
      cancelled: sql<number>`count(*) filter (where ${schema.tickets.status} in ('CANCELLED','TERMINATED'))::int`,
      all: sql<number>`count(*)::int`,
      mine: sql<number>`count(*) filter (where ${schema.tickets.assigneeId} = ${v.id} or ${schema.tickets.reporterId} = ${v.id})::int`,
    })
    .from(schema.tickets)
    .where(base);
  return r;
}

// ---------------------------------------------------------------------------
// Detail tiket (PRD §7.6)
// ---------------------------------------------------------------------------

export async function getTicketDetail(v: Viewer, number: string) {
  requirePermission(v, "tickets", "view");
  const [t] = await db.select().from(schema.tickets).where(and(eq(schema.tickets.number, number), isNull(schema.tickets.deletedAt)));
  if (!t || !canSeeTicket(v, t)) throw new NotFoundError(`Tiket ${number} tidak ditemukan.`);
  const team = !isCustomer(v);

  const [mod, rep, asg, msgs, events, atts, card, release, confirmTimer, replaced, replacedBy] = await Promise.all([
    db.select({ name: schema.modules.name }).from(schema.modules).where(eq(schema.modules.id, t.moduleId)),
    t.reporterId ? db.select({ id: schema.users.id, name: schema.users.name, wa: schema.users.waNumber, jobTitle: schema.users.jobTitle }).from(schema.users).where(eq(schema.users.id, t.reporterId)) : Promise.resolve([]),
    t.assigneeId ? db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users).where(eq(schema.users.id, t.assigneeId)) : Promise.resolve([]),
    db
      .select({ id: schema.ticketMessages.id, body: schema.ticketMessages.body, isInternal: schema.ticketMessages.isInternal, kind: schema.ticketMessages.kind, scopeId: schema.ticketMessages.scopeId, createdAt: schema.ticketMessages.createdAt, authorId: schema.ticketMessages.authorId, authorName: schema.users.name, authorOrgId: schema.users.orgId })
      .from(schema.ticketMessages)
      .leftJoin(schema.users, eq(schema.users.id, schema.ticketMessages.authorId))
      .where(and(eq(schema.ticketMessages.ticketId, t.id), team ? undefined : eq(schema.ticketMessages.isInternal, false)))
      .orderBy(asc(schema.ticketMessages.createdAt), asc(schema.ticketMessages.id)),
    db
      .select({ fromStatus: schema.ticketEvents.fromStatus, toStatus: schema.ticketEvents.toStatus, note: schema.ticketEvents.note, createdAt: schema.ticketEvents.createdAt, actorName: schema.users.name })
      .from(schema.ticketEvents)
      .leftJoin(schema.users, eq(schema.users.id, schema.ticketEvents.actorId))
      .where(eq(schema.ticketEvents.ticketId, t.id))
      .orderBy(asc(schema.ticketEvents.createdAt), asc(schema.ticketEvents.id)),
    db.select().from(schema.attachments).where(or(and(eq(schema.attachments.ownerType, "ticket"), eq(schema.attachments.ownerId, t.id)), and(eq(schema.attachments.ownerType, "message"), sql`${schema.attachments.ownerId} in (select id from ${schema.ticketMessages} where ticket_id = ${t.id}${team ? sql`` : sql` and is_internal = false`})`))),
    team ? db.select({ id: schema.cards.id, column: schema.boardColumns.name }).from(schema.cards).innerJoin(schema.boardColumns, eq(schema.boardColumns.id, schema.cards.columnId)).where(eq(schema.cards.ticketId, t.id)) : Promise.resolve([]),
    db.select({ version: schema.releases.version, status: schema.releases.status }).from(schema.releaseItems).innerJoin(schema.releases, eq(schema.releases.id, schema.releaseItems.releaseId)).where(eq(schema.releaseItems.ticketId, t.id)),
    db.select().from(schema.slaTimers).where(and(eq(schema.slaTimers.ticketId, t.id), eq(schema.slaTimers.kind, "confirm"), isNull(schema.slaTimers.completedAt))),
    t.replacesTicketId ? db.select({ number: schema.tickets.number }).from(schema.tickets).where(eq(schema.tickets.id, t.replacesTicketId)) : Promise.resolve([]),
    db.select({ number: schema.tickets.number }).from(schema.tickets).where(and(eq(schema.tickets.replacesTicketId, t.id), ne(schema.tickets.id, t.id))),
  ]);
  // Mention per pesan (sorotan "@Nama" di thread).
  const mentions = msgs.length
    ? await db
        .select({ messageId: schema.ticketMessageMentions.messageId, userId: schema.ticketMessageMentions.userId, name: schema.users.name })
        .from(schema.ticketMessageMentions)
        .innerJoin(schema.users, eq(schema.users.id, schema.ticketMessageMentions.userId))
        .where(inArray(schema.ticketMessageMentions.messageId, msgs.map((m) => m.id)))
    : [];

  const isReporter = t.reporterId === v.id;
  const isCR = t.classification === "CR";
  const status = t.status as Exclude<TicketStatus, "DRAFT">;
  const crChanger = isCR && can(v, "tickets", "update") && (team ? can(v, "classification", "approve") : true);
  const decider = isCR && mayDecideScope(v, t);
  const scope = isCR ? await scopeView(v, t) : null;
  // Aksi customer sesuai aturan (PRD §7.6 no. 3, §11.2, §11.5, §11.5a).
  const customerActions = {
    edit: (isReporter || team) && (status === "NEW" || status === "NEED_INFO") && can(v, "tickets", "update"),
    // Batalkan Tiket: Diterima, Pertanyaan/Data Master belum selesai, Bug sebelum Under Development (§11.5a).
    cancel: cancellableAsTicket(t) && mayCancelTicket(v, t),
    cancelCR: crChanger && CR_CANCELLABLE.includes(status),
    closeCR: crChanger && CR_CLOSABLE.includes(status),
    changeRequest: crChanger && CR_CLOSABLE.includes(status),
    reply: !["CLOSED", "CANCELLED", "TERMINATED"].includes(status),
    uat: !team && status === "UAT",
    confirm: !team && confirmTimer.length > 0,
    // Ruang lingkup: hanya PIC tiket / Approver DSSP & hanya sebelum Under Development (§11.2).
    approveScope: decider && status === "SCOPE_WAITING_APPROVAL" && scope?.versions.at(-1)?.status === "submitted",
    requestScopeRevision: decider && (status === "SCOPE_WAITING_APPROVAL" || status === "SCOPE_APPROVED" || status === "WAITING_CREDIT"),
    cancelScopeApproval: decider && (status === "SCOPE_APPROVED" || status === "WAITING_CREDIT"),
  };

  let teamPanel = null;
  if (team) {
    const cal = await loadCalendar();
    const timers = await activeTimers(db, [t.id]);
    teamPanel = {
      responseStatus: t.responseStatus,
      respondedAt: t.respondedAt?.toISOString() ?? null,
      responseMinutes: t.respondedAt ? workMinutesBetween(t.reportedAt, t.respondedAt, cal) : null,
      developerAnalysis: t.developerAnalysis,
      priority: t.priority,
      currentLevel: t.currentLevel,
      customerSideIssue: t.customerSideIssue,
      reporterWa: rep[0]?.wa ?? null,
      card: card[0] ?? null,
      sla: timers.map((x) => slaBadge(x, cal)),
      actions: {
        respond: can(v, "tickets", "update") && t.responseStatus === "PENDING",
        classify: can(v, "classification", "update") || can(v, "classification", "approve"),
        requestInfo: can(v, "tickets", "update") && ["NEW", "TRIAGE", "ANALYSIS"].includes(status),
        escalate: can(v, "classification", "update") && status === "TRIAGE",
        // Jawab & Tutup: Pertanyaan/Data Master, atau Bug Under Development / UAT yang sudah normal (§11.5a).
        answer: mayAnswer(v, t) && confirmTimer.length === 0,
        decide: can(v, "classification", "approve") && status === "ANALYSIS",
        editBaseline: can(v, "classification", "approve"),
        editAnalysis: can(v, "classification", "update"),
        editFollowUp: can(v, "tickets", "update"),
        // Ruang lingkup CR (§11.1–11.2): susun & ajukan (L2), edit lewat Diskusi (L2/L3), mandays & jadwal (L3), sengketa (L2 → L4).
        draftScope: isCR && status === "SCOPE_DRAFTING" && can(v, "scope", "create"),
        editScope: isCR && SCOPE_TEAM_EDITABLE.includes(status) && (can(v, "scope", "update") || can(v, "scope", "create")),
        setMandays: isCR && (status === "SCOPE_APPROVED" || status === "WAITING_CREDIT") && can(v, "scope", "update"),
        escalateDispute: isCR && (status === "SCOPE_DRAFTING" || status === "SCOPE_WAITING_APPROVAL") && can(v, "scope", "create") && !!scope?.decisions.some((d) => d.decision === "request_revision"),
        resolveDispute: isCR && status === "DISPUTE" && can(v, "scope", "approve"),
      },
    };
  }

  return {
    id: t.id,
    number: t.number,
    title: t.title,
    description: t.description,
    expectedResult: t.expectedResult,
    module: mod[0]?.name ?? "",
    moduleId: t.moduleId,
    status,
    customerStatus: TICKET_STATUS[status]?.customerLabel ?? status,
    classification: t.classification,
    classificationStage: t.classificationStage,
    typeSuggested: t.typeSuggested,
    urgency: t.urgency,
    baselineRef: t.baselineRef,
    followUpNote: t.followUpNote,
    reportedAt: t.reportedAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    closedAt: t.closedAt?.toISOString() ?? null,
    closeReason: t.closeReason,
    reporter: rep[0] ? { id: rep[0].id, name: rep[0].name, jobTitle: rep[0].jobTitle } : { id: null, name: t.reporterName ?? "—", jobTitle: "" },
    assignee: team ? (asg[0] ?? null) : null,
    legacyNumber: t.legacyNumber,
    scope,
    release: release[0] ?? null,
    replaces: replaced[0]?.number ?? null,
    replacedBy: replacedBy[0]?.number ?? null,
    messages: msgs.map((m) => ({
      mentions: mentions.filter((x) => x.messageId === m.id).map((x) => ({ id: x.userId, name: x.name, me: x.userId === v.id })),
      id: m.id,
      body: m.body,
      kind: m.kind,
      isInternal: m.isInternal,
      scopeId: m.scopeId,
      createdAt: m.createdAt.toISOString(),
      author: m.authorId ? (m.authorName ?? "—") : "Sistem",
      mine: m.authorId === v.id,
      fromCustomer: m.authorOrgId === t.orgId,
    })),
    timeline: events.map((e) => ({ ...e, createdAt: e.createdAt.toISOString(), actorName: team ? (e.actorName ?? "Sistem") : null })),
    attachments: atts.map((a) => ({ id: a.id, fileName: a.fileName, mime: a.mime, size: a.size, url: `/api/files/${a.id}`, ownerType: a.ownerType, ownerId: a.ownerId })),
    actions: customerActions,
    team: teamPanel,
  };
}

export type TicketDetail = Awaited<ReturnType<typeof getTicketDetail>>;
