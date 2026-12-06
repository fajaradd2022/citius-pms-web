"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BellIcon, CircleCheckIcon, ClipboardCheckIcon, FilePenLineIcon, MessageSquareIcon, RocketIcon, SearchIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Popover } from "@/components/ui/controls";
import { toast } from "@/components/ui/toast";

// --------------------------------------------------------------------------
// Bahasa (PRD §12.1 #8). TODO: sambungkan ke next-intl & preferensi user di server.
// --------------------------------------------------------------------------
type Lang = "id" | "en";
const LANG_KEY = "pms-lang";
const langListeners = new Set<() => void>();
function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}
function writeLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  langListeners.forEach((l) => l());
}

export function LanguageToggle() {
  const lang = useSyncExternalStore(
    (l) => (langListeners.add(l), () => langListeners.delete(l)),
    readLang,
    () => "id" as Lang,
  );
  return (
    <div role="group" aria-label="Bahasa" className="relative flex shrink-0 gap-[2px] rounded-[8px] bg-line-2 p-[3px]">
      <span
        aria-hidden
        className={`absolute top-[3px] h-[calc(100%-6px)] w-[calc(50%-4px)] rounded-[6px] bg-surface shadow-[0_1px_2px_#1118271a] transition-transform duration-200 ${
          lang === "en" ? "translate-x-[calc(100%+2px)]" : ""
        }`}
      />
      {(["id", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => {
            if (l === lang) return;
            writeLang(l);
            toast(l === "en" ? "Language: English" : "Bahasa: Indonesia", { tone: "info", duration: 2000 });
          }}
          className={`relative z-1 min-w-[30px] rounded-[6px] px-[8px] py-[4px] text-[12px] font-semibold ${lang === l ? "text-ink" : "text-ink-3"}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// --------------------------------------------------------------------------
// Notifikasi in-app (dropdown lonceng, PRD P-02). TODO: data dari tabel `notifications`.
// --------------------------------------------------------------------------
type Notif = { icon: LucideIcon; tone: string; title: string; body: string; time: string; href: string };

const CUSTOMER_NOTIFS: Notif[] = [
  { icon: FilePenLineIcon, tone: "bg-warning-tint text-warning-dark", title: "MoU menunggu persetujuan", body: "MOU-2612-0007 · 3 CR · 6 md", time: "5 mnt", href: "/c-d05" },
  { icon: ClipboardCheckIcon, tone: "bg-warning-tint text-warning-dark", title: "Siap dicek (UAT)", body: "C-2612/0025 · Car Request", time: "1 jam", href: "/c-d06" },
  { icon: MessageSquareIcon, tone: "bg-info-tint text-info-dark", title: "Balasan baru", body: "C-2612/0014 · Reza (Tim Citius)", time: "2 jam", href: "/c-d04" },
  { icon: RocketIcon, tone: "bg-success-tint text-success-dark", title: "Rilis Baseline v1.1", body: "5 tiket selesai", time: "Kemarin", href: "/c-d07" },
];
const TEAM_NOTIFS: Notif[] = [
  { icon: TriangleAlertIcon, tone: "bg-primary-tint text-primary-hover", title: "SLA respon hampir lewat", body: "C-2612/0031 · sisa 12 menit", time: "20 mnt", href: "/t-d03" },
  { icon: ClipboardCheckIcon, tone: "bg-info-tint text-info-dark", title: "Kartu baru ditugaskan", body: "C-2612/0029 · Training", time: "5 mnt", href: "/t-d05" },
  { icon: CircleCheckIcon, tone: "bg-success-tint text-success-dark", title: "MoU disetujui customer", body: "MOU-2612-0002 · 4 md", time: "Kemarin", href: "/t-d07a" },
  { icon: FilePenLineIcon, tone: "bg-warning-tint text-warning-dark", title: "UAT: Belum sesuai", body: "C-2612/0011 dikembalikan", time: "3 jam", href: "/t-d04" },
];

export function NotificationBell() {
  const pathname = usePathname();
  const list = pathname.startsWith("/t-") ? TEAM_NOTIFS : CUSTOMER_NOTIFS;
  const [read, setRead] = useState(false);
  return (
    <Popover
      align="right"
      triggerLabel="Notifikasi"
      triggerClassName="relative block size-[40px] shrink-0 rounded-[10px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas"
      panelClassName="w-[360px]"
      trigger={
        <>
          <BellIcon className="absolute left-[11px] top-[11px] size-[18px] text-ink" />
          {!read && <span className="absolute left-[23px] top-[9px] size-[9px] animate-pulse rounded-full bg-primary outline-[2px] outline-offset-[-1px] outline-white" />}
        </>
      }
    >
      {(close) => (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-[10px] py-[8px]">
            <span className="text-[14px] font-bold text-ink">Notifikasi</span>
            <button
              type="button"
              onClick={() => {
                setRead(true);
                toast("Semua notifikasi ditandai dibaca", { tone: "info", duration: 2000 });
              }}
              className="rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold text-primary hover:bg-primary-tint"
            >
              Tandai semua dibaca
            </button>
          </div>
          <ul className="stagger flex flex-col">
            {list.map(({ icon: Icon, tone, title, body, time, href }) => (
              <li key={title}>
                <Link href={href} onClick={close} className="flex items-start gap-[10px] rounded-[8px] px-[10px] py-[9px] hover:bg-canvas">
                  <span className={`flex size-[32px] shrink-0 items-center justify-center rounded-full ${tone}`}>
                    <Icon className="size-[15px]" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className={`text-[13px] ${read ? "font-medium text-ink-soft" : "font-semibold text-ink"}`}>{title}</span>
                    <span className="truncate text-[12px] text-ink-2">{body}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-ink-3">{time}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={pathname.startsWith("/t-") ? "/t-m16" : "/c-m11"} onClick={close} className="mt-[4px] rounded-[8px] border-t border-line-2 px-[10px] py-[9px] text-center text-[13px] font-semibold text-primary hover:bg-canvas">
            Lihat semua notifikasi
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
        if (q.length < 3) return toast("Ketik minimal 3 karakter", { tone: "info", duration: 2000 });
        router.push(`${pathname.startsWith("/t-") ? "/t-d02" : "/c-d03"}?q=${encodeURIComponent(q)}`);
      }}
      className="group flex h-[40px] w-[300px] shrink-0 items-center max-xl:w-[220px] max-md:hidden gap-[8px] rounded-[10px] bg-canvas px-[12px] outline outline-offset-[-0.5px] outline-line focus-within:bg-surface focus-within:outline-primary"
    >
      <SearchIcon className="size-[16px] shrink-0 text-ink-3 group-focus-within:text-primary" />
      <input
        ref={ref}
        type="search"
        aria-label="Cari no. tiket atau judul"
        placeholder="Cari no. tiket, judul…"
        className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3"
      />
      <kbd className="rounded-[5px] px-[6px] py-[2px] font-sans text-[10px] text-ink-3 outline outline-offset-[-0.5px] outline-line">Ctrl K</kbd>
    </form>
  );
}
