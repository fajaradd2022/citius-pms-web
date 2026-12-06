"use client";

import { useCallback, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AtSignIcon, LoaderCircleIcon } from "lucide-react";
import { mentionCandidatesAction } from "@/app/actions/tickets";
import type { MentionCandidate } from "@/server/services/tickets";

/** "@" di awal teks atau setelah spasi, diikuti kata kunci (boleh berspasi, maks. 30 karakter) sampai kursor. */
const TRIGGER = /(^|\s)@([^@\n]{0,30})$/;
const MAX_SHOWN = 6;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/**
 * Mention `@Nama` di kotak balasan diskusi tiket.
 * Ketik "@" → daftar orang yang boleh di-mention (dimuat dari server sekali per mode publik/internal),
 * ↑/↓ pilih, Enter/Tab sisipkan, Esc tutup. Server memvalidasi ulang & mengirim notifikasi `ticket_mention`.
 */
export function useMentions({ ticketId, internal, textareaRef, text, setText }: { ticketId: number; internal: boolean; textareaRef: React.RefObject<HTMLTextAreaElement | null>; text: string; setText: (s: string) => void }) {
  const t = useTranslations("tickets.reply");
  const listId = useId();
  const cache = useRef<Partial<Record<"public" | "internal", MentionCandidate[]>>>({});
  const [candidates, setCandidates] = useState<MentionCandidate[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const picked = useRef(new Map<string, string>());

  const load = useCallback(async () => {
    const key = internal ? "internal" : "public";
    if (cache.current[key]) return setCandidates(cache.current[key]!);
    setLoading(true);
    const res = await mentionCandidatesAction(ticketId, internal);
    setLoading(false);
    cache.current[key] = res.ok ? res.data : [];
    setCandidates(cache.current[key]!);
  }, [internal, ticketId]);

  const q = query?.trim().toLowerCase() ?? "";
  const matches = query === null || !candidates ? [] : candidates.filter((c) => c.name.toLowerCase().includes(q)).slice(0, MAX_SHOWN);
  // Kata kunci berspasi tanpa hasil = user sedang mengetik kalimat biasa → tutup daftar.
  const open = query !== null && (loading || matches.length > 0 || !/\s/.test(query));

  /** Panggil dari onChange textarea. */
  const onChange = (value: string, caret: number) => {
    setText(value);
    const m = TRIGGER.exec(value.slice(0, caret));
    if (!m) return setQuery(null);
    setQuery(m[2]);
    setActive(0);
    if (!candidates || cache.current[internal ? "internal" : "public"] !== candidates) void load();
  };

  const pick = (c: MentionCandidate) => {
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? text.length;
    const before = text.slice(0, caret).replace(TRIGGER, (_, lead: string) => `${lead}@${c.name} `);
    const next = before + text.slice(caret);
    picked.current.set(c.id, c.name);
    setText(next);
    setQuery(null);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(before.length, before.length);
    });
  };

  /** Panggil dari onKeyDown textarea; `true` = tombol dipakai daftar mention. */
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open) return false;
    if (e.key === "Escape") {
      e.preventDefault();
      setQuery(null);
      return true;
    }
    if (!matches.length) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length);
      return true;
    }
    if ((e.key === "Enter" && !e.ctrlKey && !e.metaKey) || e.key === "Tab") {
      e.preventDefault();
      pick(matches[Math.min(active, matches.length - 1)]);
      return true;
    }
    return false;
  };

  /** Id yang namanya masih tertulis "@Nama" di teks saat dikirim. */
  const mentionIds = () => [...picked.current].filter(([, name]) => text.includes(`@${name}`)).map(([id]) => id);

  const reset = () => {
    picked.current.clear();
    setQuery(null);
  };

  const textareaProps = {
    role: "combobox" as const,
    "aria-autocomplete": "list" as const,
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": open && matches.length ? `${listId}-${Math.min(active, matches.length - 1)}` : undefined,
  };

  const popup = open ? (
    <div className="absolute bottom-full left-[10px] z-40 mb-[6px] w-[320px] max-w-[calc(100%-20px)] origin-bottom-left animate-pop-in overflow-hidden rounded-[12px] bg-surface p-[6px] shadow-[0_16px_40px_#11182729] outline outline-offset-[-0.5px] outline-line">
      <div className="flex items-center gap-[6px] px-[8px] pb-[6px] pt-[2px] text-[11px] font-semibold uppercase tracking-[0.4px] text-ink-3">
        <AtSignIcon className="size-[12px]" />
        {internal ? t("mentionTeamOnly") : t("mentionTitle")}
      </div>
      {loading && !matches.length ? (
        <div className="flex items-center gap-[8px] px-[8px] py-[10px] text-[13px] text-ink-2">
          <LoaderCircleIcon className="size-[14px] animate-spin" />
          {t("mentionLoading")}
        </div>
      ) : matches.length === 0 ? (
        <div className="px-[8px] py-[10px] text-[13px] text-ink-2">{t("mentionEmpty")}</div>
      ) : (
        <ul id={listId} role="listbox" aria-label={t("mentionTitle")} className="flex flex-col">
          {matches.map((c, i) => {
            const on = i === Math.min(active, matches.length - 1);
            return (
              <li
                key={c.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={on}
                // mousedown agar textarea tidak kehilangan fokus sebelum nama disisipkan
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(c);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-[10px] rounded-[8px] px-[8px] py-[7px] ${on ? "bg-canvas" : ""}`}
              >
                <span className={`flex size-[28px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${c.team ? "bg-[#2563EB]" : "bg-[#0F766E]"}`}>{initials(c.name)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-semibold text-ink">{c.name}</span>
                  <span className="truncate text-[11px] text-ink-2">
                    {c.team ? t("mentionTeam") : t("mentionCustomer")}
                    {c.detail ? ` · ${c.detail}` : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  ) : null;

  return { onChange, onKeyDown, mentionIds, reset, popup, textareaProps };
}

/** Teks pesan dengan `@Nama` yang benar-benar di-mention disorot (mention ke diri sendiri lebih tegas). */
export function MentionText({ body, mentions }: { body: string; mentions: { id: string; name: string; me?: boolean }[] }) {
  if (!mentions.length) return <>{body}</>;
  const names = [...mentions].sort((a, b) => b.name.length - a.name.length);
  const re = new RegExp(`@(${names.map((m) => m.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of body.matchAll(re)) {
    const who = names.find((n) => n.name === m[1])!;
    parts.push(body.slice(last, m.index));
    parts.push(
      <span key={m.index} className={`rounded-[4px] px-[2px] font-semibold ${who.me ? "bg-primary-tint text-primary-hover" : "bg-info-tint text-info-dark"}`}>
        @{who.name}
      </span>,
    );
    last = m.index! + m[0].length;
  }
  parts.push(body.slice(last));
  return <>{parts}</>;
}
