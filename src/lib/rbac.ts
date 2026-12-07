/**
 * Role & Hak Akses (PRD §5.1). Dipakai server (penegakan) dan UI (menyembunyikan menu/tombol).
 * Aman diimpor dari client component - tidak ada akses DB di sini.
 */

export const PERMISSIONS = ["view", "create", "update", "delete", "approve", "export"] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_LABEL: Record<Permission, string> = {
  view: "Lihat",
  create: "Buat",
  update: "Ubah",
  delete: "Hapus",
  approve: "Setujui",
  export: "Export",
};

export const FEATURE_KEYS = [
  "dashboard",
  "tickets",
  "ticket_import",
  "classification",
  "board",
  "my_tasks",
  "scope",
  "credit",
  "release",
  "reports",
  "md_users",
  "md_modules",
  "roles",
  "settings",
  "audit_log",
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

export type FeatureInfo = {
  label: string;
  group: "Operasional" | "Dokumen & Kredit" | "Administrasi";
  /** Izin yang relevan; sisanya tampil "—" dan tidak bisa dicentang. */
  applicable: Permission[];
  /** Arti khusus izin tertentu (PRD §5.1 "Arti khusus Setujui / Buat"). */
  hint?: Partial<Record<Permission, string>>;
};

export const FEATURES: Record<FeatureKey, FeatureInfo> = {
  dashboard: { label: "Dashboard", group: "Operasional", applicable: ["view", "export"] },
  tickets: { label: "Tiket / Inbox", group: "Operasional", applicable: ["view", "create", "update", "delete", "export"] },
  ticket_import: { label: "Import Tiket", group: "Operasional", applicable: ["view", "create", "delete"] },
  classification: {
    label: "Klasifikasi & Analisis",
    group: "Operasional",
    applicable: ["view", "update", "approve"],
    hint: { approve: "Tetapkan klasifikasi final" },
  },
  board: { label: "Board Kanban", group: "Operasional", applicable: ["view", "create", "update", "delete"] },
  my_tasks: { label: "Tugas Saya", group: "Operasional", applicable: ["view", "update"] },
  scope: {
    label: "Ruang Lingkup CR (di tiket)",
    group: "Dokumen & Kredit",
    applicable: ["view", "create", "update", "approve", "export"],
    hint: {
      create: "Susun & ajukan ruang lingkup",
      update: "Edit ruang lingkup · isi mandays & jadwal",
      approve: "Setujui / minta revisi / batalkan persetujuan (customer) · putuskan sengketa (L4)",
    },
  },
  credit: {
    label: "Kredit Mandays",
    group: "Dokumen & Kredit",
    applicable: ["view", "create", "export"],
    hint: { create: "Top-up manual" },
  },
  release: {
    label: "Release",
    group: "Dokumen & Kredit",
    applicable: ["view", "create", "update", "delete", "approve", "export"],
    hint: { approve: "Publish Rilis" },
  },
  reports: { label: "Laporan", group: "Dokumen & Kredit", applicable: ["view", "export"] },
  md_users: { label: "Master Data – User", group: "Administrasi", applicable: ["view", "create", "update", "delete", "export"] },
  md_modules: { label: "Master Data – Modul/Template WA", group: "Administrasi", applicable: ["view", "create", "update", "delete"] },
  roles: { label: "Role & Hak Akses", group: "Administrasi", applicable: ["view", "create", "update", "delete"] },
  settings: { label: "Pengaturan", group: "Administrasi", applicable: ["view", "update"] },
  audit_log: { label: "Audit Log", group: "Administrasi", applicable: ["view", "export"] },
};

export type DataScope = "all" | "org" | "own";

export type PermissionRow = { [P in Permission]: boolean } & { scope: DataScope };
export type PermissionMatrix = Partial<Record<FeatureKey, PermissionRow>>;

export const SYSTEM_ROLE_KEYS = ["pic", "approver", "l1", "l2", "l3", "l4", "super_admin"] as const;
export type SystemRoleKey = (typeof SYSTEM_ROLE_KEYS)[number];

/**
 * Batas aman (PRD §5.1): role customer tidak pernah bisa memakai fitur ini walaupun dicentang,
 * dan cakupan datanya maksimal "Organisasi sendiri".
 */
export const CUSTOMER_FORBIDDEN: FeatureKey[] = ["classification", "board", "my_tasks", "md_users", "md_modules", "roles", "settings", "audit_log"];
/** Menu Role & Hak Akses hanya untuk Super Admin (PRD §5.1). */
export const SUPER_ADMIN_ONLY: FeatureKey[] = ["roles"];

// ---------------------------------------------------------------------------
// Hak akses bawaan (PRD §5.1 tabel "Hak akses bawaan (ringkas)").
// Kode: L=view B=create U=update H=delete S=approve E=export; scope default "all".
// ---------------------------------------------------------------------------

const CODE: Record<string, Permission> = { L: "view", B: "create", U: "update", H: "delete", S: "approve", E: "export" };

function row(codes: string, scope: DataScope = "all"): PermissionRow {
  const r: PermissionRow = { view: false, create: false, update: false, delete: false, approve: false, export: false, scope };
  for (const c of codes) if (CODE[c]) r[CODE[c]] = true;
  return r;
}

const DEFAULTS: Record<Exclude<SystemRoleKey, "super_admin">, Partial<Record<FeatureKey, PermissionRow>>> = {
  pic: {
    dashboard: row("L", "org"),
    tickets: row("LBU", "org"),
    ticket_import: row("LB", "org"),
    scope: row("LS", "org"),
    release: row("LE", "org"),
  },
  approver: {
    dashboard: row("L", "org"),
    tickets: row("LBU", "org"),
    ticket_import: row("LB", "org"),
    scope: row("LS", "org"),
    credit: row("LE", "org"),
    release: row("LE", "org"),
    reports: row("LE", "org"),
  },
  l1: {
    dashboard: row("LE"),
    tickets: row("LBUE"),
    ticket_import: row("LB"),
    classification: row("LU"),
    board: row("L"),
    my_tasks: row("LU", "own"),
    scope: row("L"),
    credit: row("L"),
    release: row("L"),
    reports: row("LE"),
  },
  l2: {
    dashboard: row("LE"),
    tickets: row("LBUE"),
    ticket_import: row("LB"),
    classification: row("LUS"),
    board: row("LBUH"),
    my_tasks: row("LU", "own"),
    scope: row("LBUE"),
    credit: row("LE"),
    release: row("LBUSE"),
    reports: row("LE"),
    md_users: row("L"),
  },
  l3: {
    dashboard: row("L"),
    tickets: row("L"),
    classification: row("LU"),
    board: row("LBU", "own"),
    my_tasks: row("LU", "own"),
    scope: row("LU"),
    release: row("L"),
  },
  l4: {
    dashboard: row("LE"),
    // Hapus tiket (soft delete) khusus Super Admin / L4 - PRD §12.6 kolom Aksi.
    tickets: row("LHE"),
    classification: row("LS"),
    board: row("L"),
    scope: row("LS"),
    credit: row("LE"),
    release: row("L"),
    reports: row("LE"),
    md_users: row("L"),
  },
};

export function emptyRow(): PermissionRow {
  return row("");
}

/** Matriks lengkap (semua fitur) untuk role bawaan. */
export function defaultMatrix(key: SystemRoleKey): Record<FeatureKey, PermissionRow> {
  const out = {} as Record<FeatureKey, PermissionRow>;
  for (const f of FEATURE_KEYS) {
    out[f] = key === "super_admin" ? fullRow(f) : (DEFAULTS[key][f] ?? emptyRow());
  }
  return out;
}

export function fullRow(feature: FeatureKey): PermissionRow {
  const r = row("");
  for (const p of FEATURES[feature].applicable) r[p] = true;
  return r;
}

/** Terapkan aturan "—" (izin tidak relevan) & batas aman customer. */
export function sanitizeRow(feature: FeatureKey, r: PermissionRow, orgType: "customer" | "vendor"): PermissionRow {
  const out: PermissionRow = { ...r };
  for (const p of PERMISSIONS) if (!FEATURES[feature].applicable.includes(p)) out[p] = false;
  if (orgType === "customer") {
    if (CUSTOMER_FORBIDDEN.includes(feature)) return emptyRow();
    if (out.scope === "all") out.scope = "org";
  }
  if (SUPER_ADMIN_ONLY.includes(feature)) return emptyRow();
  return out;
}

export function countGranted(matrix: PermissionMatrix): { granted: number; total: number } {
  let granted = 0;
  let total = 0;
  for (const f of FEATURE_KEYS) {
    for (const p of FEATURES[f].applicable) {
      total++;
      if (matrix[f]?.[p]) granted++;
    }
  }
  return { granted, total };
}
