/** Pengganti `next-intl/server` untuk tes: bahasa dari viewer tes (default `id`), pesan dari `messages/<locale>`. */
import { createTranslator } from "next-intl";
import type { Locale } from "@/i18n/config";
import { loadMessages } from "@/i18n/messages";

const store = globalThis as { __pmsTestViewer?: { language?: Locale } | null };

export async function getLocale(): Promise<Locale> {
  return store.__pmsTestViewer?.language ?? "id";
}

export async function getTranslations(opts?: string | { locale?: Locale; namespace?: string }) {
  const o = typeof opts === "string" ? { namespace: opts } : (opts ?? {});
  const locale = o.locale ?? (await getLocale());
  const make = createTranslator as unknown as (c: { locale: string; messages: unknown; namespace?: string }) => (key: string) => string;
  return make({ locale, messages: loadMessages(locale), namespace: o.namespace });
}
