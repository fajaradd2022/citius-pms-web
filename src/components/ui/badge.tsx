import { cn } from "@/lib/cn";
import { STATUS_TONE_CLASS, type StatusTone } from "@/lib/ticket-status";

/**
 * Badge / status pill. Tone sama dengan badge status tiket (+ `red`). Status tidak hanya warna:
 * selalu ada teks, titik opsional (PRD §12.1 #3).
 */
export type BadgeTone = StatusTone | "red";

const TONE: Record<BadgeTone, { pill: string; dot: string }> = {
  ...STATUS_TONE_CLASS,
  red: { pill: "bg-primary-tint text-primary-hover", dot: "bg-primary" },
};

export function Badge({ tone = "gray", dot = false, size = "md", className, children }: { tone?: BadgeTone; dot?: boolean; size?: "sm" | "md"; className?: string; children: React.ReactNode }) {
  const t = TONE[tone];
  return (
    <span className={cn("inline-flex w-fit shrink-0 items-center gap-[6px] whitespace-nowrap rounded-full font-semibold", size === "sm" ? "px-[8px] py-[2px] text-[11px]" : "px-[10px] py-[4px] text-[12px]", t.pill, className)}>
      {dot && <span className={`size-[6px] shrink-0 rounded-full ${t.dot}`} />}
      {children}
    </span>
  );
}
