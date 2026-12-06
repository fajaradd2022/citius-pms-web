import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, PlusIcon, UsersIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useRoleText } from "@/components/sa/role-style";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { UrlSearch } from "@/components/sa/ui";

/**
 * SA-M02 · Master User (User & Peran). Data `listUsers` (pencarian ≥ 3 karakter lewat `?q=`),
 * filter pihak lewat `?org=customer|vendor`. Ketuk baris → SA-M03 Edit User.
 */
export type UserRow = {
  id: string;
  name: string;
  username: string | null;
  orgName: string;
  orgType: "customer" | "vendor";
  roleName: string;
  level: string | null;
  isActive: boolean;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** Warna avatar & badge peran: customer hijau toska, tim per level (mengikuti mockup). */
function tone(u: UserRow) {
  if (!u.isActive) return { avatar: "bg-ink-3", badge: "bg-line-2 text-ink-soft" };
  if (u.orgType === "customer") return { avatar: "bg-[#0F766E]", badge: "bg-[#CCFBF1] text-[#115E59]" };
  switch (u.level) {
    case "L1":
      return { avatar: "bg-[#0891B2]", badge: "bg-info-tint text-info-dark" };
    case "L2":
      return { avatar: "bg-[#EA580C]", badge: "bg-[#FFEDD5] text-[#9A3412]" };
    case "L3":
      return { avatar: "bg-purple", badge: "bg-[#E0E7FF] text-navy" };
    default:
      return { avatar: "bg-ink-soft", badge: "bg-purple-tint text-[#5B21B6]" };
  }
}

export default function SAM02MasterUser({
  users,
  counts,
  org,
  query,
  canCreate,
}: {
  users: UserRow[];
  counts: { all: number; customer: number; vendor: number };
  org: "all" | "customer" | "vendor";
  query: string;
  canCreate: boolean;
}) {
  const tr = useTranslations("SAM02");
  const ts = useTranslations("sa");
  const roleText = useRoleText();
  const chips = [
    { key: "all", label: tr("chips.all", { count: counts.all }) },
    { key: "customer", label: tr("chips.customer", { count: counts.customer }) },
    { key: "vendor", label: tr("chips.vendor", { count: counts.vendor }) },
  ] as const;
  const href = (k: string) => {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (k !== "all") p.set("org", k);
    return `/sa-m02${p.size ? `?${p}` : ""}`;
  };
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader
        title={tr("title")}
        back="/sa-m01"
        actions={
          canCreate && (
            <Link href="/sa-m03?new=1" aria-label={tr("add")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
              <PlusIcon className="size-[18px] text-ink" />
            </Link>
          )
        }
      />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        <UrlSearch placeholder={tr("search")} />
        <div role="group" aria-label={tr("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-start overflow-x-auto no-scrollbar">
          {chips.map((c) => (
            <Link
              key={c.key}
              href={href(c.key)}
              replace
              scroll={false}
              aria-pressed={org === c.key}
              className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group"
            >
              <div className="text-[13px] text-ink font-medium whitespace-nowrap group-aria-pressed:text-primary-hover">{c.label}</div>
            </Link>
          ))}
        </div>
        {users.length === 0 ? (
          <div className="w-full flex flex-col items-center gap-[8px] py-[40px] text-center">
            <UsersIcon className="size-[28px] text-ink-3" />
            <div className="text-[14px] font-semibold text-ink">{query ? tr("noMatch") : tr("empty")}</div>
            {query && <div className="text-[12px] text-ink-2">{tr("tryOther")}</div>}
          </div>
        ) : (
          <Card as="div" padded={false} className="h-fit shrink-0">
            {users.map((u, i) => {
              const t = tone(u);
              return (
                <Link key={u.id} href={`/sa-m03?id=${u.id}`} className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center hover:bg-canvas ${i < users.length - 1 ? "border-b border-line-2" : ""}`}>
                  <div className={`size-[36px] shrink-0 flex justify-center items-center rounded-full ${t.avatar}`}>
                    <div className="text-[14px] text-white font-semibold whitespace-nowrap">{initials(u.name)}</div>
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[3px] items-start min-w-0">
                    <div className={`text-[14px] font-semibold truncate max-w-full ${u.isActive ? "text-ink" : "text-ink-3"}`}>{u.name}</div>
                    <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
                      {u.username ?? "—"} · {u.orgName}
                    </div>
                    <div className={`w-fit max-w-full h-fit shrink-0 flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${t.badge}`}>
                      <div className="text-[11px] font-semibold truncate">{roleText.name(null, u.roleName)}</div>
                    </div>
                  </div>
                  {!u.isActive && (
                    <Badge tone="gray" size="sm" dot>
                      {ts("inactive")}
                    </Badge>
                  )}
                  <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
                </Link>
              );
            })}
          </Card>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
