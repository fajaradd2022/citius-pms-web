"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/action-result";

/**
 * Panggil Server Action dari client: status pending, toast hasil (hilang otomatis 4 dtk - PRD §12.8),
 * dan refresh data halaman. Error domain dari server ditampilkan apa adanya (bahasa awam).
 */
export function useAction<A extends unknown[], T>(
  action: (...args: A) => Promise<ActionResult<T>>,
  opts: { success?: string | ((data: T) => string); description?: string | ((data: T) => string | undefined); onSuccess?: (data: T) => void; refresh?: boolean } = {},
) {
  const router = useRouter();
  const tc = useTranslations("common");
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  // Opsi terbaru selalu dipakai (callback boleh bergantung pada props/state yang berubah).
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  const call = useCallback(
    async (...args: A): Promise<ActionResult<T>> => {
      const opts = optsRef.current;
      setBusy(true);
      try {
        const res = await action(...args);
        if (res.ok) {
          const title = typeof opts.success === "function" ? opts.success(res.data) : opts.success;
          const description = typeof opts.description === "function" ? opts.description(res.data) : opts.description;
          if (title) toast(title, { description, tone: "success" });
          opts.onSuccess?.(res.data);
          if (opts.refresh !== false) startTransition(() => router.refresh());
        } else {
          toast(res.error, { tone: "error" });
        }
        return res;
      } catch {
        toast(tc("networkError"), { tone: "error" });
        return { ok: false, error: "network" };
      } finally {
        setBusy(false);
      }
    },
    [action, router, tc],
  );

  return { call, pending: busy || pending };
}
