import { useMemo } from "react";
import { useTranslations } from "next-intl";

/**
 * Label data tersimpan (berbahasa Indonesia / kode) untuk layar Super Admin dalam bahasa aktif.
 * Bisa dipakai di server component (sinkron) maupun client component.
 */

/** Nama event notifikasi WA (`NOTIFY_EVENTS[e].name`) per kunci event (katalog `sa.event`); tak dikenal → nama tersimpan / kode. */
export function useEventName() {
  const t = useTranslations("sa.event");
  return useMemo(() => (event: string, fallback?: string) => (t.has(event) ? t(event) : (fallback ?? event)), [t]);
}

/** Nama modul Audit Log (disimpan dalam Bahasa Indonesia, mis. "Pengaturan") → katalog `sa.auditModule`; tak dikenal → apa adanya. */
export function useAuditModule() {
  const t = useTranslations("sa.auditModule");
  return useMemo(() => (module: string) => (t.has(module) ? t(module) : module), [t]);
}
