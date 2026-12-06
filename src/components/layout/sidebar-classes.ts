/**
 * Kelas bersama sidebar Customer & Tim.
 * ≥ lg : menempel di kiri; `sb-collapsed` -> rel ikon 76px.
 * < lg : drawer `fixed` di luar layar, masuk saat `drawer-open`.
 */
export const SIDEBAR_FRAME =
  "sticky top-0 h-screen self-start shrink-0 overflow-y-auto overflow-x-hidden flex flex-col gap-[20px] py-[20px] items-start " +
  "transition-[width,translate,padding] duration-300 ease-out " +
  "max-lg:fixed max-lg:left-0 max-lg:z-[60] max-lg:-translate-x-full max-lg:drawer-open:translate-x-0 max-lg:drawer-open:shadow-[8px_0_40px_#11182740] " +
  "lg:sb-collapsed:w-[76px] lg:sb-collapsed:px-[12px]";

/** Disembunyikan saat sidebar diciutkan (label, badge, teks logo). */
export const HIDE_COLLAPSED = "lg:sb-collapsed:hidden";

/** Item navigasi: ikon di tengah saat diciutkan. */
export const ITEM_COLLAPSED = "lg:sb-collapsed:justify-center lg:sb-collapsed:px-0";

/** Titik merah di ikon (pengganti badge jumlah saat diciutkan). */
export const COLLAPSED_DOT = "absolute -right-[3px] -top-[3px] hidden size-[8px] rounded-full bg-primary lg:sb-collapsed:block";
