import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * Helper murni Ruang Lingkup CR (PRD v1.7 §11.1) – sengaja tanpa "use client" agar bisa dipanggil dari
 * server component (TicketThread, layar detail) maupun client component (kartu, dialog, kartu aksi customer).
 */
export type ScopeView = NonNullable<TicketDetail["scope"]>;
export type ScopeVersionView = ScopeView["versions"][number];
export type ScopeDecisionView = ScopeView["decisions"][number];

/** Isi ruang lingkup yang bisa disunting (Termasuk / Tidak termasuk satu item per baris). */
export type ScopeContent = { inScope: string[]; outOfScope: string[]; baselineRef: string | null; note: string | null };

/** Anchor kartu versi aktif di Diskusi (tujuan tombol "Setujui Ruang Lingkup" & tautan ringkasan). */
export const SCOPE_ANCHOR = "scope";

/** Gulir ke kartu Ruang Lingkup aktif di Diskusi (hanya dipanggil dari event handler client). */
export function scrollToScope() {
  document.getElementById(SCOPE_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Versi yang sedang berlaku (bukan "superseded"); customer tidak pernah menerima draft. */
export function activeScopeVersion(scope: ScopeView | null | undefined): ScopeVersionView | null {
  if (!scope) return null;
  return scope.versions.find((v) => v.status !== "superseded") ?? scope.versions.at(-1) ?? null;
}

/** Isi versi untuk prefill form Susun / Edit. */
export function scopeContentOf(v: Pick<ScopeVersionView, "inScope" | "outOfScope" | "baselineRef" | "note"> | null | undefined, fallbackBaseline: string | null = null): ScopeContent {
  return { inScope: v?.inScope ?? [], outOfScope: v?.outOfScope ?? [], baselineRef: v?.baselineRef ?? fallbackBaseline, note: v?.note ?? null };
}

export type ScopeChipKey = "draft" | "submitted" | "approved" | "locked" | "superseded";

/** Chip status versi: Draft → Diajukan → Disetujui → 🔒 Terkunci (sejak Under Development) · versi lama. */
export function scopeChip(scope: ScopeView, v: ScopeVersionView): ScopeChipKey {
  if (v.status === "superseded") return "superseded";
  if (v.status === "approved" && (scope.locked || !!v.lockedAt)) return "locked";
  return v.status;
}
