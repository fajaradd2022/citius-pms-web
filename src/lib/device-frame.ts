/**
 * Bingkai perangkat mockup (bingkai ponsel 390×844 + status bar palsu + tombol "Semua layar").
 * Default: aktif saat pengembangan, mati di produksi. Paksa lewat NEXT_PUBLIC_DEVICE_FRAME=true|false.
 * Nilai di-inline saat build sehingga aman dipakai di server & client.
 */
export const DEVICE_FRAME = process.env.NEXT_PUBLIC_DEVICE_FRAME ? process.env.NEXT_PUBLIC_DEVICE_FRAME === "true" : process.env.NODE_ENV !== "production";
