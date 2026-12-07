"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AtSignIcon, BellIcon, CircleCheckIcon, ClipboardCheckIcon, FilePenLineIcon, MessageSquareIcon, RocketIcon, SearchIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";
import { useApp } from "@/components/app/app-context";
import { markReadAction, notificationsAction, setGuestLocaleAction, setLanguageAction } from "@/app/actions/admin";
import { useFmt } from "@/i18n/format";
import type { Locale } from "@/i18n/config";

// --------------------------------------------------------------------------
// Bahasa (PRD §4.1 no. 3, §11.6) - tersimpan di akun (atau cookie sebelum login), halaman di-render ulang.
// --------------------------------------------------------------------------
export function LanguageToggle() {
  const app = useApp();
  const locale = useLocale() as Locale;
  const t = useTranslations("topbar");
  const [pending, start] = useTransition();
  const [shown, setShown] = useState<Locale>(locale);
  useEffect(() => setShown(locale), [locale]);
  const choose = (l: Locale) => {
    if (l === shown || pending) return;
    setShown(l);
    start(async () => {
      // Action menulis cookie bahasa (+ revalidate) → Next.js langsung me-render ulang halaman dengan bahasa baru;
      // router.refresh() tambahan hanya menggandakan render (≈2× lebih lambat).
      if (app) await setLanguageAction(l);
      else await setGuestLocaleAction(l);
      toast(l === "en" ? "Language: English" : "Bahasa: Indonesia", { tone: "info", duration: 2000 });
    });
  };
  return (
    <div role="group" aria-label={t("language")} aria-busy={pending || undefined} className={`relative flex shrink-0 gap-[2px] rounded-[8px] bg-line-2 p-[3px] transition-opacity ${pending ? "animate-pulse cursor-wait" : ""}`}>
      <span
        aria-hidden
        className={`absolute top-[3px] h-[calc(100%-6px)] w-[calc(50%-4px)] rounded-[6px] bg-surface shadow-[0_1px_2px_#1118271a] transition-transform duration-200 ${shown === "en" ? "translate-x-[calc(100%+2px)]" : ""}`}
      />
      {(["id", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={shown === l}
          onClick={() => choose(l)}
          disabled={pending}
          className={`relative z-1 min-w-[30px] disabled:cursor-wait rounded-[6px] px-[8px] py-[4px] text-[12px] font-semibold ${shown === l ? "text-ink" : "text-ink-3"}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// --------------------------------------------------------------------------
// Notifikasi in-app (dropdown lonceng, PRD P-02) - data dari tabel `notifications`.
// --------------------------------------------------------------------------
type NotifRow = { id: number; event: string; title: string; body: string; link: string | null; readAt: Date | null; createdAt: Date };

const EVENT_STYLE: Record<string, { icon: LucideIcon; tone: string }> = {
  scope_submitted: { icon: FilePenLineIcon, tone: "bg-warning-tint text-warning-dark" },
  scope_reminder: { icon: FilePenLineIcon, tone: "bg-warning-tint text-warning-dark" },
  scope_edited: { icon: FilePenLineIcon, tone: "bg-warning-tint text-warning-dark" },
  scope_mandays_request: { icon: FilePenLineIcon, tone: "bg-info-tint text-info-dark" },
  scope_decided: { icon: CircleCheckIcon, tone: "bg-success-tint text-success-dark" },
  scope_dispute: { icon: TriangleAlertIcon, tone: "bg-primary-tint text-primary-hover" },
  ticket_uat: { icon: ClipboardCheckIcon, tone: "bg-warning-tint text-warning-dark" },
  uat_reminder: { icon: ClipboardCheckIcon, tone: "bg-warning-tint text-warning-dark" },
  ticket_reply: { icon: MessageSquareIcon, tone: "bg-info-tint text-info-dark" },
  ticket_mention: { icon: AtSignIcon, tone: "bg-primary-tint text-primary-hover" },
  need_info: { icon: MessageSquareIcon, tone: "bg-warning-tint text-warning-dark" },
  release_published: { icon: RocketIcon, tone: "bg-success-tint text-success-dark" },
  sla_warning: { icon: TriangleAlertIcon, tone: "bg-primary-tint text-primary-hover" },
  card_assigned: { icon: ClipboardCheckIcon, tone: "bg-info-tint text-info-dark" },
  cr_changed: { icon: TriangleAlertIcon, tone: "bg-primary-tint text-primary-hover" },
  ticket_cancelled: { icon: TriangleAlertIcon, tone: "bg-line-2 text-ink-soft" },
};
const DEFAULT_STYLE = { icon: BellIcon, tone: "bg-line-2 text-ink-soft" };

export function NotificationBell() {
  const app = useApp();
  const router = useRouter();
  const t = useTranslations("topbar");
  const f = useFmt();
  const [rows, setRows] = useState<NotifRow[] | null>(null);
  const [unread, setUnread] = useState(app?.counts.unread ?? 0);
  useEffect(() => setUnread(app?.counts.unread ?? 0), [app?.counts.unread]);
  const load = async () => {
    const res = await notificationsAction();
    if (res.ok) {
      setRows(res.data.rows as NotifRow[]);
      setUnread(res.data.unread);
    }
  };
  const allHref = app?.user.orgType === "vendor" ? "/t-m16" : "/c-m11";
  return (
    <Popover
      align="right"
      triggerLabel={t("notifications")}
      triggerClassName="relative block size-[40px] shrink-0 rounded-[10px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas"
      panelClassName="w-[360px]"
      onOpen={load}
      trigger={
        <>
          <BellIcon className="absolute left-[11px] top-[11px] size-[18px] text-ink" />
          {unread > 0 && <span className="absolute left-[23px] top-[9px] size-[9px] animate-pulse rounded-full bg-primary outline-[2px] outline-offset-[-1px] outline-white" />}
        </>
      }
    >
      {(close) => (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-[10px] py-[8px]">
            <span className="text-[14px] font-bold text-ink">{unread > 0 ? t("notificationsCount", { count: unread }) : t("notifications")}</span>
            <button
              type="button"
              disabled={unread === 0}
              onClick={async () => {
                const res = await markReadAction();
                if (res.ok) {
                  setUnread(0);
                  setRows((r) => r?.map((x) => ({ ...x, readAt: x.readAt ?? new Date() })) ?? r);
                  toast(t("markedAllRead"), { tone: "info", duration: 2000 });
                  router.refresh();
                }
              }}
              className="rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold text-primary hover:bg-primary-tint disabled:opacity-40"
            >
              {t("markAllRead")}
            </button>
          </div>
          {rows === null ? (
            <div className="px-[10px] py-[16px] text-center text-[12px] text-ink-3">…</div>
          ) : rows.length === 0 ? (
            <div className="px-[10px] py-[16px] text-center text-[12px] text-ink-3">{t("noNotifications")}</div>
          ) : (
            <ul className="stagger flex max-h-[420px] flex-col overflow-y-auto">
              {rows.slice(0, 12).map((n) => {
                const { icon: Icon, tone } = EVENT_STYLE[n.event] ?? DEFAULT_STYLE;
                return (
                  <li key={n.id}>
                    <Link
                      href={n.link ?? "#"}
                      onClick={async (e) => {
                        // Ctrl/⌘/klik tengah = tab baru: biarkan browser, tandai dibaca di latar.
                        const newTab = e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0;
                        if (!newTab) e.preventDefault();
                        close();
                        if (!n.readAt) {
                          setUnread((u) => Math.max(0, u - 1));
                          setRows((r) => r?.map((x) => (x.id === n.id ? { ...x, readAt: new Date() } : x)) ?? r);
                          await markReadAction([n.id]);
                        }
                        if (!newTab && n.link) router.push(n.link);
                      }}
                      className="flex items-start gap-[10px] rounded-[8px] px-[10px] py-[9px] hover:bg-canvas"
                    >
                      <span className={`flex size-[32px] shrink-0 items-center justify-center rounded-full ${tone}`}>
                        <Icon className="size-[15px]" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <span className={`text-[13px] ${n.readAt ? "font-medium text-ink-soft" : "font-semibold text-ink"}`}>{n.title}</span>
                        {n.body && <span className="line-clamp-2 text-[12px] text-ink-2">{n.body}</span>}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-3">{f.timeAgo(n.createdAt)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <Link href={allHref} onClick={close} className="mt-[4px] rounded-[8px] border-t border-line-2 px-[10px] py-[9px] text-center text-[13px] font-semibold text-primary hover:bg-canvas">
            {t("seeAllNotifications")}
          </Link>
        </div>
      )}
    </Popover>
  );
}

// --------------------------------------------------------------------------
// Pencarian global (Ctrl K). Enter -> daftar tiket sesuai peran.
// --------------------------------------------------------------------------
export function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const app = useApp();
  const t = useTranslations("topbar");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = ref.current?.value.trim() ?? "";
        if (q.length < 3) return toast(t("searchMin"), { tone: "info", duration: 2000 });
        router.push(`${app?.user.orgType === "vendor" || (!app && pathname.startsWith("/t-")) ? "/t-d02" : "/c-d03"}?q=${encodeURIComponent(q)}`);
      }}
      className="group flex h-[40px] w-[300px] shrink-0 items-center max-xl:w-[220px] max-md:hidden gap-[8px] rounded-[10px] bg-canvas px-[12px] outline outline-offset-[-0.5px] outline-line focus-within:bg-surface focus-within:outline-primary"
    >
      <SearchIcon className="size-[16px] shrink-0 text-ink-3 group-focus-within:text-primary" />
      <input ref={ref} type="search" aria-label={t("searchLabel")} placeholder={t("searchPlaceholder")} className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3" />
      <kbd className="rounded-[5px] px-[6px] py-[2px] font-sans text-[10px] text-ink-3 outline outline-offset-[-0.5px] outline-line">Ctrl K</kbd>
    </form>
  );
}
