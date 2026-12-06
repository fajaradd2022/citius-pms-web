"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleAlertIcon, EyeIcon, EyeOffIcon, LoaderCircleIcon, LockIcon, UserRoundIcon } from "lucide-react";
import { loginAction, type LoginState } from "@/app/actions/admin";

/**
 * Form login (PRD §11.6): username + password saja, sesi 90 hari bergulir ("Tetap masuk" selalu aktif).
 * Dipakai C-D00 (desktop) & C-M01 (mobile) dengan tampilan masing-masing.
 */
export function LoginForm({ variant }: { variant: "desktop" | "mobile" }) {
  const next = useSearchParams().get("next") ?? "";
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [show, setShow] = useState(false);
  const t = useTranslations("auth");
  const mobile = variant === "mobile";
  const field = "w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text";

  return (
    <form action={action} className={`flex w-full flex-col items-start ${mobile ? "gap-[16px]" : "gap-[20px]"}`}>
      <input type="hidden" name="next" value={next} />
      <div className="flex w-full flex-col items-start gap-[6px]">
        <label htmlFor="login-username" className="text-[13px] font-semibold text-ink">
          {t("username")}
        </label>
        <div className={field}>
          <UserRoundIcon className="size-[16px] shrink-0 text-ink-3" />
          <input
            id="login-username"
            name="username"
            type="text"
            required
            autoFocus={!mobile}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.username ?? ""}
            placeholder={t("usernamePlaceholder")}
            className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3"
          />
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-[6px]">
        <label htmlFor="login-password" className="text-[13px] font-semibold text-ink">
          {t("password")}
        </label>
        <div className={field}>
          <LockIcon className="size-[16px] shrink-0 text-ink-3" />
          <input id="login-password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none" />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("hidePassword") : t("showPassword")} className="rounded-[6px] p-[2px] text-ink-3 hover:text-ink">
            {show ? <EyeOffIcon className="size-[16px]" /> : <EyeIcon className="size-[16px]" />}
          </button>
        </div>
      </div>
      <p className="text-[12px] leading-[18px] text-ink-2">{t("stayLoggedIn")}</p>
      {state.error && (
        <div role="alert" className="flex w-full animate-fade-in items-center gap-[8px] rounded-[10px] bg-primary-tint px-[12px] py-[10px] text-[13px] font-medium text-primary-hover">
          <CircleAlertIcon className="size-[16px] shrink-0" />
          {t(`errors.${state.error}`)}
        </div>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`flex w-full shrink-0 items-center justify-center gap-[8px] rounded-[10px] bg-primary px-[16px] font-semibold text-white hover:bg-primary-hover disabled:opacity-70 ${mobile ? "h-[52px] text-[16px]" : "h-[48px] text-[14px]"}`}
      >
        {pending && <LoaderCircleIcon className="size-[18px] animate-spin" />}
        {t("submit")}
      </button>
    </form>
  );
}
