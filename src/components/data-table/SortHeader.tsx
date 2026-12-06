"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

/** Header kolom yang bisa diurutkan (⇅) - urutan disimpan di URL `sort`/`dir` sehingga tetap saat Refresh. */
export function SortHeader({ sortKey, children, className }: { sortKey: string; children: React.ReactNode; className?: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = params.get("sort") === sortKey;
  const dir = active && params.get("dir") === "asc" ? "asc" : "desc";
  const next = new URLSearchParams(params);
  next.set("sort", sortKey);
  next.set("dir", active && dir === "desc" ? "asc" : "desc");
  next.delete("page");
  const Icon = !active ? ArrowUpDownIcon : dir === "asc" ? ArrowUpIcon : ArrowDownIcon;
  return (
    <Link href={`${pathname}?${next}`} scroll={false} replace aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className={`group flex items-center gap-[4px] hover:text-ink ${className ?? ""}`}>
      {children}
      <Icon className={`size-[11px] shrink-0 ${active ? "text-primary" : "text-ink-3 group-hover:text-ink-2"}`} />
    </Link>
  );
}
