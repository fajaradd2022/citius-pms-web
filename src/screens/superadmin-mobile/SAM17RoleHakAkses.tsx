import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, LockIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { RoleCreate } from "@/components/sa/RoleCreate";
import { roleStyle, useRoleText } from "@/components/sa/role-style";
import { Banner, SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";

/**
 * SA-M17 · Role & Hak Akses (PRD §5.1): role per pihak dengan jumlah user & izin aktif (mis. `31/48 izin`).
 * Ketuk → SA-M18 Edit Hak Akses; "Buat role baru" → createRoleAction.
 */
export type RoleSummary = { id: number; name: string; systemKey: string | null; orgType: "customer" | "vendor"; isSystem: boolean; isLocked: boolean; users: number; granted: number; total: number };

function RoleGroup({ title, roles }: { title: string; roles: RoleSummary[] }) {
  const t = useTranslations("SAM17");
  const roleText = useRoleText();
  if (!roles.length) return null;
  return (
    <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
      <div className="text-[11px] text-ink-3 font-bold tracking-[0.5px] whitespace-nowrap">{title}</div>
      <Card as="div" padded={false} className="h-fit shrink-0 rounded-[14px]">
        {roles.map((r, i) => {
          const s = roleStyle(r.systemKey, r.orgType);
          return (
            <Link key={r.id} href={`/sa-m18?id=${r.id}`} className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center hover:bg-canvas ${i < roles.length - 1 ? "border-b border-line-2" : ""}`}>
              <div className={`size-[36px] shrink-0 flex justify-center items-center rounded-[10px] ${s.tint}`}>
                <s.icon className={`size-[17px] shrink-0 ${s.color}`} />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                <div className="text-[14px] text-ink font-semibold truncate max-w-full">{roleText.name(r.systemKey, r.name)}</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
                  {t("stats", { users: r.users, granted: r.granted, total: r.total })}
                </div>
              </div>
              {r.isLocked && <LockIcon aria-label={t("locked")} className="size-[14px] shrink-0 text-ink-3" />}
              {!r.isSystem && (
                <div className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-line-2 rounded-full">
                  <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">{t("custom")}</div>
                </div>
              )}
              <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
            </Link>
          );
        })}
      </Card>
    </div>
  );
}

export default function SAM17RoleHakAkses({ roles, canCreate }: { roles: RoleSummary[]; canCreate: boolean }) {
  const t = useTranslations("SAM17");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={t("title")} subtitle={t("subtitle", { count: roles.length })} back="/sa-m01" />
      <div className="w-full flex-1 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <Banner>{t("banner")}</Banner>
        <RoleGroup title={t("groupVendor")} roles={roles.filter((r) => r.orgType === "vendor")} />
        <RoleGroup title={t("groupCustomer")} roles={roles.filter((r) => r.orgType === "customer")} />
        <div className="w-full flex-1 flex items-start" />
        {canCreate && <RoleCreate roles={roles.map((r) => ({ id: r.id, name: r.name, systemKey: r.systemKey, orgType: r.orgType }))} />}
      </div>
    </div>
  );
}
