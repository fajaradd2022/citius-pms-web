import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "./config";
import { makeLabels, type Labels, type T } from "./labels";

/** Label enum untuk fungsi server async (export Excel/PDF, route handler). */
export async function getLabels(locale?: Locale): Promise<Labels> {
  const t = await getTranslations({ locale: locale ?? ((await getLocale()) as Locale), namespace: "enums" });
  return makeLabels(t as unknown as T);
}
