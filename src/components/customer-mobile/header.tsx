"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BellIcon,
  ChartColumnIcon,
  EllipsisVerticalIcon,
  LifeBuoyIcon,
  LogOutIcon,
  MessageSquarePlusIcon,
  RocketIcon,
  TicketIcon,
  UserRoundIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/actions/admin";
import { useApp } from "@/components/app/app-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { useOverlayRoot } from "@/components/ui/overlay";
import type { FeatureKey } from "@/lib/rbac";

const ROUND_BTN = "block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative";

/** Tombol lonceng header - titik merah hanya bila ada notifikasi belum dibaca. */
export function BellButton() {
  const app = useApp();
  const t = useTranslations("customerMobile.header");
  const unread = app?.counts.unread ?? 0;
  return (
    <Link href="/c-m11" aria-label={unread ? t("notificationsUnread", { count: unread }) : t("notifications")} className={ROUND_BTN}>
      <BellIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
      {unread > 0 && <div className="size-[9px] absolute left-[23px] top-[9px] bg-primary outline-[2px] outline-white outline-offset-[-1px] rounded-[50%] z-1" />}
    </Link>
  );
}

type Item = { key: "account" | "notifications" | "releases" | "reports"; icon: LucideIcon; href: string; feature?: FeatureKey; badge?: number };

/**
 * Tombol ⋮ di header + menu (C-M00, PRD §12.3): Akun, Notifikasi, Riwayat Rilis, Laporan Bulanan (sesuai izin Lihat),
 * Bantuan, Keluar. `defaultOpen` dipakai halaman /c-m00; saat ditutup memanggil `onClose`.
 */
export function MoreMenuButton({ defaultOpen = false, onClose }: { defaultOpen?: boolean; onClose?: () => void }) {
  const t = useTranslations("customerMobile.header");
  const [open, setOpen] = useState(defaultOpen);
  const [help, setHelp] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    onClose?.();
  }, [onClose]);
  return (
    <>
      <button ref={btn} type="button" aria-label={t("more")} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${ROUND_BTN} text-left`}>
        <EllipsisVerticalIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
      </button>
      {open && (
        <MenuPanel
          anchor={btn}
          onClose={close}
          onNavigate={() => setOpen(false)}
          onHelp={() => {
            setOpen(false);
            setHelp(true);
          }}
        />
      )}
      <HelpSheet
        open={help}
        onClose={() => {
          setHelp(false);
          onClose?.();
        }}
      />
    </>
  );
}

function MenuPanel({ anchor, onClose, onNavigate, onHelp }: { anchor: React.RefObject<HTMLButtonElement | null>; onClose: () => void; onNavigate: () => void; onHelp: () => void }) {
  const root = useOverlayRoot();
  const app = useApp();
  const t = useTranslations("customerMobile.header");
  const panel = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(96);

  useLayoutEffect(() => {
    if (!root || !anchor.current) return;
    setTop(Math.round(anchor.current.getBoundingClientRect().bottom - root.getBoundingClientRect().top + 8));
  }, [root, anchor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!root) return null;
  const items: Item[] = [
    { key: "account", icon: UserRoundIcon, href: "/c-m10" },
    { key: "notifications", icon: BellIcon, href: "/c-m11", badge: app?.counts.unread ?? 0 },
    { key: "releases", icon: RocketIcon, href: "/c-m16", feature: "release" },
    { key: "reports", icon: ChartColumnIcon, href: "/c-m17", feature: "reports" },
  ];
  const visible = items.filter((i) => !i.feature || !app || app.features.includes(i.feature));
  const user = app?.user;

  return createPortal(
    <div className="pointer-events-auto absolute inset-0 z-50">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/30 animate-fade-in" />
      <div
        ref={panel}
        role="menu"
        aria-label={t("more")}
        style={{ top }}
        className="w-[260px] max-w-[calc(100%-24px)] h-fit [filter:drop-shadow(0px_12px_16px_#11182740)] absolute right-[12px] flex flex-col py-[6px] items-start bg-surface rounded-[14px] origin-top-right animate-pop-in"
      >
        {user && (
          <>
            <div className="w-full flex gap-[10px] py-[10px] px-[16px] items-center">
              <div className="size-[34px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                <span className="text-[12px] text-white font-bold">{user.initials}</span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="text-[14px] text-ink font-bold truncate">{user.name}</div>
                <div className="text-[12px] text-ink-2 truncate">
                  {user.roleName} · {user.orgName}
                </div>
              </div>
            </div>
            <div className="w-full h-[1px] shrink-0 bg-line-2" />
          </>
        )}
        {visible.map(({ key, icon: Icon, href, badge }) => (
          <div key={key} className="w-full">
            <Link role="menuitem" href={href} onClick={onNavigate} className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center hover:bg-canvas">
              <Icon className="size-[18px] shrink-0 text-ink-2" />
              <div className="flex-1 text-[14px] text-ink font-medium whitespace-nowrap">{t(`menu.${key}`)}</div>
              {!!badge && <span className="min-w-[18px] rounded-full bg-primary px-[5px] text-center text-[11px] font-bold leading-[18px] text-white">{badge > 99 ? "99+" : badge}</span>}
            </Link>
            <div className="w-full h-[1px] shrink-0 bg-line-2" />
          </div>
        ))}
        <button type="button" role="menuitem" onClick={onHelp} className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center text-left hover:bg-canvas">
          <LifeBuoyIcon className="size-[18px] shrink-0 text-ink-2" />
          <div className="text-[14px] text-ink font-medium whitespace-nowrap">{t("menu.help")}</div>
        </button>
        <div className="w-full h-[1px] shrink-0 bg-line-2" />
        <form action={logoutAction} className="w-full">
          <button type="submit" role="menuitem" className="w-full h-fit shrink-0 flex gap-[12px] py-[11px] px-[16px] items-center text-left hover:bg-canvas">
            <LogOutIcon className="size-[18px] shrink-0 text-primary" />
            <div className="text-[14px] text-primary font-semibold whitespace-nowrap">{t("menu.logout")}</div>
          </button>
        </form>
      </div>
    </div>,
    root,
  );
}

/** Bantuan singkat (bottom sheet) - cara menghubungi tim lewat tiket. */
export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const app = useApp();
  const canCreate = !app || !!app.perms.tickets?.create;
  const t = useTranslations("customerMobile.help");
  const b = (c: React.ReactNode) => <b className="text-ink">{c}</b>;
  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label={t("title")}>
      <div className="w-full rounded-t-[24px] bg-surface px-[20px] pb-[28px] pt-[10px] shadow-[0_-12px_40px_#11182733]">
        <div className="mx-auto mb-[12px] h-[5px] w-[40px] rounded-full bg-line-strong" />
        <div className="flex items-center gap-[10px] pb-[12px]">
          <LifeBuoyIcon className="size-[20px] text-primary" />
          <div className="flex-1 text-[17px] font-bold text-ink">{t("title")}</div>
          <DialogClose aria-label={t("close")} className="rounded-[8px] p-[4px] text-ink-3 hover:bg-canvas">
            <XIcon className="size-[18px]" />
          </DialogClose>
        </div>
        <ul className="flex flex-col gap-[12px] text-[13px] leading-[20px] text-ink-2">
          <li>{t.rich("tip1", { b })}</li>
          <li>{t.rich("tip2", { b })}</li>
          <li>{t.rich("tip3", { b })}</li>
        </ul>
        <div className="mt-[18px] flex gap-[8px]">
          {canCreate && (
            <Button href="/c-m03" onClick={onClose} className="flex-1 h-[44px]">
              <MessageSquarePlusIcon className="size-[16px] text-white" />
              {t("createTicket")}
            </Button>
          )}
          <Button href="/c-m06" onClick={onClose} variant="secondary" className="flex-1 h-[44px]">
            <TicketIcon className="size-[16px] text-ink" />
            {t("myTickets")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/** Pemicu sheet Bantuan untuk baris/ubin (Beranda, Akun). */
export function HelpTrigger({ className, children }: { className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      <HelpSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Halaman /c-m00: menu terbuka; menutup = kembali (atau ke Beranda bila dibuka langsung). */
export function MenuPageButton() {
  const router = useRouter();
  return <MoreMenuButton defaultOpen onClose={() => (window.history.length > 1 ? router.back() : router.push("/c-m02"))} />;
}
