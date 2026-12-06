import { useMemo } from "react";
import { useTranslations } from "next-intl";

/**
 * Label enum database dalam bahasa aktif (namespace `enums`). `useLabels()` bisa dipakai di server
 * component (sinkron) maupun client component; `getLabels()` (labels-server.ts) untuk fungsi server async.
 *
 *   const L = useLabels();  L.status("UAT", "customer") → "Siap Dicek (UAT)" / "Ready to Check (UAT)"
 */
export type T = (key: string) => string;

export function makeLabels(t: T) {
  return {
    /** Status tiket: customer = label sederhana (PRD §7.3), team = kode internal. */
    status: (s: string, audience: "customer" | "team" = "customer") => (audience === "team" ? s : t(`status.${s}`)),
    classification: (c: string | null | undefined) => (c ? t(`classification.${c}`) : "—"),
    classificationStage: (s: string | null | undefined) => (s ? t(`classificationStage.${s}`) : ""),
    requestType: (r: string | null | undefined) => (r ? t(`requestType.${r}`) : "—"),
    priority: (p: string) => t(`priority.${p}`),
    urgency: (u: string) => t(`urgency.${u}`),
    responseStatus: (r: string) => t(`responseStatus.${r}`),
    mouStatus: (m: string) => t(`mouStatus.${m}`),
    creditKind: (k: string) => t(`creditKind.${k}`),
    slaKind: (k: string) => t(`slaKind.${k}`),
    auditAction: (a: string) => t(`auditAction.${a}`),
    releaseStatus: (s: string) => t(`releaseStatus.${s}`),
    feature: (f: string) => t(`feature.${f}`),
    featureGroup: (g: string) => t(`featureGroup.${g}`),
    permission: (p: string) => t(`permission.${p}`),
    dataScope: (s: string) => t(`dataScope.${s}`),
  };
}
export type Labels = ReturnType<typeof makeLabels>;

export function useLabels(): Labels {
  const t = useTranslations("enums");
  return useMemo(() => makeLabels(t as unknown as T), [t]);
}
