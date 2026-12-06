"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, ChevronRightIcon, KeyRoundIcon, LanguagesIcon, LoaderCircleIcon, LogOutIcon, MessageCircleIcon, SendIcon, SmartphoneIcon, XIcon } from "lucide-react";
import { changePasswordAction, logoutAction, revokeSessionAction, sendWaTestAction, setLanguageAction, setNotifPrefAction, updateWaAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { CONTROL_CLASS } from "@/components/ui/field";
import { useFmt } from "@/i18n/format";
import type { NotifyEvent } from "@/server/notify-templates";

/** Potongan interaktif T-M07 Akun Tim (PRD §11.6). */

function Toggle({ on, label, busy, onChange }: { on: boolean; label: string; busy?: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={busy}
      onClick={() => onChange(!on)}
      className={`flex h-[24px] w-[40px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 disabled:opacity-60 ${on ? "bg-primary" : "bg-line-strong"}`}
    >
      <span className={`size-[18px] rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 ${on ? "translate-x-[16px]" : ""}`} />
    </button>
  );
}

function NotifRow({ event, name, enabled, last }: { event: NotifyEvent; name: string; enabled: boolean; last: boolean }) {
  const t = useTranslations("teamMobile.account");
  const te = useTranslations("teamMobile.notifEvents");
  // Nama event dari server berbahasa Indonesia → katalog per kunci event (fallback apa adanya).
  const label = te.has(event) ? te(event) : name;
  const [on, setOn] = useState(enabled);
  const { call, pending } = useAction(setNotifPrefAction, { success: t("notifSaved"), refresh: false });
  return (
    <div className={`w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center ${last ? "" : "border-b border-line-2 -mb-[0.5px]"}`}>
      <div className="text-[14px] flex-1 min-w-0 text-ink font-normal">{label}</div>
      <Toggle
        on={on}
        label={label}
        busy={pending}
        onChange={async (v) => {
          setOn(v);
          const r = await call(event, v);
          if (!r.ok) setOn(!v);
        }}
      />
    </div>
  );
}

export function AccountNotifList({ items }: { items: { event: NotifyEvent; name: string; enabled: boolean }[] }) {
  if (!items.length) return null;
  return (
    <Card as="div" className="h-fit shrink-0 gap-0 p-0 rounded-[14px]">
      {items.map((n, i) => (
        <NotifRow key={n.event} {...n} last={i === items.length - 1} />
      ))}
    </Card>
  );
}

// ---------------------------------------------------------------------------

const SHEET = "w-full flex flex-col gap-[16px] rounded-t-[20px] bg-surface px-[20px] pt-[12px] pb-[28px]";
const INPUT = `${CONTROL_CLASS} py-[10px]`;

function SheetHead({ title, subtitle }: { title: string; subtitle?: string }) {
  const tc = useTranslations("common");
  return (
    <>
      <div className="mx-auto h-[4px] w-[40px] rounded-full bg-line" />
      <div className="flex items-start gap-[12px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <h2 className="text-[17px] font-bold text-ink">{title}</h2>
          {subtitle && <p className="text-[13px] text-ink-2">{subtitle}</p>}
        </div>
        <DialogClose aria-label={tc("close")} className="rounded-full p-[6px] text-ink-3 hover:bg-canvas hover:text-ink">
          <XIcon className="size-[18px]" />
        </DialogClose>
      </div>
    </>
  );
}

type Session = { id: string; device: string; ip: string | null; lastActive: string; current: boolean };

export function AccountSettings({ wa, verifiedAt, sessions, language }: { wa: string | null; verifiedAt: string | null; sessions: Session[]; language: "id" | "en" }) {
  const t = useTranslations("teamMobile.account");
  const [open, setOpen] = useState<null | "wa" | "sessions" | "lang" | "password">(null);
  const close = () => setOpen(null);
  const test = useAction(sendWaTestAction, { success: t("waTestSent"), description: t("waTestDesc"), refresh: false });
  return (
    <>
      <Card as="div" className="h-fit shrink-0 gap-0 p-0 rounded-[14px]">
        <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px]">
          <button type="button" onClick={() => setOpen("wa")} className="flex min-w-0 flex-1 items-center gap-[12px] text-left">
            <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="text-[14px] flex-1 shrink-0 text-ink font-normal whitespace-nowrap">{t("wa")}</div>
            <div className="min-w-0 truncate text-[13px] text-ink-2 font-normal whitespace-nowrap">{wa ?? t("notSet")}</div>
          </button>
          {wa && (
            <Button variant="secondary" size="sm" pill disabled={test.pending} onClick={() => test.call()} className="gap-[4px] px-[8px] py-[3px] text-[11px]">
              {test.pending ? <LoaderCircleIcon className="size-[11px] shrink-0 animate-spin" /> : <SendIcon className="size-[11px] shrink-0" />}
              {t("sendTest")}
            </Button>
          )}
        </div>
        <button type="button" onClick={() => setOpen("sessions")} className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px] text-left">
          <SmartphoneIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] flex-1 text-ink font-normal">{t("sessions")}</div>
          <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("devices", { count: sessions.length })}</div>
          <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
        </button>
        <button type="button" onClick={() => setOpen("lang")} className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center border-b border-line-2 -mb-[0.5px] text-left">
          <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] flex-1 text-ink font-normal">{t("language")}</div>
          <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{language === "en" ? "English" : "Indonesia"}</div>
          <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
        </button>
        <button type="button" onClick={() => setOpen("password")} className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[16px] items-center text-left">
          <KeyRoundIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] flex-1 text-ink font-normal">{t("password")}</div>
          <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
        </button>
      </Card>

      <Dialog open={open === "wa"} onClose={close} variant="sheet" label={t("wa")}>
        <WaSheet wa={wa} verifiedAt={verifiedAt} onDone={close} />
      </Dialog>
      <Dialog open={open === "sessions"} onClose={close} variant="sheet" label={t("sessions")}>
        <SessionsSheet sessions={sessions} />
      </Dialog>
      <Dialog open={open === "lang"} onClose={close} variant="sheet" label={t("language")}>
        <LanguageSheet language={language} onDone={close} />
      </Dialog>
      <Dialog open={open === "password"} onClose={close} variant="sheet" label={t("password")}>
        <PasswordSheet onDone={close} />
      </Dialog>
    </>
  );
}

function WaSheet({ wa, verifiedAt, onDone }: { wa: string | null; verifiedAt: string | null; onDone: () => void }) {
  const t = useTranslations("teamMobile.account");
  const f = useFmt();
  const [value, setValue] = useState(wa ?? "");
  const { call, pending } = useAction(updateWaAction, { success: t("waSaved"), description: t("waSavedDesc"), onSuccess: onDone });
  return (
    <div className={SHEET}>
      <SheetHead title={t("wa")} subtitle={wa ? (verifiedAt ? t("waVerified", { date: f.dateTime(verifiedAt) }) : t("waUnverified")) : t("waHint")} />
      <input inputMode="tel" autoComplete="tel" value={value} onChange={(e) => setValue(e.target.value)} placeholder="08xx-xxxx-xxxx" aria-label={t("wa")} className={INPUT} />
      <Button loading={pending} disabled={value.trim().length < 8} onClick={() => call(value.trim())} className="w-full py-[12px]">
        {t("save")}
      </Button>
    </div>
  );
}

function SessionsSheet({ sessions }: { sessions: Session[] }) {
  const t = useTranslations("teamMobile.account");
  const f = useFmt();
  const { call, pending } = useAction(revokeSessionAction, { success: t("sessionRevoked") });
  const [busyId, setBusyId] = useState<string | null>(null);
  return (
    <div className={SHEET}>
      <SheetHead title={t("sessions")} subtitle={t("sessionsHint")} />
      <ul className="flex flex-col gap-[10px]">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-[12px] rounded-[12px] px-[14px] py-[12px] outline outline-offset-[-0.5px] outline-line">
            <SmartphoneIcon className="size-[18px] shrink-0 text-ink-2" />
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <div className="truncate text-[14px] font-semibold text-ink">{s.device}</div>
              <div className="truncate text-[12px] text-ink-2">
                {s.ip ?? t("unknownIp")} · {f.dateTime(s.lastActive)}
              </div>
            </div>
            {s.current ? (
              <Badge tone="green" size="sm">
                {t("thisDevice")}
              </Badge>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={async () => {
                  setBusyId(s.id);
                  await call(s.id);
                  setBusyId(null);
                }}
                className="rounded-[8px] px-[10px] text-[12px] text-primary"
              >
                {busyId === s.id ? <LoaderCircleIcon className="size-[14px] animate-spin" /> : t("revoke")}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LanguageSheet({ language, onDone }: { language: "id" | "en"; onDone: () => void }) {
  const t = useTranslations("teamMobile.account");
  const { call, pending } = useAction(setLanguageAction, { success: t("languageSaved"), onSuccess: onDone });
  return (
    <div className={SHEET}>
      <SheetHead title={t("language")} subtitle={t("languageHint")} />
      <div className="flex flex-col gap-[8px]">
        {(
          [
            ["id", "Indonesia"],
            ["en", "English"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            disabled={pending}
            aria-pressed={language === k}
            onClick={() => (language === k ? onDone() : call(k))}
            className="flex items-center gap-[12px] rounded-[12px] px-[14px] py-[12px] text-left outline outline-offset-[-0.5px] outline-line aria-pressed:bg-primary-tint aria-pressed:outline-primary"
          >
            <span className="flex-1 text-[14px] font-medium text-ink">{label}</span>
            {language === k && <CheckIcon className="size-[16px] text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function PasswordSheet({ onDone }: { onDone: () => void }) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const t = useTranslations("teamMobile.account");
  const { call, pending } = useAction(changePasswordAction, { success: t("passwordChanged"), refresh: false, onSuccess: onDone });
  const mismatch = again.length > 0 && again !== next;
  const ok = cur.length > 0 && next.length >= 8 && next === again && !pending;
  return (
    <div className={SHEET}>
      <SheetHead title={t("password")} subtitle={t("passwordHint")} />
      <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} placeholder={t("currentPassword")} aria-label={t("currentPassword")} className={INPUT} />
      <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder={t("newPassword")} aria-label={t("newPassword")} className={INPUT} />
      <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} placeholder={t("repeatPassword")} aria-label={t("repeatPassword")} aria-invalid={mismatch} className={INPUT} />
      {mismatch && <span className="-mt-[8px] text-[12px] text-primary">{t("mismatch")}</span>}
      <Button loading={pending} disabled={!ok} onClick={() => call(cur, next)} className="w-full py-[12px]">
        {t("savePassword")}
      </Button>
    </div>
  );
}

export function AccountLogout() {
  const t = useTranslations("teamMobile.account");
  const [pending, start] = useTransition();
  return (
    <Button icon={LogOutIcon} loading={pending} onClick={() => start(() => logoutAction())} className="w-full h-[46px]">
      {t("logout")}
    </Button>
  );
}
