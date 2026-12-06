/**
 * Padanan layar desktop ↔ mobile (PRD §12.4 "Setiap halaman desktop punya padanan di mobile").
 * Dipakai untuk berpindah otomatis ke versi mobile di layar HP, dan tombol "versi desktop/mobile".
 */
export const DESKTOP_TO_MOBILE: Record<string, string> = {
  // Customer
  "/c-d00": "/c-m01",
  "/c-d01": "/c-m02",
  "/c-d02": "/c-m03",
  "/c-d03": "/c-m06",
  "/c-d04": "/c-m07",
  "/c-d05": "/c-m08",
  "/c-d06": "/c-m09",
  "/c-d07": "/c-m16",
  "/c-d08": "/c-m14",
  "/c-d09": "/c-m17",
  "/c-d10": "/c-m18",
  "/c-d11": "/c-m10",
  "/c-d12": "/c-m15",
  // Tim
  "/t-d01": "/t-m14",
  "/t-d02": "/t-m02",
  "/t-d03": "/t-m17",
  "/t-d04": "/t-m03",
  "/t-d05": "/t-m05",
  "/t-d06": "/t-m01",
  "/t-d07": "/t-m15",
  "/t-d07a": "/t-m09",
  "/t-d08": "/t-m10",
  "/t-d09": "/t-m12",
  "/t-d09a": "/t-m11",
  "/t-d12": "/t-m13",
  "/t-d13": "/t-m07",
  // Super Admin
  "/t-d10": "/sa-m02",
  "/t-d10b": "/sa-m04",
  "/t-d10c": "/sa-m05",
  "/t-d10d": "/sa-m17",
  "/t-d11": "/sa-m07",
  "/t-d11b": "/sa-m08",
  "/t-d11c": "/sa-m09",
  "/t-d11d": "/sa-m10",
  "/t-d11e": "/sa-m11",
  "/t-d11f": "/sa-m12",
  "/t-d11g": "/sa-m13",
  "/t-d11h": "/sa-m14",
  "/t-d11i": "/sa-m15",
  "/t-d14": "/sa-m16",
};

export const MOBILE_TO_DESKTOP: Record<string, string> = {
  ...Object.fromEntries(Object.entries(DESKTOP_TO_MOBILE).map(([d, m]) => [m, d])),
  "/c-m04": "/c-d02",
  "/c-m05": "/c-d02",
  "/t-m17b": "/t-d03",
  "/t-m04": "/t-d04",
  "/t-m06": "/t-d03",
  "/sa-m03": "/t-d10",
  "/sa-m06": "/t-d11",
  "/sa-m18": "/t-d10d",
};
