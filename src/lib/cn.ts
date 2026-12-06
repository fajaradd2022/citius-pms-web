import { twMerge } from "tailwind-merge";

/**
 * Gabung kelas Tailwind; kelas belakangan menimpa yang bentrok (`cn("px-4 h-10", "h-[48px]")` → `px-4 h-[48px]`).
 * Dipakai primitif `src/components/ui/*` agar `className` dari layar bisa menyesuaikan ukuran mockup.
 */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return twMerge(parts.filter(Boolean).join(" "));
}
