import { BatteryFullIcon, SignalIcon, WifiIcon } from "lucide-react";
import { DEVICE_FRAME } from "@/lib/device-frame";

export const STATUS_BAR_CLASS =
  "sticky top-0 z-30 w-full h-[52px] shrink-0 flex px-[28px] justify-between items-center bg-canvas/90 backdrop-blur-md";

/**
 * Status bar ponsel (jam, sinyal, baterai) - hanya bagian dari bingkai mockup (mode pengembangan).
 * Tanpa bingkai (produksi / aplikasi Android): diganti pengisi setinggi area notch (`safe-area-inset-top`)
 * agar konten tidak tertutup status bar sistem.
 */
export function StatusBar({ className }: { className?: string }) {
  if (!DEVICE_FRAME) return <div aria-hidden className="sticky top-0 z-30 h-[env(safe-area-inset-top)] w-full shrink-0 bg-canvas" />;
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
