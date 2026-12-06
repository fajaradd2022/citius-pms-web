import { BatteryFullIcon, SignalIcon, WifiIcon } from "lucide-react";

export const STATUS_BAR_CLASS =
  "sticky top-0 z-30 w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center bg-canvas/90 backdrop-blur-md";

/**
 * Status bar ponsel (jam, sinyal, baterai) - hanya bagian dari bingkai mockup.
 * Set NEXT_PUBLIC_DEVICE_FRAME=false untuk menyembunyikannya di PWA sungguhan.
 */
export function StatusBar({ className }: { className?: string }) {
  if (process.env.NEXT_PUBLIC_DEVICE_FRAME === "false") return null;
  return (
    <div className={`${STATUS_BAR_CLASS} ${className ?? ""}`} aria-hidden>
      <div className="text-[15px] text-ink font-semibold whitespace-nowrap">09:41</div>
      <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
        <SignalIcon className="size-[16px] shrink-0 text-ink" />
        <WifiIcon className="size-[16px] shrink-0 text-ink" />
        <BatteryFullIcon className="size-[16px] shrink-0 text-ink" />
      </div>
    </div>
  );
}
