"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, KeyRoundIcon, LaptopIcon, LoaderCircleIcon, LogOutIcon, MessageCircleIcon, SendIcon, ShieldCheckIcon, SmartphoneIcon, XIcon, type LucideIcon } from "lucide-react";
import { changePasswordAction, logoutAction, revokeSessionAction, sendWaTestAction, setNotifPrefAction, updateWaAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { CONTROL_CLASS } from "@/components/ui/field";
import type { NotifyEvent } from "@/server/notify-templates";

export const ROW = "w-full h-fit min-h-[46.5px] shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px] text-left hover:bg-canvas";

function Sheet({ open, onClose, title, icon: Icon, children }: { open: boolean; onClose: () => void; title: string; icon: LucideIcon; children: React.ReactNode }) {
  const tc = useTranslations("common");
  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label={title}>
      <div className="w-full rounded-t-[24px] bg-surface px-[20px] pb-[28px] pt-[10px] shadow-[0_-12px_40px_#11182733]">
        <div className="mx-auto mb-[12px] h-[5px] w-[40px] rounded-full bg-line-strong" />
        <div className="flex items-center gap-[10px] pb-[14px]">
          <Icon className="size-[20px] text-primary" />
          <h2 className="flex-1 text-[17px] font-bold text-ink">{title}</h2>
          <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas">
            <XIcon className="size-[18px]" />
          </DialogClose>
        </div>
        {children}
      </div>
    </Dialog>
  );
}

function RowButton({ icon: Icon, label, value, onClick }: { icon: LucideIcon; label: string; value?: string; onClick: () => void }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onClick} className={ROW}>
      <Icon className="size-[18px] shrink-0 text-ink-2" />
      <div className="text-[14px] flex-1 min-w-0 text-ink font-medium">{label}</div>
      {value && <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap truncate max-w-[45%]">{value}</div>}
      <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
    </button>
  );
}

const INPUT = `${CONTROL_CLASS} h-[44px]`;
const BTN_PRIMARY = buttonClass("primary", "md", "flex-1 h-[44px]");
const BTN_SECONDARY = buttonClass("secondary", "md", "flex-1 h-[44px]");

const maskWa = (wa: string | null, empty: string) => (wa ? `0${wa.replace(/^62/, "")}`.replace(/^(\d{4})\d+(\d{4})$/, "$1-xxxx-$2") : empty);

/** Nomor WhatsApp + Kirim tes (PRD §11.6). */
export function WaRow({ number, verifiedAt, verifiedLabel }: { number: string | null; verifiedAt: string | null; verifiedLabel: string | null }) {
  const t = useTranslations("customerMobile.account");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(number ? `0${number.replace(/^62/, "")}` : "");
  const save = useAction(updateWaAction, { success: t("waSaved") });
  const test = useAction(sendWaTestAction, { success: t("waTestQueued"), description: t("waTestQueuedDesc") });
  return (
    <>
      <RowButton icon={MessageCircleIcon} label={t("wa")} value={maskWa(number, t("notSet"))} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("wa")} icon={MessageCircleIcon}>
        <div className="flex flex-col gap-[10px]">
          <label htmlFor="wa-number" className="text-[13px] font-semibold text-ink">
            {t("waField")}
          </label>
          <input id="wa-number" type="tel" inputMode="tel" autoComplete="tel" value={value} onChange={(e) => setValue(e.target.value)} placeholder="08xx-xxxx-xxxx" className={INPUT} />
          <div className="flex items-center gap-[6px] text-[12px]">
            <ShieldCheckIcon className={`size-[14px] ${verifiedAt ? "text-success" : "text-ink-3"}`} />
            <span className={verifiedAt ? "text-success-dark" : "text-ink-2"}>{verifiedAt ? t("waVerified", { date: verifiedLabel ?? "" }) : t("waNotVerified")}</span>
          </div>
          <div className="flex gap-[8px] pt-[6px]">
            <button type="button" disabled={test.pending || !number} onClick={() => test.call()} className={BTN_SECONDARY}>
              {test.pending ? <LoaderCircleIcon className="size-[16px] animate-spin" /> : <SendIcon className="size-[16px]" />} {t("waSendTest")}
            </button>
            <button type="button" disabled={save.pending || !value.trim()} onClick={() => save.call(value)} className={BTN_PRIMARY}>
              {save.pending && <LoaderCircleIcon className="size-[16px] animate-spin" />} {tc("save")}
            </button>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** Saklar notifikasi WhatsApp opsional; notifikasi wajib (ruang lingkup CR, UAT) tidak bisa dimatikan. */
export function NotifPrefsRow({ prefs }: { prefs: { event: NotifyEvent; name: string; enabled: boolean }[] }) {
  const t = useTranslations("customerMobile.account");
  const nameOf = (p: { event: string; name: string }) => (t.has(`notifyEvents.${p.event}`) ? t(`notifyEvents.${p.event}`) : p.name);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(() => Object.fromEntries(prefs.map((p) => [p.event, p.enabled])) as Record<string, boolean>);
  const { call } = useAction(setNotifPrefAction, { success: t("notifSaved"), refresh: false });
  return (
    <>
      <RowButton icon={SmartphoneIcon} label={t("notifWa")} value={t("active")} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("notifWa")} icon={SmartphoneIcon}>
        <div className="flex flex-col gap-[4px]">
          {prefs.map((p) => {
            const on = state[p.event];
            return (
              <div key={p.event} className="flex items-center gap-[12px] py-[10px]">
                <div className="flex-1 text-[14px] text-ink">{nameOf(p)}</div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={nameOf(p)}
                  onClick={async () => {
                    setState((s) => ({ ...s, [p.event]: !on }));
                    const r = await call(p.event, !on);
                    if (!r.ok) setState((s) => ({ ...s, [p.event]: on }));
                  }}
                  className={`flex h-[24px] w-[40px] shrink-0 items-center rounded-full p-[3px] transition-colors ${on ? "bg-primary" : "bg-line-strong"}`}
                >
                  <span className={`size-[18px] rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform ${on ? "translate-x-[16px]" : ""}`} />
                </button>
              </div>
            );
          })}
          <p className="pt-[6px] text-[12px] leading-[18px] text-ink-2">{t("notifMandatory")}</p>
        </div>
      </Sheet>
    </>
  );
}

/** Ubah password (min. 8 karakter). */
export function PasswordRow() {
  const t = useTranslations("customerMobile.account");
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const { call, pending } = useAction(changePasswordAction, {
    success: t("passwordChanged"),
    refresh: false,
    onSuccess: () => {
      setOpen(false);
      setCur("");
      setNext("");
      setAgain("");
    },
  });
  const mismatch = again.length > 0 && again !== next;
  const ready = cur.length > 0 && next.length >= 8 && next === again && !pending;
  return (
    <>
      <RowButton icon={KeyRoundIcon} label={t("password")} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("password")} icon={KeyRoundIcon}>
        <form
          className="flex flex-col gap-[10px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) call(cur, next);
          }}
        >
          <input type="password" autoComplete="current-password" aria-label={t("currentPassword")} placeholder={t("currentPassword")} value={cur} onChange={(e) => setCur(e.target.value)} className={INPUT} />
          <input type="password" autoComplete="new-password" aria-label={t("newPassword")} placeholder={t("newPasswordPlaceholder")} value={next} onChange={(e) => setNext(e.target.value)} className={INPUT} />
          <input type="password" autoComplete="new-password" aria-label={t("repeatPassword")} placeholder={t("repeatPassword")} value={again} onChange={(e) => setAgain(e.target.value)} aria-invalid={mismatch} className={INPUT} />
          {next.length > 0 && next.length < 8 && <span className="text-[12px] text-primary">{t("passwordTooShort")}</span>}
          {mismatch && <span className="text-[12px] text-primary">{t("passwordMismatch")}</span>}
          <button type="submit" disabled={!ready} className={buttonClass("primary", "md", "h-[44px] mt-[6px] w-full")}>
            {pending && <LoaderCircleIcon className="size-[16px] animate-spin" />} {t("savePassword")}
          </button>
        </form>
      </Sheet>
    </>
  );
}

/** Sesi aktif per perangkat + Cabut (PRD §11.6). */
export function SessionsRow({ sessions }: { sessions: { id: string; device: string; ip: string | null; lastActive: string; lastLabel: string; current: boolean }[] }) {
  const t = useTranslations("customerMobile.account");
  const [open, setOpen] = useState(false);
  const { call, pending } = useAction(revokeSessionAction, { success: t("sessionRevoked") });
  return (
    <>
      <RowButton icon={LaptopIcon} label={t("sessions")} value={t("devices", { count: sessions.length })} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("sessions")} icon={LaptopIcon}>
        <ul className="flex flex-col">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-[12px] border-b border-line-2 py-[10px] last:border-0">
              <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <div className="text-[14px] font-semibold text-ink truncate">{s.device}</div>
                <div className="text-[12px] text-ink-2 truncate">
                  {s.current ? t("thisDevice") : t("lastActive", { date: s.lastLabel })}
                  {s.ip ? ` · ${s.ip}` : ""}
                </div>
              </div>
              {!s.current && (
                <button type="button" disabled={pending} onClick={() => call(s.id)} className="shrink-0 rounded-[8px] px-[10px] py-[6px] text-[13px] font-semibold text-primary outline outline-offset-[-0.5px] outline-line hover:bg-primary-tint disabled:opacity-45">
                  {t("revoke")}
                </button>
              )}
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}

export function LogoutButton() {
  const tc = useTranslations("common");
  const [busy, setBusy] = useState(false);
  return (
    <form action={logoutAction} onSubmit={() => setBusy(true)} className="w-full">
      <Button type="submit" className="flex w-full h-[46px]">
        {busy ? <LoaderCircleIcon className="size-[16px] shrink-0 animate-spin text-white" /> : <LogOutIcon className="size-[16px] shrink-0 text-white" />}
        {tc("logout")}
      </Button>
    </form>
  );
}
