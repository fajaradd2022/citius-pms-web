"use client";

import { useRouter } from "next/navigation";

/** Tombol "kembali": kembali ke halaman sebelumnya, atau ke `fallback` bila tidak ada riwayat. */
export function BackButton({
  className,
  fallback = "/",
  children,
  "aria-label": ariaLabel,
}: {
  className?: string;
  fallback?: string;
  children?: React.ReactNode;
  "aria-label"?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={className}
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
    >
      {children}
    </button>
  );
}
