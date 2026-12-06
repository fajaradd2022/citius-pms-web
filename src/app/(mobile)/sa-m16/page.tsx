import { getTranslations } from "next-intl/server";
import { getLabels } from "@/i18n/labels-server";
import { FEATURES, type FeatureKey } from "@/lib/rbac";
import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listAuditLogs } from "@/server/services/admin";
import Screen, { type AuditEntry } from "@/screens/superadmin-mobile/SAM16AuditLog";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M16");

type Tr = Awaited<ReturnType<typeof getTranslations>>;
type FeatureLabel = (f: string) => string;

/** Judul baris dari entity (kode) + id, dalam bahasa aktif (katalog `SAM16.entity` / `SAM16.settingsTab`). */
function title(tr: Tr, featureLabel: FeatureLabel, entity: string, entityId: string | null) {
  if (entity.startsWith("settings.")) {
    const tab = entity.slice(9);
    return tr("settingsTitle", { tab: tr.has(`settingsTab.${tab}`) ? tr(`settingsTab.${tab}`) : tab });
  }
  if (entity.startsWith("role.")) {
    const f = entity.slice(5) as FeatureKey;
    const feature = FEATURES[f] ? featureLabel(f) : f;
    return entityId ? tr("permissionTitleId", { feature, id: entityId }) : tr("permissionTitle", { feature });
  }
  const base = tr.has(`entity.${entity}`) ? tr(`entity.${entity}`) : entity;
  return entityId && entityId !== entity ? `${base} ${entityId}` : base;
}

/** Nilai ringkas untuk satu baris: angka/teks apa adanya, objek dipadatkan. */
function short(tr: Tr, v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "boolean") return v ? tr("value.yes") : tr("value.no");
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.length ? v.map((x) => short(tr, x)).join(", ") : "—";
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("value" in o && "unit" in o) return o.unit === "hours" ? tr("value.hours", { value: String(o.value) }) : tr("value.days", { value: String(o.value) });
    return Object.entries(o)
      .map(([k, x]) => `${k}: ${short(tr, x)}`)
      .join(", ");
  }
  return String(v);
}

/** Sebelum → sesudah: untuk objek ambil kunci pertama yang berubah (+ jumlah perubahan lain). */
function diff(tr: Tr, action: string, oldV: unknown, newV: unknown): { before: string; after: string; more: number } {
  const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
  if (isObj(oldV) && isObj(newV)) {
    const keys = [...new Set([...Object.keys(oldV), ...Object.keys(newV)])].filter((k) => JSON.stringify(oldV[k]) !== JSON.stringify(newV[k]));
    if (keys.length) {
      const k = keys[0];
      // Objek bersarang (mis. bugFix) → turunkan satu tingkat.
      if (isObj(oldV[k]) && isObj(newV[k])) {
        const inner = diff(tr, action, oldV[k], newV[k]);
        return { before: `${k}.${inner.before}`, after: inner.after, more: keys.length - 1 + inner.more };
      }
      return { before: `${k}: ${short(tr, oldV[k])}`, after: short(tr, newV[k]), more: keys.length - 1 };
    }
    return { before: "—", after: tr("value.unchanged"), more: 0 };
  }
  if (action === "create") return { before: "—", after: newV ? short(tr, newV) : tr("value.created"), more: 0 };
  if (action === "delete") return { before: oldV ? short(tr, oldV) : "—", after: newV ? short(tr, newV) : tr("value.deleted"), more: 0 };
  if (action === "login") return { before: "—", after: tr("value.login"), more: 0 };
  return { before: short(tr, oldV), after: short(tr, newV), more: 0 };
}

const fmtTime = (d: Date) => {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("day")}-${g("month")}-${g("year")} ${g("hour")}:${g("minute")}`;
};

const clip = (s: string, n = 60) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("SA-M16");
  const [tr, L] = await Promise.all([getTranslations("SAM16"), getLabels()]);
  const sp = await searchParams;
  const filters = {
    q: (one(sp.q) ?? "").trim(),
    module: one(sp.module) ?? "",
    action: one(sp.action) ?? "",
    from: /^\d{4}-\d{2}-\d{2}$/.test(one(sp.from) ?? "") ? one(sp.from)! : "",
    to: /^\d{4}-\d{2}-\d{2}$/.test(one(sp.to) ?? "") ? one(sp.to)! : "",
  };
  const page = Math.max(1, Number(one(sp.page) ?? 1) || 1);
  const res = await listAuditLogs(v, {
    q: filters.q.length >= 3 ? filters.q : undefined,
    module: filters.module || undefined,
    action: filters.action || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
    page,
    size: 20,
  });
  const rows: AuditEntry[] = res.rows.map((r) => {
    const d = diff(tr, r.action, r.oldValue, r.newValue);
    return {
      id: r.id,
      title: title(tr, L.feature, r.entity, r.entityId),
      module: r.module,
      action: r.action,
      time: fmtTime(r.createdAt),
      before: clip(d.before),
      after: clip(d.after),
      actor: r.actorName,
      more: d.more,
    };
  });
  const base = new URLSearchParams(Object.entries(filters).filter(([, x]) => x) as [string, string][]);
  const pageHref = (p: number) => {
    const q = new URLSearchParams(base);
    if (p > 1) q.set("page", String(p));
    return `/sa-m16${q.size ? `?${q}` : ""}`;
  };
  const exp = new URLSearchParams(base);
  exp.set("format", "xlsx");
  return (
    <Screen
      rows={rows}
      total={res.total}
      page={res.page}
      pageCount={res.pageCount}
      modules={res.modules}
      pageHref={pageHref}
      exportHref={can(v, "audit_log", "export") ? `/api/export/audit?${exp}` : null}
      filtered={Object.values(filters).some(Boolean)}
    />
  );
}
