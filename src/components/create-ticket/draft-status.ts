"use client";

import { useSyncExternalStore } from "react";

/** Status simpan-otomatis draft Buat Tiket - dibaca indikator "Draft tersimpan" di topbar/header. */
export type DraftStatus = "idle" | "saving" | "saved" | "error";

let status: DraftStatus = "idle";
const listeners = new Set<() => void>();

export function setDraftStatus(s: DraftStatus) {
  if (s === status) return;
  status = s;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useDraftStatus() {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "idle" as DraftStatus,
  );
}
