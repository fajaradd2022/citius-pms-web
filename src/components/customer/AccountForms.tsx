"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BadgeCheckIcon, CircleAlertIcon, KeyRoundIcon, LoaderCircleIcon, LogOutIcon, MonitorIcon, PhoneIcon, SendIcon, SmartphoneIcon } from "lucide-react";
import { changePasswordAction, logoutAction, revokeSessionAction, sendWaTestAction, setLanguageAction, setNotifPrefAction, updateWaAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { CONTROL_CLASS } from "@/components/ui/field";
import { useFmt } from "@/i18n/format";
import type { NotifyEvent } from "@/server/notify-templates";
import { useCustomerFmt } from "./format";

/** Bagian halaman Akun (PRD §11.6) - dipakai C-D11 (dan bisa dipakai C-M10). */

/** Nomor WhatsApp: ubah sendiri + "Kirim tes" (nomor terverifikasi saat pesan tes terkirim). */
export function WaNumberField({ number, verifiedAt }: { number: string | null; verifiedAt: string | null }) {
  const t = useTranslations("customer.account");
  const tc = useTranslations("common");
  const f = useFmt();
  const [value, setValue] = useState(number ?? "");
  const save = useAction(updateWaAction, { success: t("waSaved"), description: t("waSavedDesc") });
  const test = useAction(sendWaTestAction, { success: t("testSent"), description: t("testSentDesc") });
  const dirty = value.trim() !== (number ?? "");
  return (
    <>
      <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px]">
        <PhoneIcon className="size-[16px] shrink-0 text-ink-3" />
        <input
          type="tel"
          inputMode="tel"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && dirty && save.call(value.trim())}
          placeholder="62812xxxxxxx"
          aria-label={t("waLabel")}
          className="text-[14px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3"
        />
        {dirty ? (
          <button type="button" disabled={save.pending || !value.trim()} onClick={() => save.call(value.trim())} className="flex shrink-0 items-center gap-[6px] rounded-[8px] bg-primary px-[10px] py-[5px] text-[12px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50">
            {save.pending && <LoaderCircleIcon className="size-[13px] animate-spin" />}
            {tc("save")}
          </button>
        ) : (
          <button type="button" disabled={test.pending || !number} onClick={() => test.call()} className="flex shrink-0 items-center gap-[6px] rounded-[8px] px-[10px] py-[5px] text-[12px] font-semibold text-ink outline outline-offset-[-0.5px] outline-line hover:bg-canvas disabled:opacity-50">
            {test.pending ? <LoaderCircleIcon className="size-[13px] shrink-0 animate-spin" /> : <SendIcon className="size-[13px] shrink-0" />}
            {t("sendTest")}
          </button>
        )}
      </div>
      <div className="flex items-center gap-[6px] text-[12px] text-ink-2">
        {verifiedAt && !dirty ? (
          <>
            <BadgeCheckIcon className="size-[14px] shrink-0 text-success" />
            {t("verified", { date: f.date(verifiedAt) })}
          </>
        ) : (
          <>
            <CircleAlertIcon className="size-[14px] shrink-0 text-warning-dark" />
            {dirty ? t("saveFirst") : t("notVerified")}
          </>
        )}
      </div>
    </>
  );
}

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

/** Saklar notifikasi WA pribadi (notifikasi wajib - ruang lingkup CR, UAT - tidak tampil di sini). */
export function NotificationSwitches({ items }: { items: { event: NotifyEvent; name: string; enabled: boolean }[] }) {
  const t = useTranslations("customer.account");
  const [state, setState] = useState(() => Object.fromEntries(items.map((i) => [i.event, i.enabled])));
  const { call, pending } = useAction(setNotifPrefAction, { success: t("notifSaved"), refresh: false });
  if (!items.length) return <div className="text-[13px] text-ink-2">{t("noOptional")}</div>;
  // Nama event dari server (Bahasa Indonesia) → katalog; event baru tanpa terjemahan tetap pakai nama server.
  const name = (i: { event: NotifyEvent; name: string }) => (t.has(`event.${i.event}`) ? t(`event.${i.event}`) : i.name);
  return (
    <div className="flex w-full flex-col">
      {items.map((i, idx) => (
        <div key={i.event} className={`flex w-full items-center gap-[12px] py-[10px] ${idx ? "border-t border-line-2" : ""}`}>
          <div className="flex-1 text-[14px] text-ink">{name(i)}</div>
          <Toggle
            on={!!state[i.event]}
            label={name(i)}
            disabled={pending}
            onChange={async (v) => {
              setState((s) => ({ ...s, [i.event]: v }));
              const res = await call(i.event, v);
              if (!res.ok) setState((s) => ({ ...s, [i.event]: !v }));
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** Bahasa / Language (UI & template WA). */
export function LanguagePicker({ value }: { value: "id" | "en" }) {
  const t = useTranslations("customer.account");
  const [lang, setLang] = useState(value);
  // Bahasa bisa diganti dari toggle ID/EN di topbar → ikuti nilai server terbaru setelah refresh.
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setLang(value);
  }
  const { call, pending } = useAction(setLanguageAction, { success: t("languageSaved") });
  const opts = [
    { key: "id" as const, label: "Bahasa Indonesia", hint: t("languageIdHint") },
    { key: "en" as const, label: "English", hint: t("languageEnHint") },
  ];
  return (
    <div role="radiogroup" aria-label={t("language")} className="w-full h-fit shrink-0 flex gap-[12px] items-start flex-wrap">
      {opts.map((o) => {
        const on = lang === o.key;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={pending}
            onClick={async () => {
              if (on) return;
              setLang(o.key);
              const res = await call(o.key);
              if (!res.ok) setLang(lang);
            }}
            className={`flex-1 h-fit flex gap-[12px] p-[16px] items-center rounded-[12px] text-left ${on ? "bg-primary-tint outline-[2px] outline-primary outline-offset-[-1px]" : "bg-surface outline outline-line outline-offset-[-0.5px] hover:bg-canvas"}`}
          >
            <div className={`size-[20px] shrink-0 flex items-start bg-surface rounded-full ${on ? "outline-[6px] outline-primary outline-offset-[-3px]" : "outline-[2px] outline-line-strong outline-offset-[-1px]"}`} />
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{o.label}</div>
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{o.hint}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/** Ubah password (min. 8 karakter). */
export function ChangePasswordForm() {
  const t = useTranslations("customer.account");
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const { call, pending } = useAction(changePasswordAction, {
    success: t("passwordChanged"),
    onSuccess: () => {
      setCur("");
      setNext("");
      setAgain("");
    },
  });
  const mismatch = again.length > 0 && next !== again;
  const ok = cur.length > 0 && next.length >= 8 && next === again && !pending;
  // Input mewarisi font-semibold dari <label> pembungkus (sesuai mockup) - karena itu bukan TextField.
  const field = `${CONTROL_CLASS} h-[44px]`;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) call(cur, next);
      }}
      className="flex w-full flex-col gap-[12px]"
    >
      <div className="flex w-full flex-wrap gap-[12px]">
        <label className="flex min-w-[180px] flex-1 flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("currentPassword")}
          <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} className={field} />
        </label>
        <label className="flex min-w-[180px] flex-1 flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("newPassword")}
          <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder={t("minChars")} className={field} />
        </label>
        <label className="flex min-w-[180px] flex-1 flex-col gap-[6px] text-[13px] font-semibold text-ink">
          {t("repeatPassword")}
          <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} aria-invalid={mismatch} className={field} />
        </label>
      </div>
      <div className="flex items-center gap-[12px]">
        <span className="flex-1 text-[12px] text-ink-2">{mismatch ? <span className="text-primary">{t("mismatch")}</span> : next.length > 0 && next.length < 8 ? <span className="text-primary">{t("tooShort")}</span> : t("forgot")}</span>
        <Button type="submit" disabled={!ok} loading={pending} icon={KeyRoundIcon}>
          {t("changePassword")}
        </Button>
      </div>
    </form>
  );
}

/** Sesi login aktif + Cabut per perangkat (PRD §11.6). */
export function SessionList({ sessions }: { sessions: { id: string; device: string; ip: string | null; lastActive: string; current: boolean }[] }) {
  const t = useTranslations("customer.account");
  const f = useCustomerFmt();
  const revoke = useAction(revokeSessionAction, { success: t("revoked"), description: t("revokedDesc") });
  // Nama perangkat dari server (describeAgent) - dua label berbahasa Indonesia diterjemahkan di sini.
  const device = (d: string) => (d === "Perangkat tidak dikenal" ? t("deviceUnknown") : d === "Aplikasi Android PMS" ? t("deviceApp") : d);
  return (
    <>
      {sessions.map((s) => {
        const mobile = /Android|iPhone|Aplikasi/i.test(s.device);
        const Icon = mobile ? SmartphoneIcon : MonitorIcon;
        return (
          <div key={s.id} className="w-full h-fit shrink-0 flex gap-[12px] p-[12px] items-center bg-canvas rounded-[10px]">
            <Icon className="size-[20px] shrink-0 text-ink-2" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{device(s.device)}</div>
              <div title={s.ip ?? undefined} className={`max-w-full truncate text-[12px] font-normal whitespace-nowrap ${s.current ? "text-success" : "text-ink-2"}`}>
                {s.current ? t("activeNow") : t("lastActive", { ago: f.ago(s.lastActive) })}
                {s.ip ? ` · ${s.ip}` : ""}
              </div>
            </div>
            {!s.current && (
              <ConfirmButton
                className="shrink-0 rounded-[8px] px-[10px] py-[5px] text-[12px] font-semibold text-danger-dark outline outline-offset-[-0.5px] outline-line hover:bg-primary-tint"
                spec={{ icon: LogOutIcon, tone: "danger", title: t("revokeTitle", { device: device(s.device) }), description: t("revokeDesc"), confirm: t("revokeConfirm") }}
                onConfirm={() => revoke.call(s.id)}
              >
                {t("revoke")}
              </ConfirmButton>
            )}
          </div>
        );
      })}
    </>
  );
}

/** Tombol Keluar (sesi di perangkat ini). `className` menyesuaikan tombol `soft` (mis. lebar/tinggi mockup). */
export function LogoutButton({ className }: { className?: string }) {
  const tc = useTranslations("common");
  const [busy, setBusy] = useState(false);
  return (
    <form action={logoutAction} onSubmit={() => setBusy(true)} className="w-full">
      <Button type="submit" variant="soft" loading={busy} icon={LogOutIcon} className={className}>
        {tc("logout")}
      </Button>
    </form>
  );
}
