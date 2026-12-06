"use client";

import { createContext, useContext } from "react";
import type { AppSession } from "@/server/screen";
import type { FeatureKey, Permission } from "@/lib/rbac";

/** Data sesi + badge navigasi yang dibagikan ScreenFrame ke sidebar, topbar, bottom nav, dan layar. */
export type NavCounts = {
  tickets: number;
  ticketsAction: number;
  mou: number;
  uat: number;
  inbox: number;
  tasks: number;
  unread: number;
};

export type AppState = (AppSession & { counts: NavCounts }) | null;

const Ctx = createContext<AppState>(null);

export function AppProvider({ value, children }: { value: AppState; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  return useContext(Ctx);
}

/** Izin di client - hanya untuk menyembunyikan menu/tombol; penegakan tetap di server (PRD §5.1). */
export function useCan() {
  const app = useApp();
  return (feature: FeatureKey, perm: Permission = "view") => !!app?.perms[feature]?.[perm];
}
