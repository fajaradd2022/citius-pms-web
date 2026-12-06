import Link from "next/link";
import { useTranslations } from "next-intl";
import { TICKET_STATUS, type TicketStatus } from "@/lib/ticket-status";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { TicketActionsButton } from "@/components/customer-mobile/ticket-actions";
import { Badge } from "@/components/ui/badge";

/** Pill status tiket ukuran kartu mobile (label customer + warna, PRD §7.3). */
export function StatusPill({ status, size = "md" }: { status: TicketStatus; size?: "sm" | "md" }) {
  const L = useLabels();
  const def = TICKET_STATUS[status];
  return (
    <Badge tone={def.tone} size={size} dot className="min-w-0 shrink">
      <span className="truncate">{L.status(status, "customer")}</span>
    </Badge>
  );
}

export function ModuleChip({ name }: { name: string }) {
  return (
    <Badge tone="gray" size="sm" className="min-w-0 shrink">
      <span className="truncate">{name}</span>
    </Badge>
  );
}

/** Kartu tiket (Beranda, Daftar Tiket): nomor · modul · judul · status · tanggal. */
export function TicketCard({
  t,
  href,
  date,
  menu = false,
}: {
  t: { id: number; number: string; title: string; module: string; status: string };
  href: string;
  date: string;
  menu?: boolean;
}) {
  const status = t.status as TicketStatus;
  const tr = useTranslations("customerMobile.cards");
  const f = useFmt();
  return (
    <div className="w-full h-fit shrink-0 relative flex flex-col gap-[10px] p-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] has-[a:hover]:bg-canvas/60">
      <Link href={href} aria-label={`${t.number} – ${t.title}`} className="absolute inset-0 z-0 rounded-[12px]" />
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center pointer-events-none">
        <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{t.number}</div>
        <ModuleChip name={t.module} />
        <div className="flex-1 h-[1px] flex items-start" />
        {menu && (
          <TicketActionsButton
            info={{ id: t.id, number: t.number, title: t.title, detailHref: href }}
            label={tr("actionsFor", { number: t.number })}
            className="pointer-events-auto relative z-[1] -m-[6px] p-[6px] rounded-full hover:bg-line-2"
            iconClassName="size-[16px] shrink-0 text-ink-3"
          />
        )}
      </div>
      <div className="text-[15px] leading-[20px] w-full text-ink font-semibold pointer-events-none break-words">{t.title}</div>
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center pointer-events-none">
        {TICKET_STATUS[status] ? <StatusPill status={status} /> : null}
        <div className="flex-1 h-[1px] flex items-start" />
        <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{f.date(date)}</div>
      </div>
    </div>
  );
}

/** Kotak kosong yang ramah untuk daftar tanpa data. */
export function EmptyState({ icon: Icon, title, body, children }: { icon: React.ComponentType<{ className?: string }>; title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="w-full flex flex-col gap-[8px] py-[28px] px-[20px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-center">
      <div className="size-[52px] flex justify-center items-center bg-line-2 rounded-full">
        <Icon className="size-[24px] text-ink-3" />
      </div>
      <div className="text-[15px] font-bold text-ink">{title}</div>
      {body && <div className="text-[13px] leading-[19px] text-ink-2">{body}</div>}
      {children}
    </div>
  );
}
