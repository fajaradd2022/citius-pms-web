"use client";

import { useSyncExternalStore } from "react";

/**
 * Target portal untuk dialog, sheet, dan toast. Di bingkai ponsel overlay menutupi layar ponsel saja,
 * di desktop menutupi seluruh jendela. Lihat `ScreenFrame` (elemen `#overlay-root`).
 */
const noop = () => () => {};

export function useOverlayRoot(): HTMLElement | null {
  return useSyncExternalStore(
    noop,
    () => document.getElementById("overlay-root") ?? document.body,
    () => null,
  );
}

/** Elemen yang di-scroll (bingkai ponsel) - dipakai untuk mengunci scroll saat dialog terbuka. */
export function getScrollRoot(): HTMLElement {
  return (document.querySelector("[data-scroll-root]") as HTMLElement | null) ?? document.documentElement;
}
