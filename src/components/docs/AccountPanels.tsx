"use client";

import { useState } from "react";
import { BadgeCheckIcon, CheckIcon, KeyRoundIcon, LanguagesIcon, LogOutIcon, MessageCircleIcon, MonitorIcon, PhoneIcon, SendIcon, SmartphoneIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { changePasswordAction, logoutAction, revokeSessionAction, sendWaTestAction, setLanguageAction, setNotifPrefAction, updateWaAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFmt } from "@/i18n/format";
import { useDocText } from "./ui";
import type { NotifyEvent } from "@/server/notify-templates";
import type { getAccount } from "@/server/services/account";

/** Halaman Akun tim (PRD §11.6): notifikasi WA, nomor WA + kirim tes, bahasa, password, sesi aktif, keluar. */
type Account = Awaited<ReturnType<typeof getAccount>>;

const ROW = "w-full h-fit shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] max-w-full last:border-b-0 flex-wrap";
const BTN_OUTLINE = buttonClass("secondary", "sm", "rounded-[9px] py-[7px] disabled:opacity-50");

function Toggle({ on, label, disabled, onChange }: { on: boolean; label: string; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`flex h-[24px] w-[40px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 disabled:opacity-60 ${on ? "bg-primary" : "bg-line-strong"}`}
    >
      <span className={`size-[18px] rounded-full bg-surface shadow-[0_1px_3px_#11182740] transition-transform duration-200 ${on ? "translate-x-[16px]" : ""}`} />
    </button>
  );
}

export function NotificationPrefs({ items }: { items: Account["notifications"] }) {
  const t = useTranslations("docs.account");
  const [state, setState] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map((i) => [i.event, i.enabled])));
  const nameOf = (n: Account["notifications"][number]) => (t.has(`events.${n.event}`) ? t(`events.${n.event}`) : n.name);
  const save = useAction(setNotifPrefAction, { refresh: false });
  return (
    <Card className="h-fit shrink-0 gap-[4px] px-[22px] py-[18px]">
      <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
        <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("notifTitle")}</h2>
        <div className="flex-1 h-[1px] flex items-start" />
      </div>
      {items.length === 0 && <p className="text-[13px] text-ink-2">{t("notifAllMandatory")}</p>}
      {items.map((n) => (
        <div key={n.event} className="w-full h-fit shrink-0 flex gap-[14px] py-[13px] items-center border-b border-line-2 -mb-[0.5px] last:border-b-0 max-w-full">
          <div className="flex-1 min-w-0 text-[14px] text-ink font-semibold">{nameOf(n)}</div>
          <Toggle
            on={state[n.event]}
            label={nameOf(n)}
            onChange={async (v) => {
              setState((s) => ({ ...s, [n.event]: v }));
              const res = await save.call(n.event as NotifyEvent, v);
              if (!res.ok) setState((s) => ({ ...s, [n.event]: !v }));
            }}
          />
        </div>
      ))}
      <p className="pt-[8px] text-[12px] text-ink-3">{t("notifHint")}</p>
    </Card>
  );
}

export function AccountSettings({ account }: { account: Account }) {
  const t = useTranslations("docs.account");
  const tc = useTranslations("common");
  const f = useFmt();
  const d = useDocText();
  const [wa, setWa] = useState(account.wa.number ?? "");
  const [lang, setLang] = useState(account.profile.language);
  // Bahasa bisa diganti dari toggle ID/EN di topbar → ikuti nilai server terbaru setelah refresh.
  const [prevLang, setPrevLang] = useState(account.profile.language);
  if (account.profile.language !== prevLang) {
    setPrevLang(account.profile.language);
    setLang(account.profile.language);
  }
  const dirty = wa.trim() !== (account.wa.number ?? "");
  const saveWa = useAction(updateWaAction, { success: t("waSaved"), description: (n) => t("waSavedDesc", { number: String(n) }) });
  const test = useAction(sendWaTestAction, { success: t("testSent"), description: t("testSentDesc") });
  const language = useAction(setLanguageAction, { success: t("langChanged") });
  const revoke = useAction(revokeSessionAction, { success: t("revoked"), description: t("revokedDesc") });
  return (
    <>
      <Card className="h-fit shrink-0 gap-[4px] px-[22px] py-[18px]">
        <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
          <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("contactTitle")}</h2>
          <div className="flex-1 h-[1px] flex items-start" />
        </div>
        <div className={ROW}>
          <MessageCircleIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="flex-1 min-w-[220px] h-fit flex flex-col gap-[2px] items-start">
            <label htmlFor="acc-wa" className="text-[14px] text-ink font-semibold whitespace-nowrap">
              {t("wa")}
            </label>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{t("waHint")}</div>
          </div>
          <label className={`w-[220px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface rounded-[9px] outline-offset-[-1px] focus-within:outline-[2px] focus-within:outline-primary ${dirty ? "outline-[2px] outline-primary" : "outline outline-line"}`}>
            <PhoneIcon className="size-[15px] shrink-0 text-ink-3" />
            <input id="acc-wa" inputMode="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="62812xxxxxxx" className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3" />
          </label>
          <button type="button" disabled={test.pending || dirty || !account.wa.number} title={dirty ? t("saveFirst") : undefined} onClick={() => test.call()} className={BTN_OUTLINE}>
            <SendIcon className="size-[15px] shrink-0" />
            {t("sendTest")}
          </button>
        </div>
        <div className={ROW}>
          <BadgeCheckIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("waStatus")}</div>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">
              {!account.wa.number ? t("waEmpty") : account.wa.verifiedAt ? t("waVerified", { date: f.date(account.wa.verifiedAt) }) : t("waUnverified")}
            </div>
          </div>
          <span className={`w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center rounded-full ${account.wa.verifiedAt ? "bg-success-tint" : "bg-warning-tint"}`}>
            <span className={`size-[6px] shrink-0 rounded-[50%] ${account.wa.verifiedAt ? "bg-success-dark" : "bg-warning-dark"}`} />
            <span className={`text-[11px] font-semibold whitespace-nowrap ${account.wa.verifiedAt ? "text-success-dark" : "text-warning-dark"}`}>{account.wa.verifiedAt ? t("active") : t("inactive")}</span>
          </span>
        </div>
        <div className={ROW}>
          <LanguagesIcon className="size-[18px] shrink-0 text-ink-2" />
          <label htmlFor="acc-lang" className="flex-1 text-[14px] text-ink font-semibold whitespace-nowrap">
            {t("language")}
          </label>
          <div className="w-[180px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[9px] focus-within:outline-primary">
            <select
              id="acc-lang"
              value={lang}
              disabled={language.pending}
              onChange={async (e) => {
                const next = e.target.value as "id" | "en";
                setLang(next);
                const res = await language.call(next);
                if (!res.ok) setLang(account.profile.language);
              }}
              className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none"
            >
              <option value="id">Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
        <div className={ROW}>
          <KeyRoundIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("password")}</div>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{t("passwordHint")}</div>
          </div>
          <ChangePasswordButton />
        </div>
      </Card>
      <Card className="h-fit shrink-0 gap-[4px] px-[22px] py-[18px]">
        <div className="w-full h-fit shrink-0 flex gap-[8px] pb-[8px] items-center">
          <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{t("sessionsTitle")}</h2>
          <div className="flex-1 h-[1px] flex items-start" />
          <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{t("sessionsRolling")}</div>
        </div>
        {account.sessions.map((s) => {
          const Icon = /Android|iPhone|Aplikasi/.test(s.device) ? SmartphoneIcon : MonitorIcon;
          const device = d.device(s.device);
          const when = s.current ? t("thisDevice") : t("lastActive", { time: f.dateTime(s.lastActive) });
          return (
            <div key={s.id} className={ROW}>
              <Icon className="size-[18px] shrink-0 text-ink-2" />
              <div className="flex-1 min-w-0 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[14px] text-ink font-semibold">{device}</div>
                <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">
                  {s.ip ? t("withIp", { when, ip: s.ip }) : when}
                </div>
              </div>
              {s.current ? (
                <span className="w-fit shrink-0 h-fit flex gap-[5px] py-[3px] px-[9px] items-center bg-info-tint rounded-full">
                  <span className="size-[6px] shrink-0 bg-info-dark rounded-[50%]" />
                  <span className="text-[11px] text-info-dark font-semibold whitespace-nowrap">{t("currentSession")}</span>
                </span>
              ) : (
                <ConfirmButton
                  className={buttonClass("soft", "sm", "rounded-[9px] py-[7px] text-danger-dark")}
                  spec={{ icon: LogOutIcon, tone: "danger", title: t("revokeTitle"), description: t("revokeDesc", { device }), confirm: t("revokeConfirm"), confirmIcon: LogOutIcon }}
                  onConfirm={() => revoke.call(s.id)}
                >
                  {t("revoke")}
                </ConfirmButton>
              )}
            </div>
          );
        })}
      </Card>
      <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
        <form action={logoutAction}>
          <Button type="submit" variant="soft" icon={LogOutIcon} iconClassName="size-[15px]" className="flex w-fit rounded-[9px] text-danger-dark">
            {tc("logout")}
          </Button>
        </form>
        <Button disabled={!dirty || saveWa.pending} onClick={() => saveWa.call(wa.trim())} icon={CheckIcon} iconClassName="size-[15px]" className="rounded-[9px]">
          {t("saveChanges")}
        </Button>
      </div>
    </>
  );
}

function ChangePasswordButton() {
  const t = useTranslations("docs.account");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const change = useAction(changePasswordAction, {
    success: t("pwChanged"),
    onSuccess: () => {
      setOpen(false);
      setCurrent("");
      setNext("");
      setConfirm("");
    },
    refresh: false,
  });
  const mismatch = confirm.length > 0 && confirm !== next;
  const valid = current.length > 0 && next.length >= 8 && next === confirm;
  const field = "w-full rounded-[10px] bg-surface px-[12px] py-[10px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";
  return (
    <>
      <button type="button" className={BTN_OUTLINE} onClick={() => setOpen(true)}>
        {t("change")}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("password")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) change.call(current, next);
          }}
          className="flex w-full max-w-[420px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <div className="flex items-center gap-[12px]">
            <h2 className="flex-1 text-[17px] font-bold text-ink">{t("password")}</h2>
            <DialogClose aria-label={tc("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas hover:text-ink">
              <XIcon className="size-[18px]" />
            </DialogClose>
          </div>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("pwCurrent")}
            <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={field} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("pwNew")}
            <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={field} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("pwRepeat")}
            <input type="password" autoComplete="new-password" aria-invalid={mismatch} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
            {mismatch && <span className="text-[12px] font-normal text-primary">{t("pwMismatch")}</span>}
          </label>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button type="submit" disabled={!valid || change.pending}>
              {t("pwSave")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
