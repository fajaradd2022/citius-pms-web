"use client";

import { useState } from "react";
import { ChevronRightIcon, CircleCheckIcon, ClipboardCheckIcon, LoaderCircleIcon, LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { moveCardAction } from "@/app/actions/work";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { columnDot } from "@/components/team-mobile/TicketBits";
import { useTeamText } from "@/components/team-mobile/useTeamText";

/**
 * Bottom sheet "Pindah ke…" (T-M04, PRD §9: di mobile tidak ada drag – kartu dipindah lewat sheet).
 * - Siap UAT untuk kartu tiket wajib Catatan UAT ≥ 10 karakter (dikirim ke thread customer & WA pelapor).
 * - Done untuk kartu tiket terkunci: otomatis setelah customer menyatakan UAT sesuai.
 * Aturan tetap ditegakkan server (`moveCard`); sheet hanya menuntun.
 */
export type MoveCard = { id: number; title: string; ticketNumber: string | null; columnId: number; terminated?: boolean };
export type MoveColumn = { id: number; name: string; systemKey: string | null };

export function BoardMoveSheet({
  card,
  columns,
  open,
  onClose,
  onMoved,
}: {
  card: MoveCard | null;
  columns: MoveColumn[];
  open: boolean;
  onClose: () => void;
  onMoved?: (column: MoveColumn) => void;
}) {
  const t = useTranslations("teamMobile.move");
  const tc = useTranslations("common");
  const tt = useTeamText();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [uatFor, setUatFor] = useState<MoveColumn | null>(null);
  const move = useAction(moveCardAction);
  const isTicket = !!card?.ticketNumber;

  const go = async (col: MoveColumn, uatNote?: string) => {
    if (!card) return { ok: false as const, error: t("noCard") };
    setBusyId(col.id);
    const res = await move.call({ cardId: card.id, toColumnId: col.id, uatNote });
    setBusyId(null);
    if (res.ok) {
      toast(t("moved", { column: tt.column(col.name) }), { tone: "success", description: col.systemKey === "uat" && isTicket ? t("uatSent") : undefined });
      setUatFor(null);
      onClose();
      onMoved?.(col);
    }
    return res;
  };

  return (
    <>
      <Dialog open={open && !uatFor} onClose={onClose} variant="sheet" label={t("title")}>
        {card && (
          <div className="w-full h-fit flex flex-col gap-[14px] pt-[10px] px-[20px] pb-[32px] items-start bg-surface rounded-[20px_20px_0px_0px]">
            <div className="w-full h-fit shrink-0 flex justify-center items-start">
              <div className="w-[40px] shrink-0 h-[4px] flex items-start bg-line rounded-full" />
            </div>
            <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
              <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t("title")}</div>
              <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">
                {card.ticketNumber ? `${card.ticketNumber} · ` : ""}
                {card.title}
              </div>
              {card.terminated && <div className="text-[12px] text-primary">{t("terminated")}</div>}
            </div>
            {columns.map((col, i) => {
              const current = col.id === card.columnId;
              const lockedDone = isTicket && col.systemKey === "done";
              const needsNote = isTicket && col.systemKey === "uat";
              const disabled = current || lockedDone || !!card.terminated || busyId !== null;
              const sub = current ? t("current") : lockedDone ? t("lockedDone") : needsNote ? t("needsNote") : null;
              return (
                <button
                  key={col.id}
                  type="button"
                  disabled={disabled}
                  aria-current={current ? "true" : undefined}
                  onClick={() => (needsNote ? setUatFor(col) : go(col))}
                  className={`w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-[12px] text-left ${
                    current ? "bg-primary-tint outline-primary" : "bg-surface outline-line"
                  } ${lockedDone || (card.terminated && !current) ? "opacity-[0.5]" : ""}`}
                >
                  <div className={`size-[10px] shrink-0 rounded-[50%] ${columnDot(col, i)}`} />
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                    <div className="text-[14px] text-ink font-semibold truncate max-w-full">{tt.column(col.name)}</div>
                    {sub && <div className={`text-[11px] font-normal ${needsNote && !current ? "text-warning-dark" : "text-ink-2"}`}>{sub}</div>}
                  </div>
                  {busyId === col.id ? (
                    <LoaderCircleIcon className="size-[18px] shrink-0 animate-spin text-ink-3" />
                  ) : current ? (
                    <CircleCheckIcon className="size-[18px] shrink-0 text-primary" />
                  ) : lockedDone || needsNote ? (
                    <LockIcon className="size-[18px] shrink-0 text-ink-3" />
                  ) : (
                    <ChevronRightIcon className="size-[18px] shrink-0 text-ink-3" />
                  )}
                </button>
              );
            })}
            <Button variant="secondary" onClick={onClose} className="w-full h-[44px]">
              {tc("cancel")}
            </Button>
          </div>
        )}
      </Dialog>
      <ConfirmDialog
        open={!!uatFor}
        onClose={() => setUatFor(null)}
        spec={{
          icon: ClipboardCheckIcon,
          tone: "warning",
          title: t("uatTitle", { column: uatFor ? tt.column(uatFor.name) : t("uatColumn") }),
          description: t("uatDesc"),
          reason: { label: t("uatNote"), placeholder: t("uatPlaceholder"), min: 10 },
          confirm: t("uatConfirm"),
          confirmIcon: ClipboardCheckIcon,
        }}
        onConfirm={(note) => (uatFor ? go(uatFor, note) : Promise.resolve({ ok: false as const, error: t("noColumn") }))}
      />
    </>
  );
}
