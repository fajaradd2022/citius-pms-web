import { pgEnum } from "drizzle-orm/pg-core";

/** Nilai enum dipakai bersama oleh skema, service, dan UI (lewat `as const` array). */

export const ORG_TYPES = ["customer", "vendor"] as const;
export const orgType = pgEnum("org_type", ORG_TYPES);

export const LEVELS = ["L1", "L2", "L3", "L4"] as const;
export const level = pgEnum("level", LEVELS);

export const LANGUAGES = ["id", "en"] as const;
export const language = pgEnum("language", LANGUAGES);

export const DATA_SCOPES = ["all", "org", "own"] as const;
export const dataScope = pgEnum("data_scope", DATA_SCOPES);

/** PRD §7.3 - status internal tiket. */
export const TICKET_STATUSES = [
  "DRAFT",
  "NEW",
  "TRIAGE",
  "NEED_INFO",
  "ANALYSIS",
  "SCOPE_DRAFTING",
  "SCOPE_WAITING_APPROVAL",
  "SCOPE_APPROVED",
  "DISPUTE",
  "WAITING_CREDIT",
  "IN_DEVELOPMENT",
  "UAT",
  "READY_RELEASE",
  "CLOSED",
  "CANCELLED",
  "TERMINATED",
] as const;
export const ticketStatus = pgEnum("ticket_status", TICKET_STATUSES);

/** PRD §7.1 */
export const CLASSIFICATIONS = ["QUESTION", "DATA_MASTER", "BUG", "CR"] as const;
export const classification = pgEnum("classification", CLASSIFICATIONS);

export const CLASSIFICATION_STAGES = ["initial", "final"] as const;
export const classificationStage = pgEnum("classification_stage", CLASSIFICATION_STAGES);

/** Jenis permintaan yang dipilih customer di halaman Buat Tiket (PRD §8.3). */
export const REQUEST_TYPES = ["BUG", "CR", "QUESTION"] as const;
export const requestType = pgEnum("request_type", REQUEST_TYPES);

export const PRIORITIES = ["CRITICAL", "HIGH", "NORMAL"] as const;
export const priority = pgEnum("priority", PRIORITIES);

export const URGENCIES = ["URGENT", "NORMAL", "LOW"] as const;
export const urgency = pgEnum("urgency", URGENCIES);

/** PRD §7.7 kolom 10 */
export const RESPONSE_STATUSES = ["PENDING", "ON_TIME", "LATE"] as const;
export const responseStatus = pgEnum("response_status", RESPONSE_STATUSES);

/** PRD §7.5 */
/** `scope_approval` = pengingat mingguan ruang lingkup yang belum disepakati (bukan SLA - tanpa batas waktu, PRD §11.2 no. 6). */
export const SLA_KINDS = ["response", "classify", "fix", "scope_draft", "scope_approval", "uat", "confirm"] as const;
export const slaKind = pgEnum("sla_kind", SLA_KINDS);

/** PRD §14 `ticket_scopes.status` - versi ruang lingkup CR di dalam tiket (PRD §11.1). */
export const SCOPE_STATUSES = ["draft", "submitted", "approved", "superseded"] as const;
export const scopeStatus = pgEnum("scope_status", SCOPE_STATUSES);

/** PRD §14 `scope_decisions.decision` - keputusan DSSP (approve / minta revisi / batalkan persetujuan) & L4 (`dispute_*`). */
export const SCOPE_DECISIONS = ["approve", "request_revision", "cancel_approval", "dispute_approve", "dispute_revise", "dispute_close"] as const;
export const scopeDecision = pgEnum("scope_decision", SCOPE_DECISIONS);

/** PRD §11.4 */
export const CREDIT_KINDS = ["topup", "allocate", "consume", "unallocate", "carry_over", "expire"] as const;
export const creditKind = pgEnum("credit_kind", CREDIT_KINDS);

export const RELEASE_STATUSES = ["draft", "published"] as const;
export const releaseStatus = pgEnum("release_status", RELEASE_STATUSES);

export const OUTBOX_STATUSES = ["queued", "sent", "failed"] as const;
export const outboxStatus = pgEnum("outbox_status", OUTBOX_STATUSES);

/** PRD §11.8 */
export const AUDIT_ACTIONS = ["create", "update", "delete", "approve", "login"] as const;
export const auditAction = pgEnum("audit_action", AUDIT_ACTIONS);

export const ATTACHMENT_OWNERS = ["ticket", "message", "card", "scope", "release", "import"] as const;
export const attachmentOwner = pgEnum("attachment_owner", ATTACHMENT_OWNERS);

export const IMPORT_STATUSES = ["done", "cancelled"] as const;
export const importStatus = pgEnum("import_status", IMPORT_STATUSES);

export const BOARD_SYSTEM_KEYS = ["todo", "uat", "done"] as const;
export const boardSystemKey = pgEnum("board_system_key", BOARD_SYSTEM_KEYS);

export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type Classification = (typeof CLASSIFICATIONS)[number];
export type RequestType = (typeof REQUEST_TYPES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Urgency = (typeof URGENCIES)[number];
export type Level = (typeof LEVELS)[number];
export type DataScope = (typeof DATA_SCOPES)[number];
export type SlaKind = (typeof SLA_KINDS)[number];
export type ScopeStatus = (typeof SCOPE_STATUSES)[number];
export type ScopeDecision = (typeof SCOPE_DECISIONS)[number];
export type CreditKind = (typeof CREDIT_KINDS)[number];
export type AuditAction = (typeof AUDIT_ACTIONS)[number];
export type Language = (typeof LANGUAGES)[number];
