import { ArrowRightIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { SettingsTabs, type SettingsTabKey } from "@/components/admin/AdminTabs";
import { AiIntakeCard } from "@/components/admin/AiIntakeCard";
import { Card } from "@/components/ui/card";
import { fmtDate, fmtTime } from "@/lib/labels";
import type { Settings } from "@/lib/settings-schema";
import type { HistoryValue, SettingsChange } from "@/server/services/admin-extra";

/**
 * Kerangka halaman Pengaturan (T-D11–T-D11i): sidebar, topbar, 9 tab, banner info,
 * kolom kiri (form tab) + kolom kanan (Riwayat perubahan dari Audit Log & saklar AI intake).
 */
export type SettingsSideData = { history: SettingsChange[]; ai: Settings["ai"]; canUpdate: boolean; bugFixConfigured: boolean };

export function SettingsShell({
  active,
  info,
  side,
  wide = false,
  children,
}: {
  active: SettingsTabKey;
  info: React.ReactNode;
  side: SettingsSideData;
  /** Tab API: tanpa kolom kanan (tabel lebar). */
  wide?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("admin.shell");
  return (
    <>
      <DesktopTopbar title={t("title")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start max-w-full">
        <SettingsTabs active={active} />
        {!side.bugFixConfigured && active !== "sla" && (
          <a href="/t-d11#target-bug" className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center bg-primary-tint rounded-[10px] max-w-full hover:brightness-[0.98]">
            <TriangleAlertIcon className="size-[16px] shrink-0 text-danger-dark" />
            <span className="flex-1 text-[13px] text-danger-dark font-normal">
              {t.rich("bugFixBanner", { b: (c) => <b>{c}</b> })}
            </span>
            <ArrowRightIcon className="size-[14px] shrink-0 text-danger-dark" />
          </a>
        )}
        <div className="w-full h-fit shrink-0 flex gap-[10px] py-[12px] px-[16px] items-center bg-info-tint rounded-[10px] max-w-full">
          <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
          <div className="text-[13px] text-info-dark font-normal">{info}</div>
        </div>
        {wide ? (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] items-start min-w-0">{children}</div>
        ) : (
          <div className="w-full h-fit shrink-0 flex gap-[20px] items-start max-xl:flex-col">
            <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">{children}</div>
            <div className="w-full max-w-[340px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full">
              <SettingsHistory history={side.history} />
              <AiIntakeCard ai={side.ai} canUpdate={side.canUpdate} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

type HT = ((key: string, values?: Record<string, string | number>) => string) & { has: (key: string) => boolean };

const MINUTES = new Set(["sla.responseReminderMinutes", "whatsapp.replyDigestMinutes"]);
const MANDAYS = new Set(["mou.picMaxMandays", "credit.initialMandays", "credit.carryMax"]);

/** Nilai riwayat → teks dalam bahasa aktif (satuan & label enum dari katalog `admin.history`). */
function formatValue(t: HT, path: string, v: HistoryValue): string {
  switch (v.kind) {
    case "empty":
      return "—";
    case "bool":
      return v.value ? t("on") : t("off");
    case "weekdays":
      return v.value.map((d) => (d >= 1 && d <= 7 ? t(`weekdays.d${d}`) : String(d))).join(", ");
    case "duration":
      return v.unit === "hours" ? t("units.hours", { n: v.value }) : t("units.wd", { n: v.value });
    case "count":
      return t("units.items", { n: v.value });
    case "text": {
      const key = `values.${path}.${v.value}`;
      return t.has(key) ? t(key) : v.value;
    }
    case "number": {
      const n = v.value;
      if (path === "sla.responseMinutes") return n % 60 === 0 ? t("units.hours", { n: n / 60 }) : t("units.min", { n });
      if (MINUTES.has(path)) return t("units.min", { n });
      if (MANDAYS.has(path)) return t("units.md", { n });
      if (path === "whatsapp.rateSeconds") return t("units.sec", { n });
      if (path === "ticket.draftExpiryDays") return t("units.days", { n });
      if (path === "api.rateLimitPerMinute") return t("units.perMin", { n });
      if (/Days$/.test(path)) return t("units.wd", { n });
      return String(n);
    }
  }
}

export function SettingsHistory({ history }: { history: SettingsChange[] }) {
  const t = useTranslations("admin.history") as unknown as HT;
  const label = (path: string) => (t.has(`fields.${path}`) ? t(`fields.${path}`) : path);
  return (
    <Card as="div" className="h-fit shrink-0 gap-[12px]">
      <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
      {history.length === 0 && <div className="text-[12px] text-ink-3">{t("empty")}</div>}
      {history.map((h) => (
        <div key={h.id} className="w-full h-fit shrink-0 flex flex-col gap-[4px] p-[12px] items-start bg-canvas rounded-[10px]">
          <div className="w-full h-fit shrink-0 flex gap-[6px] items-start">
            <div className="text-[13px] text-ink font-semibold min-w-0 truncate">{label(h.path)}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">
              {fmtDate(h.at).slice(0, 5)} {fmtTime(h.at)}
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-center">
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{formatValue(t, h.path, h.before)}</div>
            <ArrowRightIcon className="size-[12px] shrink-0 text-ink-3" />
            <div className="text-[12px] text-ink font-bold whitespace-nowrap">{formatValue(t, h.path, h.after)}</div>
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">· {h.actor}</div>
          </div>
        </div>
      ))}
    </Card>
  );
}
