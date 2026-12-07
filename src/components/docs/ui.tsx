import { useMemo } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";

/** Potongan tampilan bersama layar dokumen tim (server-safe, gaya sama dengan mockup). */

export type PillTone = "neutral" | "warning" | "success" | "info" | "danger" | "purple" | "teal";
const PILL: Record<PillTone, { bg: string; dot: string; text: string }> = {
  neutral: { bg: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" },
  warning: { bg: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" },
  success: { bg: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" },
  info: { bg: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" },
  danger: { bg: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  purple: { bg: "bg-purple-tint", dot: "bg-[#5B21B6]", text: "text-[#5B21B6]" },
  teal: { bg: "bg-[#CCFBF1]", dot: "bg-[#115E59]", text: "text-[#115E59]" },
};

export function Pill({ tone, children, dot = true, size = "sm" }: { tone: PillTone; children: React.ReactNode; dot?: boolean; size?: "sm" | "md" }) {
  const t = PILL[tone];
  return (
    <span className={`flex w-fit shrink-0 items-center gap-[6px] rounded-full ${size === "md" ? "px-[10px] py-[4px]" : "px-[8px] py-[2px]"} ${t.bg}`}>
      {dot && <span className={`size-[6px] shrink-0 rounded-[50%] ${t.dot}`} />}
      <span className={`whitespace-nowrap font-semibold ${size === "md" ? "text-[12px]" : "text-[11px]"} ${t.text}`}>{children}</span>
    </span>
  );
}

export function KpiCard({ icon: Icon, label, value, note, noteTone = "text-ink-2" }: { icon: LucideIcon; label: string; value: React.ReactNode; note?: React.ReactNode; noteTone?: string }) {
  return (
    <div className="flex h-fit min-w-[180px] flex-1 flex-col items-start gap-[8px] rounded-[12px] bg-surface p-[18px] outline outline-offset-[-0.5px] outline-line">
      <div className="flex h-fit w-full shrink-0 items-center gap-[8px]">
        <Icon className="size-[16px] shrink-0 text-ink-3" />
        <div className="whitespace-nowrap text-[12px] font-semibold text-ink-2">{label}</div>
      </div>
      <div className="whitespace-nowrap text-[26px] font-bold tracking-[-0.5px] text-ink">{value}</div>
      {note != null && <div className={`text-[12px] font-medium ${noteTone}`}>{note}</div>}
    </div>
  );
}

export function SummaryRow({ label, children, tone = "text-ink" }: { label: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className="flex h-fit w-full shrink-0 items-center gap-[12px]">
      <div className="whitespace-nowrap text-[13px] font-normal text-ink-2">{label}</div>
      <div className="flex h-[1px] flex-1 items-start" />
      <div className={`min-w-0 truncate text-right text-[13px] font-semibold ${tone}`}>{children}</div>
    </div>
  );
}

/** Chip filter status (Link, state di URL). */
export function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-pressed={active}
      className="group flex h-fit w-fit shrink-0 items-center gap-[6px] rounded-full bg-surface px-[14px] py-[8px] text-left outline outline-offset-[-0.5px] outline-line hover:bg-canvas aria-pressed:bg-primary-tint aria-pressed:outline-primary"
    >
      <span className="whitespace-nowrap text-[13px] font-medium text-ink group-aria-pressed:text-primary-hover">{children}</span>
    </Link>
  );
}

const AVATAR = ["bg-primary", "bg-purple", "bg-[#0891B2]", "bg-[#D97706]", "bg-info-dark", "bg-success-dark"];
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

export function Avatar({ name, size = 24 }: { name: string; size?: number }) {
  const tone = AVATAR[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR.length];
  return (
    <span style={{ width: size, height: size }} className={`flex shrink-0 items-center justify-center rounded-full ${tone}`}>
      <span className="whitespace-nowrap font-semibold text-white" style={{ fontSize: Math.round(size * 0.37) }}>
        {initialsOf(name)}
      </span>
    </span>
  );
}

export function ActionIcon({ href, label, icon: Icon, className, download, external }: { href: string; label: string; icon: LucideIcon; className: string; download?: boolean; external?: boolean }) {
  const cls = `flex size-[28px] shrink-0 items-center justify-center rounded-[6px] hover:brightness-95 ${className}`;
  if (download || external)
    return (
      <a href={href} title={label} aria-label={label} target={external ? "_blank" : undefined} rel="noreferrer" className={cls}>
        <Icon className="size-[14px] shrink-0" />
      </a>
    );
  return (
    <Link href={href} title={label} aria-label={label} className={cls}>
      <Icon className="size-[14px] shrink-0" />
    </Link>
  );
}

export const ICON_TONE = {
  view: "bg-success-tint text-[#15803D]",
  edit: "bg-info-tint text-[#1D4ED8]",
  doc: "bg-line-2 text-ink-soft",
  danger: "bg-primary-tint text-primary-hover",
};

/** Angka mandays ringkas: 1 desimal, pemisah desimal sesuai bahasa ("1,5" / "1.5"). */
export function fmtNum(n: number | null | undefined, locale: string = "id") {
  if (n == null) return "—";
  if (Number.isInteger(n)) return String(n);
  const s = n.toFixed(1);
  return locale === "id" ? s.replace(".", ",") : s;
}

/** Nama modul Audit Log yang ditulis sistem (tersimpan Bahasa Indonesia di DB) → kunci `docs.audit.modules.*`. */
const AUDIT_MODULE_KEY: Record<string, string> = {
  Tiket: "ticket",
  "Ruang Lingkup CR": "scope",
  Pengaturan: "settings",
  "Master Data": "masterData",
  "Role & Hak Akses": "roles",
  Kredit: "credit",
  Board: "board",
  Release: "release",
  Import: "import",
  Auth: "auth",
  Akun: "account",
  Klasifikasi: "classification",
};
const AUDIT_ENTITIES = new Set(["ticket", "ticket_scope", "credit_ledger", "release", "user", "session", "role", "role_permission", "setting", "settings", "module", "wa_template", "holiday", "api_key", "webhook", "card", "column", "import_batch"]);
/** Label perangkat dari `describeAgent` (server) yang berbahasa Indonesia. */
const DEVICE_KEY: Record<string, string> = { "Perangkat tidak dikenal": "unknown", "Aplikasi Android PMS": "androidApp" };

/** Teks bersama layar dokumen tim dalam bahasa aktif (server & client component). */
export function useDocText() {
  const t = useTranslations("docs");
  const locale = useLocale();
  return useMemo(
    () => ({
      t,
      locale,
      num: (n: number | null | undefined) => fmtNum(n, locale),
      system: t("system"),
      /** Nama pelaku; null / "Sistem" (catatan otomatis) → "Sistem" / "System". */
      actor: (name: string | null | undefined) => (!name || name === "Sistem" ? t("system") : name),
      device: (d: string) => (DEVICE_KEY[d] ? t(`device.${DEVICE_KEY[d]}`) : d),
      auditModule: (m: string) => (AUDIT_MODULE_KEY[m] ? t(`audit.modules.${AUDIT_MODULE_KEY[m]}`) : m),
      auditEntity: (e: string) => (AUDIT_ENTITIES.has(e) ? t(`audit.entity.${e}`) : e),
    }),
    [t, locale],
  );
}
