"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  BellIcon,
  CalendarDaysIcon,
  CheckIcon,
  Clock3Icon,
  FilePenLineIcon,
  GavelIcon,
  GripVerticalIcon,
  LoaderCircleIcon,
  PlusIcon,
  RotateCcwIcon,
  SendIcon,
  ShieldAlertIcon,
  XIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  addMouTicketsAction,
  removeMouTicketAction,
  resolveDisputeAction,
  escalateDisputeAction,
  reviseMouAction,
  sendMouAction,
  updateMouItemAction,
  updateMouTermsAction,
} from "@/app/actions/work";
import { remindL3Action } from "@/app/actions/docs";
import { ConfirmButton, ConfirmDialog, InfoRow } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFmt } from "@/i18n/format";
import { fmtNum } from "./ui";
import type { ActionResult } from "@/lib/action-result";
import type { getMou } from "@/server/services/mou";

/**
 * Editor MoU multi-CR (PRD §11.1): ruang lingkup = L2, mandays & jadwal = L3, total & kredit dihitung langsung.
 * Simpan otomatis saat field ditinggalkan (blur); Kirim menunggu semua simpanan selesai.
 */
type Mou = Awaited<ReturnType<typeof getMou>>;
type Item = Mou["items"][number];
type Live = { mandays: number | null; start: string | null; end: string | null; scope: string };
type Addable = { id: number; number: string; title: string; module: string };

const FIELD = "w-full shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px]";
const BTN_OUTLINE = buttonClass("secondary", "sm", "disabled:opacity-50");

/** Teks editor MoU (namespace `docs.mou`) + format angka/tanggal sesuai bahasa. */
function useMouText() {
  const t = useTranslations("docs.mou");
  const tc = useTranslations("common");
  const f = useFmt();
  const fmtMd = (n: number) => fmtNum(n, f.locale);
  return { t, tc, f, fmtMd, md: (n: number) => t("md", { value: fmtMd(n) }) };
}

export function MouEditor({
  mou,
  addable,
  filledBy,
  orgShort,
  aside,
}: {
  mou: Mou;
  addable: Addable[];
  filledBy: Record<number, { scope?: string; mandays?: string }>;
  orgShort: string;
  /** Kartu tambahan kolom kanan (syarat, jejak tanda tangan, riwayat) dari server. */
  aside?: React.ReactNode;
}) {
  const { t, f, fmtMd, md } = useMouText();
  const [live, setLive] = useState<Record<number, Partial<Live>>>({});
  const saving = useRef(new Set<Promise<unknown>>());
  const track = <T,>(p: Promise<T>) => {
    saving.current.add(p);
    p.finally(() => saving.current.delete(p));
    return p;
  };
  const values = mou.items.map((i) => ({
    item: i,
    mandays: live[i.id]?.mandays !== undefined ? live[i.id]!.mandays! : i.mandays,
    start: live[i.id]?.start !== undefined ? live[i.id]!.start! : i.scheduleStart,
    end: live[i.id]?.end !== undefined ? live[i.id]!.end! : i.scheduleEnd,
    scope: live[i.id]?.scope !== undefined ? live[i.id]!.scope! : i.scope,
  }));
  const total = values.reduce((s, v) => s + (v.mandays ?? 0), 0);
  const waiting = values.filter((v) => v.mandays == null || !v.start || !v.end).length;
  const scopeMissing = values.filter((v) => !v.scope.trim()).length;
  const starts = values.map((v) => v.start).filter(Boolean).sort() as string[];
  const ends = values.map((v) => v.end).filter(Boolean).sort() as string[];
  const signer = mou.signerRole ?? (total > mou.picMaxMandays ? "approver" : "pic");
  const after = mou.credit.before - total;
  const isDraft = mou.status === "draft";
  const ready = isDraft && mou.items.length > 0 && waiting === 0 && scopeMissing === 0;

  const send = useAction(sendMouAction, {
    success: t("sendSuccess", { number: mou.number }),
    description: (d) => t("sendSuccessDesc", { md: fmtMd(d.total), signer: t(d.signerRole === "approver" ? "signerName.approver" : "signerName.pic", { org: orgShort }) }),
  });

  return (
    <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col max-w-full">
      <div className="flex-1 h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
        <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
          <h2 className="text-[16px] text-ink font-bold whitespace-nowrap">{t("items", { count: mou.items.length })}</h2>
          <div className="flex-1 h-[1px] flex items-start" />
          {mou.can.editScope && <AddTicketsButton mouId={mou.id} addable={addable} />}
        </div>
        {mou.items.length === 0 && <Card as="div" className="h-fit shrink-0 max-w-full text-[13px] text-ink-2">{t("noItems")}</Card>}
        {mou.items.map((i) => (
          <ItemCard
            key={i.id}
            mou={mou}
            item={i}
            filledBy={filledBy[i.id]}
            onLive={(patch) => setLive((s) => ({ ...s, [i.id]: { ...s[i.id], ...patch } }))}
            track={track}
          />
        ))}
      </div>

      <div className="w-full max-w-[360px] h-fit flex flex-col gap-[16px] items-start max-xl:w-full min-w-0">
        <Card className="h-fit shrink-0 gap-[12px] max-w-full">
          <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("summary")}</h2>
          <Row label={t("count")}>{mou.items.length}</Row>
          <Row label={t("totalMd")}>{waiting > 0 ? t("mdWaiting", { value: fmtMd(total) }) : md(total)}</Row>
          <Row label={t("schedule")}>
            {t("range", { from: starts[0] ? f.longDate(starts[0]).replace(/ \d{4}$/, "") : "?", to: ends.length && waiting === 0 ? f.longDate(ends.at(-1)!) : "?" })}
          </Row>
          <div className="w-full h-[1px] shrink-0 bg-line" />
          <Row label={t("signer")}>
            {signer === "approver" ? t("signerApprover", { org: orgShort, max: fmtMd(mou.picMaxMandays) }) : t("signerPic", { org: orgShort, max: fmtMd(mou.picMaxMandays) })}
          </Row>
          <p className="text-[12px] text-ink-2">
            {mou.signerRole ? (mou.sentAt ? t("signerFixedAt", { date: f.date(mou.sentAt) }) : t("signerFixed")) : t("signerAuto", { max: fmtMd(mou.picMaxMandays), org: orgShort })}
          </p>
        </Card>
        <Card className="h-fit shrink-0 gap-[10px] max-w-full">
          <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("credit")}</h2>
          <Row label={t("available")}>{md(mou.credit.before)}</Row>
          <Row label={t("mouTotal")}>{t("mdMinus", { value: fmtMd(total) })}</Row>
          <Row label={t("after")} tone={after < 0 ? "text-primary" : "text-success"}>
            {md(after)}
          </Row>
          {isDraft && total > mou.credit.free && (
            <p className="text-[12px] text-warning-dark">
              {t("freeWarn", { md: fmtMd(mou.credit.free) })}
            </p>
          )}
        </Card>
        {aside}
        {isDraft && mou.can.send && (
          <>
            <ConfirmButton
              disabled={!ready || send.pending}
              className={buttonClass("primary", "md", "w-full h-[46px]")}
              spec={{
                icon: SendIcon,
                tone: "info",
                title: t("sendTitle", { number: mou.number }),
                description: t("sendDesc", { md: fmtMd(total), signer: t(signer === "approver" ? "signerName.approver" : "signerName.pic", { org: orgShort }), max: fmtMd(mou.picMaxMandays) }),
                body: (
                  <div className="flex flex-col gap-[8px] rounded-[12px] bg-canvas p-[14px]">
                    {values.map((v) => (
                      <InfoRow key={v.item.id} label={`${v.item.ticketNumber} · ${v.item.module}`} value={md(v.mandays ?? 0)} />
                    ))}
                    <InfoRow label={t("total")} value={md(total)} tone="text-primary-hover" />
                  </div>
                ),
                ack: t("sendAck"),
                confirm: t("sendConfirm"),
                confirmIcon: SendIcon,
              }}
              onConfirm={async () => {
                await Promise.allSettled([...saving.current]);
                return send.call(mou.id);
              }}
            >
              <SendIcon className="size-[16px] shrink-0" />
              {t("sendButton")}
            </ConfirmButton>
            <p className="text-[12px] text-ink-3">
              {ready
                ? t("readyHint")
                : scopeMissing > 0
                  ? t("scopeHint", { count: scopeMissing })
                  : t("mdHint")}
            </p>
          </>
        )}
        <StatusActions mou={mou} />
      </div>
    </div>
  );
}

function Row({ label, children, tone = "text-ink" }: { label: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
      <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      <div className={`min-w-0 truncate text-right text-[13px] font-semibold ${tone}`}>{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Item CR
// ---------------------------------------------------------------------------

function ItemCard({
  mou,
  item,
  filledBy,
  onLive,
  track,
}: {
  mou: Mou;
  item: Item;
  filledBy?: { scope?: string; mandays?: string };
  onLive: (patch: Partial<Live>) => void;
  track: <T>(p: Promise<T>) => Promise<T>;
}) {
  const { t, f, md } = useMouText();
  const [scope, setScope] = useState(item.scope);
  const [outOfScope, setOutOfScope] = useState(item.outOfScope);
  const [mandays, setMandays] = useState(item.mandays == null ? "" : String(item.mandays).replace(".", ","));
  const [start, setStart] = useState(item.scheduleStart ?? "");
  const [end, setEnd] = useState(item.scheduleEnd ?? "");
  const saved = useRef({ scope: item.scope, outOfScope: item.outOfScope, mandays: item.mandays, start: item.scheduleStart ?? "", end: item.scheduleEnd ?? "" });
  const [busy, setBusy] = useState(false);
  const save = useAction(updateMouItemAction, { success: t("saved"), refresh: true });
  const remove = useAction(removeMouTicketAction, { success: t("removed", { ticket: item.ticketNumber }) });
  const remind = useAction(remindL3Action, { success: t("reminded") });

  const parseMd = (s: string) => {
    const v = s.trim().replace(",", ".");
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };
  const editScope = mou.can.editScope;
  const editMd = mou.can.editMandays;

  const run = async (patch: Parameters<typeof updateMouItemAction>[1], commit: () => void) => {
    setBusy(true);
    const res = await track(save.call(item.id, patch));
    setBusy(false);
    if (res.ok) commit();
    return res;
  };

  const saveScope = () => {
    if (!editScope || (scope === saved.current.scope && outOfScope === saved.current.outOfScope)) return;
    void run({ scope, outOfScope }, () => Object.assign(saved.current, { scope, outOfScope }));
  };
  const saveMandays = () => {
    if (!editMd) return;
    const md = parseMd(mandays);
    if (Number.isNaN(md)) return;
    const patch: { mandays?: number | null; scheduleStart?: string | null; scheduleEnd?: string | null } = {};
    if (md !== saved.current.mandays) patch.mandays = md;
    if (start !== saved.current.start) patch.scheduleStart = start || null;
    if (end !== saved.current.end) patch.scheduleEnd = end || null;
    if (!Object.keys(patch).length) return;
    if (start && end && start > end) return;
    void run(patch, () => Object.assign(saved.current, { mandays: md, start, end }));
  };

  const mdNum = parseMd(mandays);
  const mdInvalid = Number.isNaN(mdNum) || (mdNum != null && (mdNum <= 0 || mdNum > 999));
  const dateInvalid = !!(start && end && start > end);
  const complete = mdNum != null && !mdInvalid && !!start && !!end;
  const ticketHref = `/t-d03?no=${encodeURIComponent(item.ticketNumber)}`;

  return (
    <Card as="article" className="h-fit shrink-0 max-w-full">
      <div className="w-full h-fit shrink-0 flex gap-[10px] items-center flex-wrap">
        <GripVerticalIcon className="size-[16px] shrink-0 text-ink-3" />
        <Link href={ticketHref} className="text-[13px] text-primary font-bold whitespace-nowrap hover:underline">
          {item.ticketNumber}
        </Link>
        <div className="text-[14px] text-ink font-semibold min-w-0">{item.title}</div>
        <Badge size="sm">{item.module}</Badge>
        <div className="flex-1 h-[1px] flex items-start" />
        {busy && <LoaderCircleIcon className="size-[14px] animate-spin text-ink-3" aria-label={t("saving")} />}
        {editScope && mou.status === "draft" && (
          <ConfirmButton
            className="text-[12px] text-primary font-semibold whitespace-nowrap hover:underline"
            spec={{
              icon: XIcon,
              tone: "warning",
              title: t("removeTitle", { ticket: item.ticketNumber, number: mou.number }),
              description: mou.items.length === 1 ? t("removeLast") : t("removeDesc"),
              confirm: t("remove"),
            }}
            onConfirm={() => remove.call(mou.id, item.ticketId)}
          >
            {t("remove")}
          </ConfirmButton>
        )}
      </div>
      <div className="w-full h-fit shrink-0 flex gap-[12px] items-start max-md:flex-col">
        <div className="flex-1 h-fit flex flex-col gap-[6px] items-start max-md:w-full">
          <label htmlFor={`scope-${item.id}`} className="text-[13px] text-ink font-semibold whitespace-nowrap">
            {t("scope")} {editScope && <span className="text-primary">*</span>}
          </label>
          {editScope ? (
            <div className={`${FIELD} h-[72px] items-start py-[12px] cursor-text`}>
              <textarea
                id={`scope-${item.id}`}
                value={scope}
                rows={3}
                onChange={(e) => {
                  setScope(e.target.value);
                  onLive({ scope: e.target.value });
                }}
                onBlur={saveScope}
                placeholder={t("scopePh")}
                className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3"
              />
            </div>
          ) : (
            <p className="w-full whitespace-pre-wrap rounded-[10px] bg-canvas p-[12px] text-[14px] leading-[21px] text-ink">{scope || <span className="text-ink-3">{t("scopeEmpty")}</span>}</p>
          )}
        </div>
        <div className="w-[240px] shrink-0 h-fit flex flex-col gap-[6px] items-start max-md:w-full">
          <label htmlFor={`oos-${item.id}`} className="text-[13px] text-ink font-semibold whitespace-nowrap">
            {t("outOfScope")}
          </label>
          {editScope ? (
            <div className={`${FIELD} h-[72px] items-start py-[12px] cursor-text`}>
              <textarea
                id={`oos-${item.id}`}
                value={outOfScope}
                rows={3}
                onChange={(e) => setOutOfScope(e.target.value)}
                onBlur={saveScope}
                placeholder={t("optional")}
                className="text-[14px] leading-[21px] min-w-0 w-full flex-1 resize-none bg-transparent text-ink outline-none placeholder:text-ink-3"
              />
            </div>
          ) : (
            <p className="w-full whitespace-pre-wrap rounded-[10px] bg-canvas p-[12px] text-[14px] leading-[21px] text-ink">{outOfScope || "—"}</p>
          )}
        </div>
      </div>
      <div className="w-full h-fit shrink-0 flex flex-wrap gap-[12px] items-end">
        <div className="w-[150px] shrink-0 h-fit flex flex-col gap-[6px] items-start">
          <label htmlFor={`md-${item.id}`} className="text-[13px] text-ink font-semibold whitespace-nowrap">
            {t("mandays")}
          </label>
          {editMd ? (
            <div className={`${FIELD} h-[44px] cursor-text ${mdInvalid ? "outline-primary" : ""}`}>
              <input
                id={`md-${item.id}`}
                inputMode="decimal"
                value={mandays}
                aria-invalid={mdInvalid}
                onChange={(e) => {
                  setMandays(e.target.value);
                  const n = parseMd(e.target.value);
                  onLive({ mandays: n == null || Number.isNaN(n) ? null : n });
                }}
                onBlur={saveMandays}
                placeholder={t("waitingL3")}
                className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3"
              />
              {!mandays && <Clock3Icon className="size-[16px] shrink-0 text-ink-3" />}
              {mandays && <span className="text-[12px] text-ink-3">md</span>}
            </div>
          ) : (
            <div className={`${FIELD} h-[44px] bg-canvas text-[14px] ${item.mandays == null ? "text-ink-3" : "text-ink"}`}>{item.mandays == null ? t("waitingL3") : md(item.mandays)}</div>
          )}
        </div>
        <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[6px] items-start max-md:w-full">
          <span className="text-[13px] text-ink font-semibold whitespace-nowrap">{t("itemSchedule")}</span>
          {editMd ? (
            <div className={`${FIELD} h-[44px] ${dateInvalid ? "outline-primary" : ""}`}>
              <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
              <input
                type="date"
                aria-label={t("startOf", { ticket: item.ticketNumber })}
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  onLive({ start: e.target.value || null });
                }}
                onBlur={saveMandays}
                className="text-[13px] min-w-0 flex-1 bg-transparent text-ink outline-none"
              />
              <span className="text-ink-3">–</span>
              <input
                type="date"
                aria-label={t("endOf", { ticket: item.ticketNumber })}
                value={end}
                min={start || undefined}
                onChange={(e) => {
                  setEnd(e.target.value);
                  onLive({ end: e.target.value || null });
                }}
                onBlur={saveMandays}
                className="text-[13px] min-w-0 flex-1 bg-transparent text-ink outline-none"
              />
            </div>
          ) : (
            <div className={`${FIELD} h-[44px] bg-canvas text-[14px] ${item.scheduleStart ? "text-ink" : "text-ink-3"}`}>
              <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
              {item.scheduleStart && item.scheduleEnd ? t("range", { from: f.longDate(item.scheduleStart), to: f.longDate(item.scheduleEnd) }) : t("waitingL3")}
            </div>
          )}
        </div>
        <div className="w-fit shrink-0 h-fit flex gap-[8px] pb-[12px] items-center">
          {complete ? (
            <>
              <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-success-tint">
                <CheckIcon className="size-[13px] text-success-dark" />
              </span>
              <span className="text-[12px] text-success font-normal whitespace-nowrap">{filledBy?.mandays ? t("filledBy", { name: filledBy.mandays.split(" ")[0] }) : t("filledL3")}</span>
            </>
          ) : (
            <span className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{mdInvalid ? t("mdInvalid") : dateInvalid ? t("dateInvalid") : t("waitingL3")}</span>
          )}
        </div>
        <div className="flex-1 h-[1px] flex items-start" />
        {!complete && editScope && mou.status === "draft" && (
          <Button variant="ghost" size="sm" icon={BellIcon} disabled={remind.pending} onClick={() => remind.call(mou.id)} className="disabled:opacity-50">
            {t("remind")}
          </Button>
        )}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Tambah tiket CR ke MoU draft
// ---------------------------------------------------------------------------

function AddTicketsButton({ mouId, addable }: { mouId: number; addable: Addable[] }) {
  const { t, tc } = useMouText();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const add = useAction(addMouTicketsAction, { success: t("added"), onSuccess: () => (setOpen(false), setPicked(new Set())) });
  return (
    <>
      <button type="button" className={BTN_OUTLINE} onClick={() => setOpen(true)}>
        <PlusIcon className="size-[14px] shrink-0" />
        {t("addTickets")}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("addTickets")}>
        <div className="flex w-full max-w-[560px] flex-col gap-[16px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
          <div className="flex items-start gap-[12px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <h2 className="text-[17px] font-bold text-ink">{t("addTickets")}</h2>
              <p className="text-[13px] text-ink-2">{t("addDesc")}</p>
            </div>
            <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
              <XIcon className="size-[18px]" />
            </DialogClose>
          </div>
          <TicketPickList tickets={addable} picked={picked} onToggle={(id) => setPicked((s) => toggle(s, id))} empty={t("addEmpty")} />
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button icon={PlusIcon} disabled={!picked.size || add.pending} onClick={() => add.call(mouId, [...picked])}>
              {picked.size ? t("addSubmitN", { count: picked.size }) : t("addSubmit")}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

export const toggle = (s: Set<number>, id: number) => {
  const n = new Set(s);
  if (!n.delete(id)) n.add(id);
  return n;
};

export function TicketPickList({
  tickets,
  picked,
  onToggle,
  empty,
  disabled,
}: {
  tickets: { id: number; number: string; title: string; module: string; note?: string }[];
  picked: Set<number>;
  onToggle: (id: number) => void;
  empty: string;
  disabled?: (id: number) => boolean;
}) {
  if (!tickets.length) return <div className="rounded-[10px] bg-canvas px-[14px] py-[20px] text-center text-[13px] text-ink-2">{empty}</div>;
  return (
    <ul className="flex max-h-[360px] flex-col overflow-y-auto rounded-[10px] outline outline-offset-[-0.5px] outline-line">
      {tickets.map((t) => {
        const on = picked.has(t.id);
        const off = disabled?.(t.id) ?? false;
        return (
          <li key={t.id} className="border-b border-line-2 last:border-b-0">
            <button type="button" role="checkbox" aria-checked={on} disabled={off} onClick={() => onToggle(t.id)} className="flex w-full items-center gap-[12px] px-[14px] py-[10px] text-left hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-45">
              <span className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition-colors ${on ? "bg-primary" : "outline-[1.5px] outline-offset-[-0.75px] outline-line-strong"}`}>
                {on && <CheckIcon className="size-[12px] text-white" strokeWidth={3} />}
              </span>
              <span className="w-[104px] shrink-0 text-[13px] font-semibold text-primary">{t.number}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] font-medium text-ink">{t.title}</span>
                <span className="truncate text-[11px] text-ink-2">
                  {t.module}
                  {t.note ? ` · ${t.note}` : ""}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Syarat & ketentuan (L2)
// ---------------------------------------------------------------------------

export function MouTermsCard({ mouId, terms, editable }: { mouId: number; terms: string; editable: boolean }) {
  const { t, tc } = useMouText();
  const [value, setValue] = useState(terms);
  const save = useAction(updateMouTermsAction, { success: t("termsSaved") });
  return (
    <Card className="h-fit shrink-0 gap-[10px] max-w-full">
      <div className="flex w-full items-center gap-[8px]">
        <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("terms")}</h2>
        <div className="flex-1" />
        {editable && value !== terms && (
          <button type="button" disabled={save.pending} onClick={() => save.call(mouId, value)} className={BTN_OUTLINE}>
            {tc("save")}
          </button>
        )}
      </div>
      {editable ? (
        <textarea
          aria-label={t("terms")}
          value={value}
          rows={5}
          onChange={(e) => setValue(e.target.value)}
          className="w-full resize-y rounded-[10px] bg-surface p-[12px] text-[13px] leading-[19px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary"
        />
      ) : (
        <p className="whitespace-pre-wrap text-[12px] leading-[18px] text-ink-2">{terms}</p>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Aksi sesuai status: revisi / eskalasi (L2), keputusan sengketa (L4)
// ---------------------------------------------------------------------------

function StatusActions({ mou }: { mou: Mou }) {
  const { t, f } = useMouText();
  const revise = useAction(reviseMouAction, { success: t("revised", { n: mou.revision + 1 }), description: t("revisedDesc") });
  const escalate = useAction(escalateDisputeAction, { success: t("escalated"), description: t("escalatedDesc") });
  const btn = "w-full h-[46px]";
  if (mou.status === "rejected" && (mou.can.revise || mou.can.escalate)) {
    const reason = mou.signatures.find((s) => s.decision === "reject" && s.revision === mou.revision)?.reason;
    return (
      <div className="flex w-full flex-col gap-[10px]">
        <div className="w-full rounded-[10px] bg-purple-tint px-[14px] py-[12px] text-[13px] text-[#5B21B6]">
          <b>{t("rejectedTitle")}</b> {reason ? t("reason", { reason }) : ""}
        </div>
        {mou.can.revise && (
          <ConfirmButton
            className={buttonClass("primary", "md", btn)}
            spec={{ icon: RotateCcwIcon, tone: "info", title: t("reviseTitle", { n: mou.revision + 1 }), description: t("reviseDesc"), confirm: t("reviseConfirm"), confirmIcon: RotateCcwIcon }}
            onConfirm={() => revise.call(mou.id)}
          >
            <RotateCcwIcon className="size-[16px]" /> {t("reviseButton")}
          </ConfirmButton>
        )}
        {mou.can.escalate && (
          <ConfirmButton
            className={buttonClass("secondary", "md", btn)}
            spec={{ icon: ShieldAlertIcon, tone: "warning", title: t("escalateTitle"), description: t("escalateDesc"), confirm: t("escalateConfirm"), confirmIcon: ShieldAlertIcon }}
            onConfirm={() => escalate.call(mou.id)}
          >
            <ShieldAlertIcon className="size-[16px]" /> {t("escalateButton")}
          </ConfirmButton>
        )}
      </div>
    );
  }
  if (mou.status === "dispute") {
    return (
      <div className="flex w-full flex-col gap-[10px]">
        <div className="w-full rounded-[10px] bg-primary-tint px-[14px] py-[12px] text-[13px] text-danger-dark">
          <b>{t("disputeTitle")}</b> {t("disputeDesc")}
        </div>
        {mou.can.resolveDispute && <ResolveDisputeButton mouId={mou.id} number={mou.number} className={buttonClass("primary", "md", btn)} />}
      </div>
    );
  }
  if (mou.status === "waiting_sign") {
    return (
      <div className="w-full rounded-[10px] bg-warning-tint px-[14px] py-[12px] text-[13px] text-warning-dark">
        {mou.signDueAt
          ? t("waitingSignDue", { signer: mou.signerRole === "approver" ? "Approver" : "PIC", date: f.longDate(mou.signDueAt) })
          : t("waitingSign", { signer: mou.signerRole === "approver" ? "Approver" : "PIC" })}
      </div>
    );
  }
  return null;
}

const OUTCOMES = [{ key: "resend" }, { key: "revise" }, { key: "close" }] as const;

function ResolveDisputeButton({ mouId, number, className }: { mouId: number; number: string; className: string }) {
  const { t } = useMouText();
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]["key"]>("revise");
  const resolve = useAction(resolveDisputeAction, { success: t("resolved") });
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <GavelIcon className="size-[16px]" /> {t("resolveButton")}
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        spec={{
          icon: GavelIcon,
          tone: "warning",
          title: t("resolveTitle", { number }),
          description: t("resolveDesc"),
          body: (
            <div role="radiogroup" aria-label={t("decision")} className="flex flex-col gap-[8px]">
              {OUTCOMES.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  role="radio"
                  aria-checked={outcome === o.key}
                  onClick={() => setOutcome(o.key)}
                  className="flex items-start gap-[10px] rounded-[10px] p-[10px] text-left outline outline-offset-[-0.5px] outline-line aria-checked:bg-primary-tint aria-checked:outline-primary"
                >
                  <span className={`mt-[2px] flex size-[16px] shrink-0 items-center justify-center rounded-full outline-[1.5px] outline-offset-[-0.75px] ${outcome === o.key ? "outline-primary" : "outline-line-strong"}`}>
                    {outcome === o.key && <span className="size-[8px] rounded-full bg-primary" />}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[13px] font-semibold text-ink">{t(`outcomes.${o.key}.label`)}</span>
                    <span className="text-[12px] text-ink-2">{t(`outcomes.${o.key}.hint`)}</span>
                  </span>
                </button>
              ))}
            </div>
          ),
          reason: { label: t("noteLabel"), placeholder: t("notePh") },
          confirm: t("resolveConfirm"),
          confirmIcon: FilePenLineIcon,
        }}
        onConfirm={(note): Promise<ActionResult<unknown>> => resolve.call(mouId, outcome, note)}
      />
    </>
  );
}
